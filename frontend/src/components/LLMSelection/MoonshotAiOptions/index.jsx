import { useState, useEffect } from "react";
import System from "@/models/system";

export default function MoonshotAiOptions({ settings }) {
  const [basePath, setBasePath] = useState(
    settings?.MoonshotAiBasePath || "https://api.moonshot.cn/v1"
  );
  const [inputValue, setInputValue] = useState(settings?.MoonshotAiApiKey);
  const [moonshotAiKey, setMoonshotAiKey] = useState(
    settings?.MoonshotAiApiKey
  );

  return (
    <div className="flex flex-col gap-y-7">
      <div className="flex gap-[36px] mt-1.5 flex-wrap">
        <div className="flex flex-col w-60">
          <label className="text-white text-sm font-semibold block mb-3">
            Base URL
          </label>
          <input
            type="url"
            name="MoonshotAiBasePath"
            className="border-none bg-theme-settings-input-bg text-white placeholder:text-theme-settings-input-placeholder text-sm rounded-lg focus:outline-primary-button active:outline-primary-button outline-none block w-full p-2.5"
            placeholder="https://api.moonshot.cn/v1"
            defaultValue={settings?.MoonshotAiBasePath || basePath}
            required={true}
            autoComplete="off"
            spellCheck={false}
            onChange={(e) => setBasePath(e.target.value)}
          />
        </div>
        <div className="flex flex-col w-60">
          <label className="text-white text-sm font-semibold block mb-3">
            API Key
          </label>
          <input
            type="password"
            name="MoonshotAiApiKey"
            className="border-none bg-theme-settings-input-bg text-white placeholder:text-theme-settings-input-placeholder text-sm rounded-lg focus:outline-primary-button active:outline-primary-button outline-none block w-full p-2.5"
            placeholder="Moonshot AI API Key"
            defaultValue={settings?.MoonshotAiApiKey ? "*".repeat(20) : ""}
            required={true}
            autoComplete="off"
            spellCheck={false}
            onChange={(e) => setInputValue(e.target.value)}
            onBlur={() => setMoonshotAiKey(inputValue)}
          />
        </div>
        {!settings?.credentialsOnly && (
          <MoonshotAiModelSelection
            settings={settings}
            apiKey={moonshotAiKey}
            basePath={basePath}
          />
        )}
      </div>
    </div>
  );
}

function MoonshotAiModelSelection({ apiKey, basePath, settings }) {
  const [models, setModels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedModel, setSelectedModel] = useState(
    settings?.MoonshotAiModelPref || "kimi-k2.6"
  );

  useEffect(() => {
    async function findCustomModels() {
      setLoading(true);
      const { models: availableModels } = await System.customModels(
        "moonshotai",
        typeof apiKey === "boolean" ? null : apiKey,
        basePath
      );

      setModels(availableModels || []);

      setLoading(false);
    }
    findCustomModels();
  }, [apiKey, basePath]);

  useEffect(() => {
    if (loading) return;
    if (models.length === 0) return;
    if (!models.some((model) => model.id === selectedModel)) {
      setSelectedModel(models[0].id);
    }
  }, [loading, models, selectedModel]);

  if (!apiKey) {
    return (
      <div className="flex flex-col w-60">
        <label className="text-white text-sm font-semibold block mb-3">
          Chat Model Selection
        </label>
        <select
          name="MoonshotAiModelPref"
          disabled={true}
          value=""
          className="border-none bg-theme-settings-input-bg border-gray-500 text-white text-sm rounded-lg block w-full p-2.5"
        >
          <option disabled={true} value="">
            -- Enter API key --
          </option>
        </select>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex flex-col w-60">
        <label className="text-white text-sm font-semibold block mb-3">
          Chat Model Selection
        </label>
        <select
          name="MoonshotAiModelPref"
          disabled={true}
          value=""
          className="border-none bg-theme-settings-input-bg border-gray-500 text-white text-sm rounded-lg block w-full p-2.5"
        >
          <option disabled={true} value="">
            -- loading available models --
          </option>
        </select>
      </div>
    );
  }

  return (
    <div className="flex flex-col w-60">
      <label className="text-white text-sm font-semibold block mb-3">
        Chat Model Selection
      </label>
      <select
        name="MoonshotAiModelPref"
        required={true}
        disabled={models.length === 0}
        value={
          models.some((model) => model.id === selectedModel)
            ? selectedModel
            : ""
        }
        onChange={(e) => setSelectedModel(e.target.value)}
        className="border-none bg-theme-settings-input-bg border-gray-500 text-white text-sm rounded-lg block w-full p-2.5"
      >
        {models.length === 0 && (
          <option disabled={true} value="">
            -- no available models --
          </option>
        )}
        {models.map((model) => (
          <option key={model.id} value={model.id}>
            {model.id}
          </option>
        ))}
      </select>
    </div>
  );
}
