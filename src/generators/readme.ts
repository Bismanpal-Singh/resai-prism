import fs from 'fs-extra';
import path from 'path';
import { analyzeProject } from '../analyzers/project-analyzer';
import { generateWithLLM } from '../llm/openai-client';
import { createReadmeTemplate } from '../utils/template-engine';

export interface ReadmeOptions {
  outputPath: string;
  template: string;
  provider: 'openai' | 'gemini' | 'deepseek';
  apiKey: string;
  model: string;
  verbose?: boolean;
}

export interface ReadmeResult {
  outputPath: string;
  content: string;
}

export async function generateReadme(options: ReadmeOptions): Promise<ReadmeResult> {
  const { outputPath, template, provider, apiKey, model, verbose } = options;
  
  if (verbose) {
    console.log('Starting README generation...');
    console.log(`Output path: ${outputPath}`);
    console.log(`Template: ${template}`);
    console.log(`Model: ${model}`);
  }

  // Analyze the project structure
  const projectAnalysis = await analyzeProject(process.cwd(), { verbose });
  
  if (verbose) {
    console.log('Project analysis completed');
    console.log(`Found ${projectAnalysis.files.length} files`);
    console.log(`Main languages: ${Object.keys(projectAnalysis.languages).join(', ')}`);
  }

  // Generate README content using LLM
  const readmeContent = await generateWithLLM({
    projectAnalysis,
    template,
    provider,
    apiKey,
    model,
    promptType: 'readme'
  });

  // Ensure output directory exists
  const outputDir = path.dirname(outputPath);
  await fs.ensureDir(outputDir);

  // Write the README file
  await fs.writeFile(outputPath, readmeContent, 'utf8');

  return {
    outputPath,
    content: readmeContent
  };
}
