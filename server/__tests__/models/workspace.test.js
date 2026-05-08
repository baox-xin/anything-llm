/* eslint-env jest */

describe("Workspace native tool calling checks", () => {
  beforeEach(() => {
    jest.resetModules();
    jest.clearAllMocks();
  });

  function mockWorkspaceDependencies() {
    jest.doMock("../../utils/prisma", () => ({}));
    jest.doMock("../../models/documents", () => ({ Document: {} }));
    jest.doMock("../../models/workspaceUsers", () => ({ WorkspaceUser: {} }));
    jest.doMock("../../utils/middleware/multiUserProtected", () => ({
      ROLES: {},
    }));
    jest.doMock("../../models/user", () => ({ User: {} }));
    jest.doMock("../../models/promptHistory", () => ({ PromptHistory: {} }));
    jest.doMock("../../models/systemSettings", () => ({
      SystemSettings: {
        saneDefaultSystemPrompt: "You are a helpful assistant.",
      },
    }));
  }

  test("returns false when provider initialization fails", async () => {
    mockWorkspaceDependencies();
    const getProviderForConfig = jest.fn(() => {
      throw new Error("The OPENAI_API_KEY environment variable is missing or empty");
    });
    const AIbitat = jest.fn().mockImplementation(() => ({
      getProviderForConfig,
    }));
    const getBaseLLMProviderModel = jest.fn(() => "kimi-k2.6");

    jest.doMock("../../utils/agents/aibitat", () => AIbitat);
    jest.doMock("../../utils/helpers", () => ({
      getBaseLLMProviderModel,
    }));

    const consoleError = jest
      .spyOn(console, "error")
      .mockImplementation(() => {});
    const { Workspace } = require("../../models/workspace");

    await expect(
      Workspace.supportsNativeToolCalling({
        chatMode: "automatic",
        chatProvider: "moonshotai",
      })
    ).resolves.toBe(false);

    expect(getBaseLLMProviderModel).toHaveBeenCalledWith({
      provider: "moonshotai",
    });
    expect(AIbitat).toHaveBeenCalledWith({
      provider: "moonshotai",
      model: "kimi-k2.6",
    });
    expect(getProviderForConfig).toHaveBeenCalledWith({
      provider: "moonshotai",
      model: "kimi-k2.6",
    });
    expect(consoleError).toHaveBeenCalledWith(
      'Failed to determine native tool calling support for provider "moonshotai".',
      "The OPENAI_API_KEY environment variable is missing or empty"
    );

    consoleError.mockRestore();
  });
});
