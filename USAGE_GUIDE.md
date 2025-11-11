# AI Worksheet Generator - Usage Guide

## Quick Start

1. **Start the development server** (if not already running):
   ```bash
   npm run dev
   ```

2. **Open your browser** and navigate to:
   ```
   http://localhost:3000
   ```

3. **Wait for compilation**: The first time you load the page, Next.js needs to compile. You should see the page load within a few seconds.

## Step-by-Step Usage

### 1. Select Your AI Provider

The application supports 4 AI providers:
- **OpenAI (GPT-4)** - Best for general content
- **Anthropic Claude** - Excellent for detailed analysis
- **Google Gemini** - Good for creative questions
- **Perplexity** - Great for current events and web content

Click on the dropdown to select your preferred provider.

### 2. Enter Your API Key

For security, API keys are entered directly in the browser and are **never stored**.

Where to get API keys:
- **OpenAI**: Visit https://platform.openai.com/api-keys
- **Claude**: Visit https://console.anthropic.com/
- **Gemini**: Visit https://ai.google.dev/
- **Perplexity**: Visit https://www.perplexity.ai/settings/api

### 3. Add Content

Choose one of three methods:

#### Option A: Text Input (Recommended for first test)
1. Click the "Text" tab
2. Paste your content directly
3. Example content to try:
   ```
   Photosynthesis is the process by which plants use sunlight, water, and carbon dioxide
   to create oxygen and energy in the form of sugar. This process occurs in the chloroplasts
   of plant cells, primarily in the leaves. The green pigment chlorophyll absorbs light energy,
   which drives the chemical reactions of photosynthesis.
   ```

#### Option B: URL
1. Click the "URL" tab
2. Enter any article URL
3. The app will fetch and extract the content
4. Example: `https://en.wikipedia.org/wiki/Photosynthesis`

#### Option C: PDF
1. Click the "PDF" tab
2. Upload a PDF file
3. Text will be extracted automatically

### 4. Configure Question Settings

**Question Types** (Select one or more):
- ✅ **Fill in the Blank**: "The process of _____ creates oxygen"
- ✅ **Multiple Choice**: Questions with 4 options
- ✅ **Labeling**: Label parts of a diagram/concept
- ✅ **Match Following**: Match items from two columns

**Number of Questions**:
- Use the slider to select 1-20 questions

**Difficulty Level**:
- Easy: Basic recall questions
- Medium: Understanding and application
- Hard: Analysis and evaluation

### 5. Generate Questions

1. Click the blue **"Generate Worksheet"** button
2. Watch the progress bar and status messages:
   - "Analyzing content..."
   - "Generating questions..."
   - Progress: 0% → 100%

### 6. Preview Questions

Questions appear in real-time on the right panel as they're generated. Each question shows:
- Question text
- Answer options (for MCQ)
- Correct answers highlighted in green
- Explanations (where available)

### 7. Export Your Worksheet

Click the **"Export"** button to download your worksheet as a JSON file.

## Troubleshooting

### "AI provider is not showing"

If you can't see the provider dropdown, try:

1. **Check browser console** (F12 or Cmd+Option+I):
   - Look for any JavaScript errors
   - Check the Network tab for failed requests

2. **Verify the page loaded**:
   - You should see "AI Worksheet Generator" at the top
   - If the page is blank, wait a few more seconds for compilation

3. **Clear browser cache and reload**:
   ```
   Cmd+Shift+R (Mac) or Ctrl+Shift+R (Windows)
   ```

4. **Check the terminal** for compilation errors:
   - Look for any red error messages
   - Compilation should complete with "✓ Compiled"

5. **Restart the dev server**:
   ```bash
   # Stop the current server (Ctrl+C)
   npm run dev
   ```

### Common Issues

**"Failed to generate questions"**
- ✅ Verify your API key is correct
- ✅ Check you have API credits/quota available
- ✅ Ensure content is not empty
- ✅ Try with simpler content first

**"No questions generated yet"**
- This is normal before clicking "Generate Worksheet"
- Configure settings and click the button

**API Key errors**
- API keys must be valid for the selected provider
- Don't mix up providers (e.g., OpenAI key won't work with Claude)
- Check for extra spaces when copy-pasting

## Example Workflow

Here's a complete example to test the app:

1. **Select Provider**: OpenAI (GPT-4)
2. **Enter API Key**: `sk-...` (your key)
3. **Content Type**: Text
4. **Paste Content**:
   ```
   The water cycle describes how water evaporates from the surface of the earth,
   rises into the atmosphere, cools and condenses into clouds, and falls back to
   the surface as precipitation. This cycle is crucial for distributing water
   across the planet and supporting all forms of life.
   ```
5. **Question Types**: Select "Multiple Choice" and "Fill in the Blank"
6. **Number**: 5 questions
7. **Difficulty**: Medium
8. **Click**: "Generate Worksheet"
9. **Wait**: 10-30 seconds
10. **Review**: Questions appear in the preview panel

## Real-time Feedback

The app shows you what's happening at each step:

1. **Fetching content from URL...** (10%)
   - Only for URL inputs
   - Downloading and parsing webpage

2. **Content fetched successfully** (30%)
   - Content ready for processing

3. **Analyzing content...** (40%)
   - AI is reading and understanding your content

4. **Generating questions...** (50-90%)
   - AI is creating questions
   - You may see partial content streaming

5. **Complete** (100%)
   - All questions generated
   - Ready to preview and export

## Best Practices

### Content Quality
- ✅ Provide clear, well-structured content
- ✅ Use 200-1000 words for best results
- ✅ Ensure content is educational/factual
- ❌ Avoid very short snippets (< 50 words)
- ❌ Avoid content with lots of code/symbols

### Question Settings
- Start with 3-5 questions to test
- Mix question types for variety
- Adjust difficulty based on target audience
- For URLs, choose article pages (not homepages)

### API Keys
- Keep your keys secure
- Don't share them publicly
- Monitor your usage in the provider dashboard
- The app doesn't store keys (enter each session)

## Features Overview

### ✨ Real-time Streaming
- See progress as questions are generated
- Get immediate feedback if something goes wrong
- No waiting for the entire batch to complete

### 🎯 Multiple Question Types
- **Fill in the Blank**: Tests recall and key terms
- **Multiple Choice**: Assesses understanding
- **Labeling**: Visual/conceptual organization
- **Match Following**: Relationships and connections

### 🔄 Live Preview
- Instant preview of each question
- Correct answers clearly marked
- Professional formatting
- Ready for classroom use

### 📤 Export Options
- JSON format for flexibility
- Includes metadata (date, provider, difficulty)
- Easy to integrate with other tools

## Next Steps

After generating your first worksheet:
1. Review the question quality
2. Try different AI providers to compare
3. Experiment with different question types
4. Adjust difficulty levels
5. Export and use in your teaching/learning materials

## Support

If you encounter issues:
1. Check this guide first
2. Review the README.md
3. Check browser console for errors
4. Verify API key validity
5. Try with minimal settings (1-2 questions, text input)

Happy worksheet generation! 🎓
