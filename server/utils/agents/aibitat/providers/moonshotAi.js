const OpenAI = require("openai");
const Provider = require("./ai-provider.js");
const InheritMultiple = require("./helpers/classes.js");
const UnTooled = require("./helpers/untooled.js");
const { tooledStream, tooledComplete } = require("./helpers/tooled.js");
const { RetryError } = require("../error.js");
const {
  DEFAULT_MOONSHOT_AI_MODEL,
  getMoonshotAiBasePath,
} = require("../../../AiProviders/moonshotAi/config");

class MoonshotAiProvider extends InheritMultiple([Provider, UnTooled]) {
  model;

  constructor(config = {}) {
    const { model = DEFAULT_MOONSHOT_AI_MODEL } = config;
    super();
    const client = new OpenAI({
      baseURL: getMoonshotAiBasePath(),
      apiKey: process.env.MOONSHOT_AI_API_KEY || null,
      maxRetries: 3,
    });

    this._client = client;
    this.model = model;
    this.verbose = true;
  }

  get client() {
    return this._client;
  }

  get supportsAgentStreaming() {
    return true;
  }

  supportsNativeToolCalling() {
    return true;
  }

  get #tooledOptions() {
    return {
      provider: this,
      requestOptions: {
        thinking: { type: "enabled" },
      },
      extractExtraContent: ({ chunk, completion }) => {
        const reasoningContent =
          chunk?.choices?.[0]?.delta?.reasoning_content ??
          completion?.reasoning_content ??
          null;

        if (!reasoningContent) return null;

        return {
          moonshot: {
            reasoning_content: reasoningContent,
          },
        };
      },
    };
  }

  async stream(messages, functions = [], eventHandler = null) {
    const useNative = functions.length > 0 && this.supportsNativeToolCalling();

    if (!useNative) {
      return await UnTooled.prototype.stream.call(
        this,
        messages,
        functions,
        async ({ messages: historyMessages = [] }) =>
          await this.client.chat.completions.create({
            model: this.model,
            stream: true,
            messages: historyMessages,
            thinking: { type: "enabled" },
          }),
        eventHandler
      );
    }

    try {
      return await tooledStream(
        this.client,
        this.model,
        messages,
        functions,
        eventHandler,
        this.#tooledOptions
      );
    } catch (error) {
      if (error instanceof OpenAI.AuthenticationError) throw error;
      if (
        error instanceof OpenAI.RateLimitError ||
        error instanceof OpenAI.InternalServerError ||
        error instanceof OpenAI.APIError
      ) {
        throw new RetryError(error.message);
      }
      throw error;
    }
  }

  async complete(messages, functions = []) {
    const useNative = functions.length > 0 && this.supportsNativeToolCalling();

    if (!useNative) {
      return await UnTooled.prototype.complete.call(
        this,
        messages,
        functions,
        async ({ messages: historyMessages = [] }) =>
          await this.client.chat.completions
            .create({
              model: this.model,
              messages: historyMessages,
              thinking: { type: "enabled" },
            })
            .then((result) => {
              if (!result.hasOwnProperty("choices"))
                throw new Error("Moonshot chat: No results!");
              if (result.choices.length === 0)
                throw new Error("Moonshot chat: No results length!");
              return result.choices[0].message.content;
            })
            .catch((_) => null)
      );
    }

    try {
      const result = await tooledComplete(
        this.client,
        this.model,
        messages,
        functions,
        this.getCost.bind(this),
        this.#tooledOptions
      );

      if (result.retryWithError) {
        return this.complete([...messages, result.retryWithError], functions);
      }

      return result;
    } catch (error) {
      if (error instanceof OpenAI.AuthenticationError) throw error;
      if (
        error instanceof OpenAI.RateLimitError ||
        error instanceof OpenAI.InternalServerError ||
        error instanceof OpenAI.APIError
      ) {
        throw new RetryError(error.message);
      }
      throw error;
    }
  }

  getCost(_usage) {
    return 0;
  }
}

module.exports = MoonshotAiProvider;
