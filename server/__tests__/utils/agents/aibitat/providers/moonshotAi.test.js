/* eslint-env jest */

const MoonshotAiProvider = require("../../../../../utils/agents/aibitat/providers/moonshotAi");

describe("MoonshotAiProvider", () => {
  const originalApiKey = process.env.MOONSHOT_AI_API_KEY;

  afterEach(() => {
    if (originalApiKey === undefined) delete process.env.MOONSHOT_AI_API_KEY;
    else process.env.MOONSHOT_AI_API_KEY = originalApiKey;
  });

  test("constructs when the API key is an empty string", () => {
    process.env.MOONSHOT_AI_API_KEY = "";

    expect(() => new MoonshotAiProvider({ model: "kimi-k2.6" })).not.toThrow();
  });
});
