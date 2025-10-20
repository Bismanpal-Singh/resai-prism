import { ProjectAnalysis } from '../analyzers/project-analyzer';
import { LLMProvider, LLMConfig, LLMRequest } from './types';
import { OpenAIProvider } from './providers/openai';
import { GeminiProvider } from './providers/gemini';
import { DeepSeekProvider } from './providers/deepseek';

export interface LLMOptions {
  projectAnalysis: ProjectAnalysis;
  template: string;
  provider: LLMProvider;
  apiKey: string;
  model: string;
  promptType: 'readme' | 'docs' | 'blog';
}

export async function generateWithLLM(options: LLMOptions): Promise<string> {
  const { projectAnalysis, template, provider, apiKey, model, promptType } = options;
  
  // Create the appropriate provider instance
  const llmProvider = createLLMProvider(provider, apiKey);
  
  // Create the prompt based on the project analysis
  const prompt = createPrompt(projectAnalysis, promptType);
  const systemPrompt = getSystemPrompt(promptType);
  
  const request: LLMRequest = {
    prompt,
    systemPrompt,
    config: {
      provider,
      apiKey,
      model,
      temperature: 0.7,
      maxTokens: 4000
    }
  };
  
  try {
    const response = await llmProvider.generate(request);
    return response.content;
  } catch (error) {
    throw new Error(`${provider} API error: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

function createLLMProvider(provider: LLMProvider, apiKey: string) {
  switch (provider) {
    case 'openai':
      return new OpenAIProvider(apiKey);
    case 'gemini':
      return new GeminiProvider(apiKey);
    case 'deepseek':
      return new DeepSeekProvider(apiKey);
    default:
      throw new Error(`Unsupported LLM provider: ${provider}`);
  }
}

function createPrompt(projectAnalysis: ProjectAnalysis, promptType: string): string {
  const { files, languages, totalFiles, packageJson, readme } = projectAnalysis;
  
  let prompt = `Generate a comprehensive ${promptType} for this project:\n\n`;
  
  // Project overview
  if (packageJson) {
    prompt += `Project Name: ${packageJson.name || 'Unknown'}\n`;
    prompt += `Description: ${packageJson.description || 'No description provided'}\n`;
    prompt += `Version: ${packageJson.version || 'Unknown'}\n`;
    if (packageJson.scripts) {
      prompt += `Available Scripts: ${Object.keys(packageJson.scripts).join(', ')}\n`;
    }
    if (packageJson.dependencies) {
      prompt += `Dependencies: ${Object.keys(packageJson.dependencies).length} packages\n`;
    }
    prompt += '\n';
  }
  
  // Language breakdown
  prompt += `Project Statistics:\n`;
  prompt += `- Total Files: ${totalFiles}\n`;
  prompt += `- Languages: ${Object.entries(languages).map(([lang, count]) => `${lang} (${count} files)`).join(', ')}\n\n`;
  
  // Key files with content and summaries (limit to avoid token limits)
  const keyFiles = files
    .filter(file => isKeyFile(file.relativePath, file.language) && file.content)
    .slice(0, 3); // Limit to 3 key files to avoid token limits
  
  prompt += `Key Source Files Analysis:\n`;
  for (const file of keyFiles) {
    prompt += `\n--- ${file.relativePath} (${file.language}) ---\n`;
    if (file.codeSummary) {
      prompt += `Summary: ${file.codeSummary}\n`;
    }
    prompt += `Code:\n${file.content?.substring(0, 1500) || ''}\n`; // Limit content to 1500 chars per file
  }
  
  // Existing README context (if any)
  if (readme && promptType === 'readme') {
    prompt += `\nExisting README content (for reference):\n${readme.substring(0, 500)}...\n\n`;
  }
  
  prompt += `\nPlease generate a professional ${promptType} that includes:\n`;
  if (promptType === 'readme') {
    prompt += `- Project title and description\n`;
    prompt += `- Installation instructions\n`;
    prompt += `- Usage examples\n`;
    prompt += `- API documentation (if applicable)\n`;
    prompt += `- Contributing guidelines\n`;
    prompt += `- License information\n`;
    prompt += `- Badges and links\n`;
  }
  
  return prompt;
}

function getSystemPrompt(promptType: string): string {
  const basePrompt = `You are an expert technical writer and developer. Generate high-quality, professional documentation that is clear, comprehensive, and well-structured.`;
  
  if (promptType === 'readme') {
    return `${basePrompt} Focus on creating a README.md that follows best practices for open-source projects, includes proper markdown formatting, and provides all necessary information for users to understand, install, and use the project.`;
  }
  
  return basePrompt;
}

function isKeyFile(relativePath: string, language: string): boolean {
  // Skip non-code files
  const skipExtensions = ['.md', '.txt', '.log', '.json', '.yml', '.yaml', '.xml', '.css', '.scss', '.sass', '.less'];
  if (skipExtensions.some(ext => relativePath.endsWith(ext))) {
    return false;
  }
  
  // Key files that are important for understanding the project
  const keyPatterns = [
    /^src\//,
    /^lib\//,
    /^app\//,
    /^components\//,
    /^utils\//,
    /^controllers\//,
    /^services\//,
    /^models\//,
    /^routes\//,
    /^middleware\//,
    /^index\.(js|ts|jsx|tsx)$/,
    /^main\.(js|ts|jsx|tsx)$/,
    /^app\.(js|ts|jsx|tsx)$/,
    /^server\.(js|ts)$/,
    /^config\.(js|ts)$/,
    /^setup\.(js|ts)$/,
    /^init\.(js|ts)$/,
    /^cli\//,
    /^bin\//,
    /^commands\//,
    /^generators\//,
    /^analyzers\//,
    /^llm\//
  ];
  
  const keyExtensions = ['.js', '.ts', '.jsx', '.tsx', '.py', '.java', '.go', '.rs', '.php', '.rb', '.cpp', '.c', '.cs'];
  
  return keyPatterns.some(pattern => pattern.test(relativePath)) || 
         keyExtensions.some(ext => relativePath.endsWith(ext));
}
