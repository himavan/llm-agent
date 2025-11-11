import OpenAI from 'openai';
import Anthropic from '@anthropic-ai/sdk';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { LLMProvider } from '@/types';

export interface StreamResponse {
  content: string;
  done: boolean;
}

export async function* generateWithOpenAI(
  prompt: string,
  apiKey: string,
  model: string = 'gpt-4-turbo-preview'
): AsyncGenerator<StreamResponse> {
  const openai = new OpenAI({ apiKey });

  const stream = await openai.chat.completions.create({
    model,
    messages: [{ role: 'user', content: prompt }],
    stream: true,
  });

  let fullContent = '';
  for await (const chunk of stream) {
    const content = chunk.choices[0]?.delta?.content || '';
    fullContent += content;
    yield { content: fullContent, done: false };
  }

  yield { content: fullContent, done: true };
}

export async function* generateWithClaude(
  prompt: string,
  apiKey: string,
  model: string = 'claude-3-5-sonnet-20241022'
): AsyncGenerator<StreamResponse> {
  const anthropic = new Anthropic({ apiKey });

  const stream = await anthropic.messages.stream({
    model,
    max_tokens: 4096,
    messages: [{ role: 'user', content: prompt }],
  });

  let fullContent = '';
  for await (const chunk of stream) {
    if (chunk.type === 'content_block_delta' && chunk.delta.type === 'text_delta') {
      fullContent += chunk.delta.text;
      yield { content: fullContent, done: false };
    }
  }

  yield { content: fullContent, done: true };
}

export async function* generateWithGemini(
  prompt: string,
  apiKey: string,
  modelName: string = 'gemini-1.5-pro'
): AsyncGenerator<StreamResponse> {
  const genAI = new GoogleGenerativeAI(apiKey);
  const model = genAI.getGenerativeModel({ model: modelName });

  const result = await model.generateContentStream(prompt);

  let fullContent = '';
  for await (const chunk of result.stream) {
    const chunkText = chunk.text();
    fullContent += chunkText;
    yield { content: fullContent, done: false };
  }

  yield { content: fullContent, done: true };
}

export async function* generateWithPerplexity(
  prompt: string,
  apiKey: string,
  model: string = 'llama-3.1-sonar-large-128k-online'
): AsyncGenerator<StreamResponse> {
  // Perplexity uses OpenAI-compatible API
  const openai = new OpenAI({
    apiKey,
    baseURL: 'https://api.perplexity.ai',
  });

  const stream = await openai.chat.completions.create({
    model,
    messages: [{ role: 'user', content: prompt }],
    stream: true,
  });

  let fullContent = '';
  for await (const chunk of stream) {
    const content = chunk.choices[0]?.delta?.content || '';
    fullContent += content;
    yield { content: fullContent, done: false };
  }

  yield { content: fullContent, done: true };
}

export function getGeneratorForProvider(provider: LLMProvider) {
  switch (provider) {
    case 'openai':
      return generateWithOpenAI;
    case 'claude':
      return generateWithClaude;
    case 'gemini':
      return generateWithGemini;
    case 'perplexity':
      return generateWithPerplexity;
    default:
      throw new Error(`Unknown provider: ${provider}`);
  }
}
