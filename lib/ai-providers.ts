import { createOpenAI } from "@ai-sdk/openai";
import { createAnthropic } from "@ai-sdk/anthropic";

export interface ModelConfig {
  id: string;
  name: string;
  provider: "openai" | "anthropic";
  description: string;
  maxTokens: number;
}

export const supportedModels: ModelConfig[] = [
  {
    id: "gpt-4o",
    name: "GPT-4o",
    provider: "openai",
    description: "Most capable OpenAI model, multimodal",
    maxTokens: 4096,
  },
  {
    id: "gpt-4o-mini",
    name: "GPT-4o Mini",
    provider: "openai",
    description: "Fast and affordable for lightweight tasks",
    maxTokens: 4096,
  },
  {
    id: "gpt-4-turbo",
    name: "GPT-4 Turbo",
    provider: "openai",
    description: "High intelligence with vision capabilities",
    maxTokens: 4096,
  },
  {
    id: "claude-3-5-sonnet-20241022",
    name: "Claude 3.5 Sonnet",
    provider: "anthropic",
    description: "Best balance of intelligence and speed",
    maxTokens: 4096,
  },
  {
    id: "claude-3-haiku-20240307",
    name: "Claude 3 Haiku",
    provider: "anthropic",
    description: "Fastest Anthropic model",
    maxTokens: 4096,
  },
  {
    id: "claude-3-opus-20240229",
    name: "Claude 3 Opus",
    provider: "anthropic",
    description: "Most capable Anthropic model",
    maxTokens: 4096,
  },
];

export function getModelConfig(modelId: string): ModelConfig | undefined {
  return supportedModels.find((m) => m.id === modelId);
}

export function getProvider(modelId: string) {
  const config = getModelConfig(modelId);
  if (!config) return null;

  if (config.provider === "openai") {
    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) return null;

    const openai = createOpenAI({ apiKey });
    return openai(modelId);
  }

  if (config.provider === "anthropic") {
    const apiKey = process.env.ANTHROPIC_API_KEY;
    if (!apiKey) return null;

    const anthropic = createAnthropic({ apiKey });
    return anthropic(modelId);
  }

  return null;
}

export function getModelsByProvider() {
  const grouped: Record<string, ModelConfig[]> = {};

  for (const model of supportedModels) {
    if (!grouped[model.provider]) {
      grouped[model.provider] = [];
    }
    grouped[model.provider].push(model);
  }

  return grouped;
}
