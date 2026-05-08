import { useEffect } from "react";
import useGetProviderModels, {
  DISABLED_PROVIDERS,
} from "@/hooks/useGetProvidersModels";

function flattenAvailableModels(defaultModels = [], customModels = []) {
  const models = [...defaultModels];

  if (Array.isArray(customModels)) {
    models.push(...customModels.map((model) => model.id));
    return models;
  }

  if (customModels && typeof customModels === "object") {
    Object.values(customModels).forEach((groupedModels = []) => {
      models.push(...groupedModels.map((model) => model.id));
    });
  }

  return models;
}

export default function ChatModelSelection({
  provider,
  setHasChanges,
  selectedLLMModel,
  setSelectedLLMModel,
}) {
  const { defaultModels, customModels, loading } =
    useGetProviderModels(provider);
  const availableModels = flattenAvailableModels(defaultModels, customModels);
  const resolvedModel =
    availableModels.includes(selectedLLMModel) || availableModels.length === 0
      ? selectedLLMModel
      : availableModels[0];

  useEffect(() => {
    if (loading) return;

    if (availableModels.length === 0) {
      if (selectedLLMModel !== "") setSelectedLLMModel("");
      return;
    }

    if (!availableModels.includes(selectedLLMModel)) {
      setSelectedLLMModel(availableModels[0]);
    }
  }, [loading, availableModels, selectedLLMModel, setSelectedLLMModel]);

  if (DISABLED_PROVIDERS.includes(provider)) return null;

  if (loading) {
    return (
      <select
        required={true}
        disabled={true}
        value=""
        className="bg-zinc-900 light:bg-white text-white light:text-slate-900 text-sm rounded-lg h-8 w-full px-2.5 outline-none border border-zinc-900 light:border-slate-400 cursor-not-allowed"
      >
        <option disabled={true} value="">
          -- waiting for models --
        </option>
      </select>
    );
  }

  return (
    <select
      id="workspace-llm-model-select"
      required={true}
      disabled={availableModels.length === 0}
      value={resolvedModel}
      onChange={(e) => {
        setHasChanges(true);
        setSelectedLLMModel(e.target.value);
      }}
      className="bg-zinc-900 light:bg-white text-white light:text-slate-900 text-sm rounded-lg h-8 w-full px-2.5 outline-none border border-zinc-900 light:border-slate-400 cursor-pointer"
    >
      {availableModels.length === 0 && (
        <option disabled={true} value="">
          -- no models available --
        </option>
      )}
      {defaultModels.length > 0 && (
        <optgroup label="General models">
          {defaultModels.map((model) => {
            return (
              <option key={model} value={model}>
                {model}
              </option>
            );
          })}
        </optgroup>
      )}
      {Array.isArray(customModels) && customModels.length > 0 && (
        <optgroup label="Discovered models">
          {customModels.map((model) => {
            return (
              <option key={model.id} value={model.id}>
                {model.name || model.id}
              </option>
            );
          })}
        </optgroup>
      )}
      {/* For providers like TogetherAi where we partition model by creator entity. */}
      {!Array.isArray(customModels) && Object.keys(customModels).length > 0 && (
        <>
          {Object.entries(customModels).map(([organization, models]) => (
            <optgroup key={organization} label={organization}>
              {models.map((model) => (
                <option key={model.id} value={model.id}>
                  {model.name}
                </option>
              ))}
            </optgroup>
          ))}
        </>
      )}
    </select>
  );
}
