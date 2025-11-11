# Question-by-Question Generation with Real-time Feedback

## Overview

The application now generates questions **one at a time** with detailed real-time feedback, similar to a chat agent. You can watch each question being created and see it appear immediately in the preview.

## How It Works

### Previous Behavior
- Generated all questions in one batch
- Waited until the end to see results
- Limited visibility into the generation process

### New Behavior
- Generates questions **sequentially** (one by one)
- Shows progress for each individual question
- Displays each question immediately after it's generated
- Provides detailed feedback at every step

## Real-time Feedback Stages

### 1. Initial Analysis (10%)
```
Status: "Analyzing content..."
```
- The AI reads and understands your content

### 2. Question Generation Loop (20-90%)

For each question, you'll see:

**Starting Generation:**
```
Status: "Generating question 1/5..."
Progress: 20%
Type: multiple-choice
```

**During Generation:**
```
Status: "Generating question 1/5..."
Progress: 27% (updates in real-time)
Type: multiple-choice
Streaming: true
```

**Question Completed:**
```
Status: "Question 1/5 completed!"
Progress: 34%
New Question: { ...question data... }
```

The question **immediately appears** in the preview panel!

**Next Question:**
```
Status: "Generating question 2/5..."
Progress: 34%
Type: fill-in-blank
```

And the cycle repeats...

### 3. Completion (100%)
```
Status: "All questions generated!"
Progress: 100%
Complete: true
```

## Visual Experience

### Progress Bar
The progress bar shows:
- **0-10%**: Analyzing content
- **20-90%**: Generating questions (divided equally among questions)
  - Question 1: 20-34%
  - Question 2: 34-48%
  - Question 3: 48-62%
  - Question 4: 62-76%
  - Question 5: 76-90%
- **100%**: Complete!

### Status Messages
You'll see messages like:
- "Analyzing content..."
- "Generating question 1/5..." (multiple-choice)
- "Generating question 2/5..." (fill-in-blank)
- "Question 1/5 completed!"
- "Question 2/5 completed!"
- "All questions generated!"

### Question Preview
Questions appear **one by one** as they're generated:
1. First question appears → preview updates
2. Second question appears → preview updates
3. Continue until all questions are generated

This creates a **chat-like experience** where you see the AI "thinking" and producing questions in real-time!

## Technical Implementation

### Backend Changes

#### Single Question Generation
Instead of generating all questions at once, the system now:

1. **Loops through question count** (`for i = 0 to numberOfQuestions`)
2. **Generates one question** using `createSingleQuestionPrompt()`
3. **Streams the response** with periodic updates
4. **Parses and validates** the question
5. **Sends it immediately** to the frontend
6. **Moves to next question**

#### Streaming Events

Each event sent to the frontend includes:
```typescript
{
  step: string;              // What's happening
  progress: number;          // 0-100
  currentQuestion?: number;  // e.g., 1, 2, 3...
  totalQuestions?: number;   // e.g., 5
  questionType?: string;     // e.g., "multiple-choice"
  streaming?: boolean;       // true during generation
  newQuestion?: Question;    // The newly generated question
  questions: Question[];     // All questions so far
  complete?: boolean;        // true when all done
}
```

### Frontend Changes

#### Question Updates
The frontend now:
- Updates the question list **incrementally** as each question arrives
- Shows the progress bar moving for each question
- Displays status messages that change with each step
- Marks generation as complete only when `complete: true` is received

## Example Flow

Let's say you request **3 multiple-choice questions**:

```
1. "Analyzing content..." (10%)
   [No questions yet]

2. "Generating question 1/3..." (20%)
   [No questions yet]

3. "Generating question 1/3..." (30%)
   [Streaming...still generating]

4. "Question 1/3 completed!" (40%)
   [Question 1 appears in preview! 🎉]

5. "Generating question 2/3..." (40%)
   [Still showing Question 1]

6. "Generating question 2/3..." (50%)
   [Streaming...still generating]

7. "Question 2/3 completed!" (60%)
   [Question 2 appears! Now showing Questions 1 & 2 🎉]

8. "Generating question 3/3..." (60%)
   [Still showing Questions 1 & 2]

9. "Generating question 3/3..." (75%)
   [Streaming...still generating]

10. "Question 3/3 completed!" (80%)
    [Question 3 appears! Now showing all 3 questions 🎉]

11. "All questions generated!" (100%)
    [Complete! All 3 questions visible]
```

## Benefits

### User Experience
- **Transparency**: See exactly what's happening at each step
- **Engagement**: Watch questions being created in real-time
- **Early Preview**: Review questions as they're generated
- **Confidence**: Know the system is working, not frozen

### Performance
- **Perceived Speed**: Feels faster because you see results immediately
- **Cancellable**: Could add ability to stop after N questions (future feature)
- **Progressive**: Start reviewing questions while others generate

### Debugging
- **Error Isolation**: If one question fails, you still get the others
- **Progress Tracking**: Know exactly where generation stopped if there's an error
- **Type Visibility**: See which question types are being generated

## Question Type Rotation

Questions are generated using a **round-robin approach**:

If you select types: `['multiple-choice', 'fill-in-blank']` and request 5 questions:
1. Question 1: multiple-choice
2. Question 2: fill-in-blank
3. Question 3: multiple-choice
4. Question 4: fill-in-blank
5. Question 5: multiple-choice

This ensures an even distribution of question types!

## Error Handling

If a question fails to generate:
```
Status: "Error generating question 2, retrying..."
Warning: "Failed to parse question 2"
```

The system continues with the next question, so you don't lose all progress.

## Customization

Want to adjust the behavior? Check these files:

1. **[src/app/api/generate/route.ts](src/app/api/generate/route.ts)**
   - Line 243-345: Main generation loop
   - Line 264: Single question prompt creation
   - Line 276: Streaming update frequency (currently every 3 chunks)

2. **[src/app/page.tsx](src/app/page.tsx)**
   - Line 108-145: Event processing
   - Line 135: Question update logic

## Future Enhancements

Potential improvements:
- Show the actual LLM's "thinking" text (not just progress)
- Add ability to cancel generation mid-stream
- Allow regeneration of individual questions
- Save questions as they're generated (don't wait for completion)
- Show token usage per question

## Try It Out!

1. Go to http://localhost:3000
2. Configure your settings
3. Click "Generate Worksheet"
4. **Watch the magic happen!** ✨

You'll see:
- Progress bar moving smoothly
- Status messages updating
- Questions appearing one by one
- A true chat-like generation experience!
