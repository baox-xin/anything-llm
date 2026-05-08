const DEFAULT_MOONSHOT_AI_BASE_PATH = "https://api.moonshot.cn/v1";
const DEFAULT_MOONSHOT_AI_MODEL = "kimi-k2.6";

function getMoonshotAiBasePath(basePath = null) {
  return (
    basePath ||
    process.env.MOONSHOT_AI_BASE_PATH ||
    DEFAULT_MOONSHOT_AI_BASE_PATH
  );
}

function isRetiredMoonshotModel(modelId = "") {
  return typeof modelId === "string" && modelId.startsWith("moonshot-v1-");
}

module.exports = {
  DEFAULT_MOONSHOT_AI_BASE_PATH,
  DEFAULT_MOONSHOT_AI_MODEL,
  getMoonshotAiBasePath,
  isRetiredMoonshotModel,
};
