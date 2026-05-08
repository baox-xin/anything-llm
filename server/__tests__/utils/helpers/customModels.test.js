/* eslint-env jest */
jest.mock("../../../utils/AiProviders/openRouter", () => ({
  fetchOpenRouterModels: jest.fn(),
}));
jest.mock("../../../utils/EmbeddingEngines/openRouter", () => ({
  fetchOpenRouterEmbeddingModels: jest.fn(),
}));
jest.mock("../../../utils/AiProviders/apipie", () => ({
  fetchApiPieModels: jest.fn(),
}));
jest.mock("../../../utils/AiProviders/perplexity", () => ({
  perplexityModels: jest.fn(),
}));
jest.mock("../../../utils/AiProviders/fireworksAi", () => ({
  fireworksAiModels: jest.fn(),
}));
jest.mock("../../../utils/TextToSpeech/elevenLabs", () => ({
  ElevenLabsTTS: {},
}));
jest.mock("../../../utils/AiProviders/novita", () => ({
  fetchNovitaModels: jest.fn(),
}));
jest.mock("../../../utils/AiProviders/ppio", () => ({
  fetchPPIOModels: jest.fn(),
}));
jest.mock("../../../utils/AiProviders/gemini", () => ({
  GeminiLLM: {},
}));
jest.mock("../../../utils/AiProviders/cometapi", () => ({
  fetchCometApiModels: jest.fn(),
}));
jest.mock("../../../utils/AiProviders/dockerModelRunner", () => ({
  getDockerModels: jest.fn(),
}));
jest.mock("../../../utils/AiProviders/lemonade", () => ({
  getAllLemonadeModels: jest.fn(),
}));

const mockList = jest.fn();
const mockOpenAI = jest.fn().mockImplementation(({ baseURL, apiKey }) => ({
  __baseURL: baseURL,
  __apiKey: apiKey,
  models: {
    list: mockList,
  },
}));

jest.mock("openai", () => ({
  OpenAI: mockOpenAI,
}));

const { getCustomModels } = require("../../../utils/helpers/customModels");
const {
  getMoonshotAiBasePath,
  DEFAULT_MOONSHOT_AI_BASE_PATH,
} = require("../../../utils/AiProviders/moonshotAi/config");

describe("Moonshot custom models", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    delete process.env.MOONSHOT_AI_API_KEY;
    delete process.env.MOONSHOT_AI_BASE_PATH;
  });

  test("uses the default Moonshot base path when none is configured", () => {
    expect(getMoonshotAiBasePath()).toBe(DEFAULT_MOONSHOT_AI_BASE_PATH);
  });

  test("uses an explicit Moonshot base path and filters retired moonshot-v1 models", async () => {
    mockList.mockResolvedValue({
      data: [
        { id: "moonshot-v1-32k", owned_by: "moonshot" },
        { id: "kimi-k2.6", owned_by: "moonshot" },
        { id: "kimi-k2.5", owned_by: "moonshot" },
      ],
    });

    const { models, error } = await getCustomModels(
      "moonshotai",
      "moonshot-key",
      "https://api.moonshot.ai/v1"
    );

    expect(error).toBeNull();
    expect(mockOpenAI).toHaveBeenCalledWith(
      expect.objectContaining({
        baseURL: "https://api.moonshot.ai/v1",
        apiKey: "moonshot-key",
      })
    );
    expect(models.map((model) => model.id)).toEqual(["kimi-k2.6", "kimi-k2.5"]);
    expect(process.env.MOONSHOT_AI_API_KEY).toBe("moonshot-key");
    expect(process.env.MOONSHOT_AI_BASE_PATH).toBe(
      "https://api.moonshot.ai/v1"
    );
  });
});
