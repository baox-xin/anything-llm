/* eslint-env jest */
const {
  formatMessagesForTools,
  tooledComplete,
  tooledStream,
} = require("../../../../../../utils/agents/aibitat/providers/helpers/tooled");

function makeAsyncIterable(items) {
  return {
    async *[Symbol.asyncIterator]() {
      for (const item of items) {
        yield item;
      }
    },
  };
}

describe("tooled helper Moonshot metadata support", () => {
  test("replays Moonshot reasoning metadata into assistant tool-call history", () => {
    const formatted = formatMessagesForTools(
      [
        {
          role: "function",
          name: "search",
          content: "done",
          originalFunctionCall: {
            id: "call_1",
            name: "search",
            arguments: { query: "kimi" },
            extra_content: {
              moonshot: {
                reasoning_content: "reasoning trace",
              },
            },
          },
        },
      ],
      {}
    );

    expect(formatted[0]).toEqual(
      expect.objectContaining({
        role: "assistant",
        reasoning_content: "reasoning trace",
        tool_calls: [
          expect.objectContaining({
            id: "call_1",
            extra_content: {
              moonshot: {
                reasoning_content: "reasoning trace",
              },
            },
          }),
        ],
      })
    );
  });

  test("captures Moonshot reasoning metadata from non-streaming tool calls", async () => {
    const create = jest.fn().mockResolvedValue({
      choices: [
        {
          message: {
            tool_calls: [
              {
                id: "call_1",
                function: {
                  name: "search",
                  arguments: '{"query":"kimi"}',
                },
              },
            ],
            reasoning_content: "non-stream reasoning",
          },
        },
      ],
      usage: { prompt_tokens: 1, completion_tokens: 2, total_tokens: 3 },
    });
    const client = {
      chat: {
        completions: { create },
      },
    };

    const result = await tooledComplete(
      client,
      "kimi-k2.6",
      [],
      [
        {
          name: "search",
          description: "Search",
          parameters: { type: "object", properties: {} },
        },
      ],
      () => 0,
      {
        requestOptions: {
          thinking: { type: "enabled" },
        },
        extractExtraContent: ({ completion }) => ({
          moonshot: {
            reasoning_content: completion.reasoning_content,
          },
        }),
      }
    );

    expect(create).toHaveBeenCalledWith(
      expect.objectContaining({
        model: "kimi-k2.6",
        stream: false,
        thinking: { type: "enabled" },
      })
    );
    expect(result.functionCall).toEqual(
      expect.objectContaining({
        id: "call_1",
        name: "search",
        arguments: { query: "kimi" },
        extra_content: {
          moonshot: {
            reasoning_content: "non-stream reasoning",
          },
        },
      })
    );
  });

  test("captures Moonshot reasoning metadata from streaming tool calls", async () => {
    const create = jest.fn().mockResolvedValue(
      makeAsyncIterable([
        {
          choices: [
            {
              delta: {
                reasoning_content: "stream reasoning",
              },
            },
          ],
        },
        {
          choices: [
            {
              delta: {
                tool_calls: [
                  {
                    index: 0,
                    id: "call_1",
                    function: {
                      name: "search",
                      arguments: '{"query":"kimi"}',
                    },
                  },
                ],
              },
            },
          ],
        },
        {
          usage: { prompt_tokens: 1, completion_tokens: 2, total_tokens: 3 },
          choices: [],
        },
      ])
    );
    const client = {
      chat: {
        completions: { create },
      },
    };

    const result = await tooledStream(
      client,
      "kimi-k2.6",
      [],
      [
        {
          name: "search",
          description: "Search",
          parameters: { type: "object", properties: {} },
        },
      ],
      null,
      {
        requestOptions: {
          thinking: { type: "enabled" },
        },
        extractExtraContent: ({ chunk }) =>
          chunk?.choices?.[0]?.delta?.reasoning_content
            ? {
                moonshot: {
                  reasoning_content:
                    chunk.choices[0].delta.reasoning_content,
                },
              }
            : null,
      }
    );

    expect(create).toHaveBeenCalledWith(
      expect.objectContaining({
        model: "kimi-k2.6",
        stream: true,
        thinking: { type: "enabled" },
      })
    );
    expect(result.functionCall).toEqual(
      expect.objectContaining({
        id: "call_1",
        name: "search",
        arguments: { query: "kimi" },
        extra_content: {
          moonshot: {
            reasoning_content: "stream reasoning",
          },
        },
      })
    );
  });
});
