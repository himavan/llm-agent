# Model Configuration Guide

## Overview

The application now supports **model selection** for each LLM provider. You can choose from multiple models depending on your needs (speed, cost, capabilities).

## How to Use

1. **Select Provider** (OpenAI, Claude, Gemini, or Perplexity)
2. **Select Model** - The dropdown will show available models for that provider
3. The model automatically updates to the default when you change providers

## Available Models

### OpenAI
- **GPT-4 Turbo** (Default) - Most capable, best for complex questions
- **GPT-4** - Original GPT-4
- **GPT-4o** - Optimized version with vision capabilities
- **GPT-4o Mini** - Faster and cheaper variant
- **GPT-3.5 Turbo** - Fastest and most economical

### Anthropic Claude
- **Claude 3.5 Sonnet** (Default) - Latest and most capable
- **Claude 3 Opus** - Most powerful Claude 3 model
- **Claude 3 Sonnet** - Balanced performance
- **Claude 3 Haiku** - Fastest and most economical

### Google Gemini
- **Gemini 1.5 Pro** (Default) - Most capable
- **Gemini 1.5 Flash** - Faster variant
- **Gemini Pro** - Standard model

### Perplexity
- **Llama 3.1 Sonar Large (Online)** (Default) - Best for web-connected tasks
- **Llama 3.1 Sonar Small (Online)** - Faster online variant
- **Llama 3.1 Sonar Large (Chat)** - Best for pure chat/generation
- **Llama 3.1 Sonar Small (Chat)** - Faster chat variant

## Model Selection Tips

### For Best Quality
- OpenAI: **GPT-4 Turbo**
- Claude: **Claude 3.5 Sonnet** or **Claude 3 Opus**
- Gemini: **Gemini 1.5 Pro**
- Perplexity: **Llama 3.1 Sonar Large (Online)**

### For Speed & Cost
- OpenAI: **GPT-4o Mini** or **GPT-3.5 Turbo**
- Claude: **Claude 3 Haiku**
- Gemini: **Gemini 1.5 Flash**
- Perplexity: **Llama 3.1 Sonar Small**

### For Current Events/Web Content
- Perplexity: Use **Online** models
- These have access to recent information and web search

## Configuration Files

The model configuration is defined in:
- **[src/lib/model-config.ts](src/lib/model-config.ts)** - Model definitions and defaults

## Adding New Models

To add a new model:

1. Open [src/lib/model-config.ts](src/lib/model-config.ts)
2. Add the model to the appropriate provider's `models` array:

```typescript
{
  value: 'model-name',  // Exact model identifier for the API
  label: 'Display Name' // User-friendly name shown in dropdown
}
```

3. Optionally update the `default` if you want to change the default model

Example:
```typescript
openai: {
  models: [
    { value: 'gpt-4-turbo-preview', label: 'GPT-4 Turbo' },
    { value: 'gpt-4', label: 'GPT-4' },
    // Add new model here:
    { value: 'gpt-4-vision', label: 'GPT-4 Vision' },
  ],
  default: 'gpt-4-turbo-preview',
}
```

## Technical Details

### State Management
- Provider changes automatically update the model to that provider's default
- Model selection is independent per provider (switching back restores previous selection)

### API Integration
The selected model is passed through:
1. **UI** ([src/app/page.tsx](src/app/page.tsx)) → Sets `model` state
2. **API Route** ([src/app/api/generate/route.ts](src/app/api/generate/route.ts)) → Receives model parameter
3. **LLM Providers** ([src/lib/llm-providers.ts](src/lib/llm-providers.ts)) → Uses model in API calls

### Type Safety
The model values are type-safe through the `ModelValue` type in [src/lib/model-config.ts](src/lib/model-config.ts).

## UI Updates

The model selector appears right below the provider selector in the "AI Provider" card:

```
┌─────────────────────────┐
│ Provider: OpenAI        │  ← Provider dropdown
│ Model: GPT-4 Turbo      │  ← Model dropdown (NEW)
│ API Key: ************   │
└─────────────────────────┘
```

## Notes

- All models support the same question generation features
- Model capabilities may vary (some are better at specific question types)
- Pricing varies significantly between models - check provider pricing pages
- Online models (Perplexity) may have different rate limits
- Some models may have token limits that affect generation
