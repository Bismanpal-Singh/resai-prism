import { GoogleGenerativeAI } from '@google/generative-ai';
import { LLMProviderInterface, LLMRequest, LLMResponse } from '../types';

export class GeminiProvider implements LLMProviderInterface {
  private client: GoogleGenerativeAI;

  constructor(apiKey: string) {
    this.client = new GoogleGenerativeAI(apiKey);
  }

  async generate(request: LLMRequest): Promise<LLMResponse> {
    const { prompt, systemPrompt, config } = request;
    
    try {
      const model = this.client.getGenerativeModel({ 
        model: config.model,
        generationConfig: {
          temperature: config.temperature || 0.7,
          maxOutputTokens: config.maxTokens || 4000,
        }
      });

      // Combine system prompt and user prompt
      const fullPrompt = systemPrompt 
        ? `${systemPrompt}\n\n${prompt}` 
        : prompt;

      const result = await model.generateContent(fullPrompt);
      const response = await result.response;
      const content = response.text();

      return {
        content,
        usage: {
          promptTokens: 0, // Gemini doesn't provide detailed token usage
          completionTokens: 0,
          totalTokens: 0
        }
      };
    } catch (error) {
      throw new Error(`Gemini API error: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }
}
