export const MODEL_CONFIG = {
  openai: {
    models: [
      { value: 'gpt-4-turbo-preview', label: 'GPT-4 Turbo' },
      { value: 'gpt-4', label: 'GPT-4' },
      { value: 'gpt-4o', label: 'GPT-4o' },
      { value: 'gpt-4o-mini', label: 'GPT-4o Mini' },
      { value: 'gpt-3.5-turbo', label: 'GPT-3.5 Turbo' },
    ],
    default: 'gpt-4-turbo-preview',
  },
  claude: {
    models: [
      { value: 'claude-3-5-sonnet-20241022', label: 'Claude 3.5 Sonnet' },
      { value: 'claude-3-opus-20240229', label: 'Claude 3 Opus' },
      { value: 'claude-3-sonnet-20240229', label: 'Claude 3 Sonnet' },
      { value: 'claude-3-haiku-20240307', label: 'Claude 3 Haiku' },
    ],
    default: 'claude-3-5-sonnet-20241022',
  },
  gemini: {
    models: [
      { value: 'gemini-1.5-pro', label: 'Gemini 1.5 Pro' },
      { value: 'gemini-1.5-flash', label: 'Gemini 1.5 Flash' },
      { value: 'gemini-pro', label: 'Gemini Pro' },
    ],
    default: 'gemini-1.5-pro',
  },
  perplexity: {
    models: [
      { value: 'llama-3.1-sonar-large-128k-online', label: 'Llama 3.1 Sonar Large (Online)' },
      { value: 'llama-3.1-sonar-small-128k-online', label: 'Llama 3.1 Sonar Small (Online)' },
      { value: 'llama-3.1-sonar-large-128k-chat', label: 'Llama 3.1 Sonar Large (Chat)' },
      { value: 'llama-3.1-sonar-small-128k-chat', label: 'Llama 3.1 Sonar Small (Chat)' },
    ],
    default: 'llama-3.1-sonar-large-128k-online',
  },
} as const;

export type ModelValue =
  | typeof MODEL_CONFIG.openai.models[number]['value']
  | typeof MODEL_CONFIG.claude.models[number]['value']
  | typeof MODEL_CONFIG.gemini.models[number]['value']
  | typeof MODEL_CONFIG.perplexity.models[number]['value'];
