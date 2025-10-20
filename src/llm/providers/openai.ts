import OpenAI from 'openai';
import { LLMProviderInterface, LLMRequest, LLMResponse } from '../types';

export class OpenAIProvider implements LLMProviderInterface {
  private client: OpenAI;

  constructor(apiKey: string) {
    this.client = new OpenAI({
      apiKey: apiKey
    });
  }

  async generate(request: LLMRequest): Promise<LLMResponse> {
    const { prompt, systemPrompt, config } = request;
    
    try {
      const messages = [];
      
      if (systemPrompt) {
        messages.push({
          role: 'system',
          content: systemPrompt
        });
      }
      
      messages.push({
        role: 'user',
        content: prompt
      });

      const completion = await this.client.chat.completions.create({
        model: config.model,
        messages: messages as any,
        temperature: config.temperature || 0.7,
        max_tokens: config.maxTokens || 4000
      });

      const content = completion.choices[0]?.message?.content || '';
      const usage = completion.usage;

      return {
        content,
        usage: usage ? {
          promptTokens: usage.prompt_tokens,
          completionTokens: usage.completion_tokens,
          totalTokens: usage.total_tokens
        } : undefined
      };
    } catch (error) {
      throw new Error(`OpenAI API error: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }
}
