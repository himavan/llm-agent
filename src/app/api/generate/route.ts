import { NextRequest } from 'next/server';
import { getGeneratorForProvider } from '@/lib/llm-providers';
import { LLMProvider, QuestionType } from '@/types';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

function createPrompt(
  content: string,
  questionTypes: QuestionType[],
  numberOfQuestions: number,
  difficulty?: string
): string {
  const typeDescriptions = {
    'fill-in-blank': 'Fill in the blank questions with answers',
    'multiple-choice': 'Multiple choice questions with 4 options and correct answer',
    'labeling': 'Labeling questions with items to be labeled',
    'match-following': 'Match the following questions with pairs to match',
  };

  const types = questionTypes.map((t) => typeDescriptions[t]).join(', ');

  return `You are generating ${numberOfQuestions} educational worksheet questions based on the following content.

Content:
${content}

Question types to generate: ${types}
${difficulty ? `Difficulty level: ${difficulty}` : ''}

IMPORTANT: Generate questions ONE AT A TIME, showing your thought process. For each question:
1. First, explain what concept you're testing (e.g., "Testing understanding of photosynthesis process...")
2. Then provide the question in JSON format
3. Use this exact format for each question type:

Fill-in-blank format:
{
  "type": "fill-in-blank",
  "question": "sentence with _____ for blanks",
  "answer": ["word1", "word2"]
}

Multiple-choice format:
{
  "type": "multiple-choice",
  "question": "question text",
  "options": ["option A", "option B", "option C", "option D"],
  "correctAnswer": 0,
  "explanation": "why this is correct"
}

Labeling format:
{
  "type": "labeling",
  "title": "title",
  "description": "description",
  "items": [{"id": "1", "label": "label text"}]
}

Match-following format:
{
  "type": "match-following",
  "title": "title",
  "pairs": [{"left": "item 1", "right": "match 1"}]
}

Generate ${numberOfQuestions} questions, showing your thinking for each one.`;
}

function createSingleQuestionPrompt(
  content: string,
  questionType: QuestionType,
  difficulty?: string,
  questionNumber?: number
): string {
  const typeDescriptions = {
    'fill-in-blank': 'a fill-in-the-blank question with answer key',
    'multiple-choice': 'a multiple choice question with 4 options and explanation',
    'labeling': 'a labeling question with items to label',
    'match-following': 'a match-the-following question with pairs',
  };

  return `Based on this content, create ${typeDescriptions[questionType]}${questionNumber ? ` (Question #${questionNumber})` : ''}.

Content:
${content}

${difficulty ? `Difficulty: ${difficulty}` : ''}

Return ONLY a valid JSON object (no markdown, no code blocks, no extra text) in this exact format:

${questionType === 'fill-in-blank' ? `{
  "type": "fill-in-blank",
  "question": "The process of _____ converts sunlight into energy",
  "answer": ["photosynthesis"]
}` : ''}${questionType === 'multiple-choice' ? `{
  "type": "multiple-choice",
  "question": "What is the main purpose of photosynthesis?",
  "options": ["To produce oxygen", "To create energy", "To absorb water", "To release CO2"],
  "correctAnswer": 1,
  "explanation": "Photosynthesis primarily creates energy in the form of glucose for the plant"
}` : ''}${questionType === 'labeling' ? `{
  "type": "labeling",
  "title": "Parts of a Leaf",
  "description": "Label the following parts involved in photosynthesis",
  "items": [
    {"id": "1", "label": "Chloroplast"},
    {"id": "2", "label": "Stomata"}
  ]
}` : ''}${questionType === 'match-following' ? `{
  "type": "match-following",
  "title": "Match the Process to its Function",
  "pairs": [
    {"left": "Chlorophyll", "right": "Absorbs light energy"},
    {"left": "Stomata", "right": "Allows gas exchange"}
  ]
}` : ''}`;
}

async function fetchContent(url: string): Promise<string> {
  try {
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`Failed to fetch URL: ${response.statusText}`);
    }
    const html = await response.text();
    // Basic HTML to text conversion (strip tags)
    return html.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 10000);
  } catch (error) {
    throw new Error(`Error fetching URL: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

export async function POST(req: NextRequest) {
  const encoder = new TextEncoder();

  try {
    const body = await req.json();
    const {
      provider,
      model,
      content,
      contentType,
      questionTypes,
      numberOfQuestions,
      difficulty,
      apiKey,
    } = body as {
      provider: LLMProvider;
      model?: string;
      content: string;
      contentType: 'text' | 'url' | 'pdf';
      questionTypes: QuestionType[];
      numberOfQuestions: number;
      difficulty?: string;
      apiKey: string;
    };

    if (!apiKey) {
      return new Response('API key is required', { status: 400 });
    }

    // Process content based on type
    let processedContent = content;
    if (contentType === 'url') {
      const stream = new ReadableStream({
        async start(controller) {
          controller.enqueue(
            encoder.encode(`data: ${JSON.stringify({ step: 'Fetching content from URL...', progress: 10 })}\n\n`)
          );

          try {
            processedContent = await fetchContent(content);
            controller.enqueue(
              encoder.encode(`data: ${JSON.stringify({ step: 'Content fetched successfully', progress: 30 })}\n\n`)
            );
          } catch (error) {
            controller.enqueue(
              encoder.encode(`data: ${JSON.stringify({ error: error instanceof Error ? error.message : 'Failed to fetch URL' })}\n\n`)
            );
            controller.close();
            return;
          }

          // Now generate questions
          await generateQuestions(controller, provider, processedContent, questionTypes, numberOfQuestions, difficulty, apiKey, model);
        },
      });

      return new Response(stream, {
        headers: {
          'Content-Type': 'text/event-stream',
          'Cache-Control': 'no-cache',
          'Connection': 'keep-alive',
        },
      });
    }

    // For text and PDF content, directly generate
    const stream = new ReadableStream({
      async start(controller) {
        await generateQuestions(controller, provider, processedContent, questionTypes, numberOfQuestions, difficulty, apiKey, model);
      },
    });

    return new Response(stream, {
      headers: {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        'Connection': 'keep-alive',
      },
    });
  } catch (error) {
    console.error('Error in generate API:', error);
    return new Response(JSON.stringify({ error: 'Internal server error' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
}

async function generateQuestions(
  controller: ReadableStreamDefaultController,
  provider: LLMProvider,
  content: string,
  questionTypes: QuestionType[],
  numberOfQuestions: number,
  difficulty: string | undefined,
  apiKey: string,
  model?: string
) {
  const encoder = new TextEncoder();
  const allQuestions: any[] = [];

  try {
    controller.enqueue(
      encoder.encode(`data: ${JSON.stringify({ step: 'Analyzing content...', progress: 10 })}\n\n`)
    );

    const generator = getGeneratorForProvider(provider);

    // Generate questions one by one
    for (let i = 0; i < numberOfQuestions; i++) {
      const questionNum = i + 1;
      const progressStart = 20 + (i * 70 / numberOfQuestions);
      const progressEnd = 20 + ((i + 1) * 70 / numberOfQuestions);

      // Select question type (rotate through selected types)
      const questionType = questionTypes[i % questionTypes.length];

      controller.enqueue(
        encoder.encode(
          `data: ${JSON.stringify({
            step: `Generating question ${questionNum}/${numberOfQuestions}...`,
            progress: progressStart,
            currentQuestion: questionNum,
            totalQuestions: numberOfQuestions,
            questionType: questionType
          })}\n\n`
        )
      );

      // Create prompt for single question
      const prompt = createSingleQuestionPrompt(content, questionType, difficulty, questionNum);

      let questionContent = '';
      let streamCount = 0;

      // Stream the question generation
      for await (const chunk of generator(prompt, apiKey, model)) {
        if (!chunk.done) {
          questionContent = chunk.content;
          streamCount++;

          // Send periodic updates during generation (every 3 chunks to avoid spam)
          if (streamCount % 3 === 0) {
            const midProgress = progressStart + ((progressEnd - progressStart) * 0.5);
            controller.enqueue(
              encoder.encode(
                `data: ${JSON.stringify({
                  step: `Generating question ${questionNum}/${numberOfQuestions}...`,
                  progress: Math.floor(midProgress),
                  currentQuestion: questionNum,
                  totalQuestions: numberOfQuestions,
                  questionType: questionType,
                  streaming: true
                })}\n\n`
              )
            );
          }
        } else {
          questionContent = chunk.content;
        }
      }

      // Parse the generated question
      try {
        // Clean the response
        let cleanedContent = questionContent.trim();
        if (cleanedContent.startsWith('```json')) {
          cleanedContent = cleanedContent.slice(7);
        } else if (cleanedContent.startsWith('```')) {
          cleanedContent = cleanedContent.slice(3);
        }
        if (cleanedContent.endsWith('```')) {
          cleanedContent = cleanedContent.slice(0, -3);
        }
        cleanedContent = cleanedContent.trim();

        // Find JSON object in the content
        const jsonMatch = cleanedContent.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
          cleanedContent = jsonMatch[0];
        }

        const question = JSON.parse(cleanedContent);
        allQuestions.push(question);

        // Send the completed question immediately
        controller.enqueue(
          encoder.encode(
            `data: ${JSON.stringify({
              step: `Question ${questionNum}/${numberOfQuestions} completed!`,
              progress: Math.floor(progressEnd),
              currentQuestion: questionNum,
              totalQuestions: numberOfQuestions,
              newQuestion: question,
              questions: allQuestions
            })}\n\n`
          )
        );

      } catch (parseError) {
        console.error(`Failed to parse question ${questionNum}:`, parseError);
        controller.enqueue(
          encoder.encode(
            `data: ${JSON.stringify({
              step: `Error generating question ${questionNum}, retrying...`,
              progress: Math.floor(progressEnd),
              warning: `Failed to parse question ${questionNum}`
            })}\n\n`
          )
        );
      }
    }

    // Final completion
    controller.enqueue(
      encoder.encode(
        `data: ${JSON.stringify({
          step: 'All questions generated!',
          progress: 100,
          questions: allQuestions,
          complete: true
        })}\n\n`
      )
    );

    controller.close();
  } catch (error) {
    console.error('Error generating questions:', error);
    controller.enqueue(
      encoder.encode(
        `data: ${JSON.stringify({
          error: error instanceof Error ? error.message : 'Failed to generate questions'
        })}\n\n`
      )
    );
    controller.close();
  }
}
