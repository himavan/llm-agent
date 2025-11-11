# AI Worksheet Generator

Generate educational worksheets with AI-powered question generation using multiple LLM providers.

## Features

- **Multiple LLM Providers**: Choose from OpenAI, Claude, Gemini, or Perplexity
- **Model Selection**: Pick specific models for each provider (GPT-4, Claude 3.5, Gemini Pro, etc.)
- **Question Types**:
  - Fill in the Blank
  - Multiple Choice
  - Labeling Questions
  - Match the Following
- **Content Input Options**:
  - Direct text input
  - URL content extraction
  - PDF upload (coming soon)
- **Question-by-Question Generation**: Watch questions being created one at a time, like a chat agent
- **Real-time Streaming Feedback**: See detailed progress for each individual question
- **Live Preview**: Questions appear immediately as they're generated
- **Export**: Download worksheets as JSON

## Setup

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Configure API Keys**:

   Create a `.env.local` file (optional - you can also enter API keys in the UI):
   ```bash
   cp .env.example .env.local
   ```

   Add your API keys:
   ```
   OPENAI_API_KEY=your_openai_api_key_here
   ANTHROPIC_API_KEY=your_anthropic_api_key_here
   GOOGLE_API_KEY=your_google_api_key_here
   PERPLEXITY_API_KEY=your_perplexity_api_key_here
   ```

   **Note**: You only need the API key for the provider you want to use.

3. **Run the development server**:
   ```bash
   npm run dev
   ```

4. **Open your browser**:
   Navigate to [http://localhost:3000](http://localhost:3000)

## Usage

1. **Select AI Provider**: Choose your preferred LLM (OpenAI, Claude, Gemini, or Perplexity)
2. **Enter API Key**: Input your API key for the selected provider
3. **Add Content**:
   - Paste text directly
   - Enter a URL to extract content
   - Upload a PDF file
4. **Configure Questions**:
   - Select question types (can choose multiple)
   - Set number of questions (1-20)
   - Choose difficulty level (easy, medium, hard)
5. **Generate**: Click "Generate Worksheet"
6. **Preview**: Watch the real-time progress and preview generated questions
7. **Export**: Download your worksheet as JSON

## API Keys

Get your API keys from:
- **OpenAI**: [https://platform.openai.com/api-keys](https://platform.openai.com/api-keys)
- **Anthropic (Claude)**: [https://console.anthropic.com/](https://console.anthropic.com/)
- **Google (Gemini)**: [https://ai.google.dev/](https://ai.google.dev/)
- **Perplexity**: [https://www.perplexity.ai/settings/api](https://www.perplexity.ai/settings/api)

## Tech Stack

- **Framework**: Next.js 15 (App Router)
- **UI**: shadcn/ui + Tailwind CSS
- **Language**: TypeScript
- **LLM SDKs**: OpenAI, Anthropic, Google Generative AI
- **Icons**: Lucide React

## Project Structure

```
├── src/
│   ├── app/
│   │   ├── api/generate/       # API route for question generation
│   │   ├── layout.tsx          # Root layout
│   │   ├── page.tsx            # Main page
│   │   └── globals.css         # Global styles
│   ├── components/
│   │   ├── ui/                 # shadcn UI components
│   │   └── worksheet/          # Worksheet-specific components
│   ├── lib/
│   │   ├── llm-providers.ts    # LLM provider integrations
│   │   └── utils.ts            # Utility functions
│   └── types/
│       └── index.ts            # TypeScript types
├── package.json
└── README.md
```

## Development

```bash
# Run development server
npm run dev

# Build for production
npm run build

# Start production server
npm start

# Lint code
npm run lint
```

## Features in Action

### Real-time Progress
The application provides live feedback as it:
1. Fetches content (for URLs)
2. Analyzes the content
3. Generates questions using the selected LLM
4. Streams responses back to you

### Question Preview
Each generated question is displayed with:
- Question text
- Answer options (for MCQ)
- Correct answers highlighted
- Explanations (where applicable)
- Proper formatting for each question type

### Export Options
Export your worksheets as JSON for:
- Integration with other tools
- Printing/formatting
- Future editing
- Version control

## Notes

- API keys are **never stored** on the server - they're only used during your session
- The app works entirely client-side after the initial page load
- Streaming responses provide real-time feedback during generation
- Question quality depends on content quality and LLM selection

## License

MIT
