import fs from 'fs-extra';
import path from 'path';
import { cosmiconfig } from 'cosmiconfig';

export interface ResAIConfig {
  llm?: {
    provider?: 'openai' | 'gemini' | 'deepseek';
    apiKey?: string;
    model?: string;
  };
  output?: {
    readme?: string;
    docs?: string;
    blog?: string;
  };
  analysis?: {
    maxFileSize?: number;
    includeContent?: boolean;
    ignorePatterns?: string[];
  };
}

export async function loadConfig(projectPath: string): Promise<ResAIConfig> {
  const explorer = cosmiconfig('resai-prism', {
    searchPlaces: [
      'resai-prism.json',
      'resai-prism.yaml',
      'resai-prism.yml',
      '.resai-prism.json',
      '.resai-prism.yaml',
      '.resai-prism.yml',
      'package.json'
    ]
  });

  try {
    const result = await explorer.search(projectPath);
    return result?.config || {};
  } catch (error) {
    return {};
  }
}

export async function getAPIKey(provider: string, config: ResAIConfig): Promise<string | null> {
  // Priority order:
  // 1. Config file
  if (config.llm?.apiKey) {
    return config.llm.apiKey;
  }

  // 2. Environment variables
  const envVar = provider === 'gemini' ? 'GEMINI_API_KEY' : 
                 provider === 'deepseek' ? 'DEEPSEEK_API_KEY' : 'OPENAI_API_KEY';
  
  return process.env[envVar] || null;
}

export async function getModel(provider: string, config: ResAIConfig): Promise<string> {
  // Use config model or defaults
  if (config.llm?.model) {
    return config.llm.model;
  }

  // Default models
  switch (provider) {
    case 'gemini':
      return 'gemini-2.0-flash';
    case 'openai':
      return 'gpt-4';
    case 'deepseek':
      return 'deepseek-chat';
    default:
      return 'gemini-2.0-flash';
  }
}
