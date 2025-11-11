# Skeleton Loader and Auto-Scroll Feature

## Overview

Added two UX enhancements to make the question-by-question generation even more polished:
1. **Skeleton Loader** - Shows a placeholder animation for the question being generated
2. **Auto-Scroll** - Automatically scrolls to show the latest question

## 1. Skeleton Loader

### What It Does
When questions are being generated, a skeleton placeholder appears below the completed questions to indicate that more content is coming.

### Visual Appearance
```
┌─────────────────────────────────┐
│ Question 1                      │ ← Completed question
│ What is photosynthesis?         │
│ [A] [B] [C] [D]                │
└─────────────────────────────────┘

┌─────────────────────────────────┐
│ ░░░░░░░░                        │ ← Skeleton (pulsing animation)
│ ░░░░░░░░░░░░░░░░░░░             │
│ ░░░░░░░░░░░░                    │
│ ░░░░░░░░░░░░░░░░░░░░░░░        │
└─────────────────────────────────┘
```

### Implementation

#### Skeleton Component
[src/components/ui/skeleton.tsx](src/components/ui/skeleton.tsx)
```typescript
function Skeleton({ className, ...props }) {
  return (
    <div
      className="animate-pulse rounded-md bg-muted"
      {...props}
    />
  )
}
```

#### Question Skeleton
[src/components/worksheet/QuestionSkeleton.tsx](src/components/worksheet/QuestionSkeleton.tsx)
```typescript
export function QuestionSkeleton() {
  return (
    <Card className="border-dashed"> {/* Dashed border indicates loading */}
      <CardHeader>
        <Skeleton className="h-6 w-32" /> {/* Question number */}
      </CardHeader>
      <CardContent>
        <Skeleton className="h-5 w-full" />   {/* Question text line 1 */}
        <Skeleton className="h-5 w-3/4" />    {/* Question text line 2 */}

        {/* Multiple choice options */}
        <Skeleton className="h-12 w-full" />
        <Skeleton className="h-12 w-full" />
        <Skeleton className="h-12 w-full" />
        <Skeleton className="h-12 w-full" />
      </CardContent>
    </Card>
  );
}
```

#### Usage in Main Page
[src/app/page.tsx:438-440](src/app/page.tsx)
```typescript
{/* Show skeleton only when generating AND haven't reached target count */}
{isGenerating && questions.length < numberOfQuestions && (
  <QuestionSkeleton />
)}
```

### When It Appears
- **Condition 1**: `isGenerating === true` (generation is in progress)
- **Condition 2**: `questions.length < numberOfQuestions` (more questions to come)

### Why It's Useful
- **Visual Feedback**: Users know more content is coming
- **Reduces Uncertainty**: Clear indication that the system is working
- **Professional Polish**: Common pattern in modern UIs (Instagram, LinkedIn, etc.)

---

## 2. Auto-Scroll to Bottom

### What It Does
Automatically scrolls the question list to show the most recently generated question, creating a chat-like experience.

### How It Works

#### Step 1: Create a Ref
[src/app/page.tsx:34](src/app/page.tsx)
```typescript
// Ref points to an invisible div at the bottom of the list
const questionsEndRef = useRef<HTMLDivElement>(null);
```

#### Step 2: Place the Ref at Bottom
[src/app/page.tsx:443](src/app/page.tsx)
```typescript
<div className="max-h-[calc(100vh-300px)] overflow-y-auto scroll-smooth">
  {questions.map((question, index) => (
    <QuestionPreview key={index} question={question} index={index} />
  ))}

  {isGenerating && questions.length < numberOfQuestions && (
    <QuestionSkeleton />
  )}

  {/* Invisible div that serves as scroll target */}
  <div ref={questionsEndRef} />
</div>
```

#### Step 3: Auto-Scroll on New Questions
[src/app/page.tsx:42-46](src/app/page.tsx)
```typescript
// Runs whenever questions.length changes
useEffect(() => {
  if (questions.length > 0) {
    questionsEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }
}, [questions.length]);
```

### Scroll Behavior
- **Trigger**: Whenever a new question is added to the array
- **Animation**: Smooth scroll (not instant jump)
- **Target**: The bottom of the question list

### CSS Enhancement
Added `scroll-smooth` class to the container:
```typescript
<div className="max-h-[calc(100vh-300px)] overflow-y-auto scroll-smooth">
```

This enables smooth scrolling behavior across all browsers.

---

## Complete User Flow

### Before These Changes
1. User clicks "Generate"
2. Progress bar appears
3. Questions appear... somewhere (might be off-screen)
4. User manually scrolls to see new questions
5. No indication of what's coming next

### After These Changes
1. User clicks "Generate"
2. Progress bar appears
3. **First question appears** → auto-scroll to show it
4. **Skeleton loader appears** → "More coming!"
5. **Second question appears** → auto-scroll to show it
6. **Skeleton loader appears** → "More coming!"
7. Continue until all questions generated
8. Perfect chat-like experience! 🎉

---

## Visual Timeline

```
Time    Questions Panel
─────   ───────────────────────────────────────
t=0s    [Empty - "No questions yet"]

t=2s    [Progress bar: "Generating question 1/3..."]

t=5s    ┌─ Question 1 ─┐  ← Just appeared
        │ What is ...   │
        └───────────────┘
        ┌─ ░░░░░░░░░░ ─┐  ← Skeleton loader
        │ ░░░░░░░░░    │
        └───────────────┘
        ↑ Auto-scrolled here

t=8s    ┌─ Question 1 ─┐
        │ What is ...   │
        └───────────────┘
        ┌─ Question 2 ─┐  ← Just appeared
        │ How does ...  │
        └───────────────┘
        ┌─ ░░░░░░░░░░ ─┐  ← Skeleton loader
        │ ░░░░░░░░░    │
        └───────────────┘
        ↑ Auto-scrolled here

t=11s   ┌─ Question 1 ─┐
        │ What is ...   │
        └───────────────┘
        ┌─ Question 2 ─┐
        │ How does ...  │
        └───────────────┘
        ┌─ Question 3 ─┐  ← Just appeared
        │ Explain ...   │
        └───────────────┘
        [No skeleton - done!]
        ↑ Auto-scrolled here
```

---

## Technical Details

### Skeleton Animation
Uses Tailwind's built-in `animate-pulse`:
```css
@keyframes pulse {
  0%, 100% {
    opacity: 1;
  }
  50% {
    opacity: 0.5;
  }
}
```

The skeleton pulses between full and half opacity, creating a "breathing" effect.

### Scroll Performance
- Uses `behavior: 'smooth'` for animated scrolling
- `scrollIntoView()` is native browser API (very performant)
- Only triggers when `questions.length` changes (not on every render)

### Conditional Rendering Logic
```typescript
// Show skeleton ONLY when:
{isGenerating &&                     // Currently generating
 questions.length < numberOfQuestions // Haven't reached target yet
 && <QuestionSkeleton />}
```

This prevents showing a skeleton after all questions are generated.

---

## Code Files Changed

1. **Created**: [src/components/ui/skeleton.tsx](src/components/ui/skeleton.tsx)
   - Base skeleton component from shadcn/ui

2. **Created**: [src/components/worksheet/QuestionSkeleton.tsx](src/components/worksheet/QuestionSkeleton.tsx)
   - Question-specific skeleton with proper layout

3. **Updated**: [src/app/page.tsx](src/app/page.tsx)
   - Added `useRef` for scroll target (line 34)
   - Added auto-scroll `useEffect` (lines 42-46)
   - Added skeleton in questions list (lines 438-440)
   - Added scroll ref div (line 443)
   - Added `scroll-smooth` class (line 432)

---

## User Experience Improvements

### Before
- ❌ No indication of what's coming next
- ❌ Must manually scroll to see new questions
- ❌ Unclear if more questions are being generated
- ❌ Static, less engaging

### After
- ✅ Skeleton shows "more coming"
- ✅ Automatic scroll to latest question
- ✅ Clear visual feedback during generation
- ✅ Chat-like, dynamic experience
- ✅ Professional, polished feel

---

## Testing Checklist

To verify these features work:

1. **Skeleton Loader**:
   - [ ] Click "Generate Worksheet"
   - [ ] After first question appears, you should see a pulsing skeleton below it
   - [ ] Skeleton should disappear after the next question loads
   - [ ] No skeleton should appear after the last question

2. **Auto-Scroll**:
   - [ ] Generate more questions than fit on screen (e.g., 10 questions)
   - [ ] Each new question should auto-scroll into view
   - [ ] Scrolling should be smooth, not jumpy
   - [ ] Final position should show the newest question + skeleton (if more coming)

3. **Combined Experience**:
   - [ ] Questions appear one by one
   - [ ] Each question auto-scrolls into view
   - [ ] Skeleton appears below while generating
   - [ ] Skeleton disappears when that question loads
   - [ ] Feels like a chat conversation

---

## Browser Compatibility

- **Auto-scroll**: Works in all modern browsers (Chrome, Firefox, Safari, Edge)
- **Skeleton animation**: Uses CSS `@keyframes` (universally supported)
- **Smooth scroll**: Fallback to instant scroll in older browsers

---

## Performance Considerations

- **Minimal re-renders**: Auto-scroll only triggers when questions.length changes
- **Lightweight skeleton**: Just a few empty divs with CSS animation
- **Efficient scrolling**: Native browser API, hardware-accelerated

---

## Future Enhancements

Possible improvements:
- Fade-in animation when questions appear
- Different skeleton shapes for different question types
- Progress indicator within the skeleton
- Scroll to specific question on click
- "Jump to bottom" button when manually scrolled up

---

## Summary

These two features work together to create a **seamless, chat-like generation experience**:

1. **Skeleton Loader** = "More questions coming, please wait"
2. **Auto-Scroll** = "Here's the latest question, right in front of you"

Combined, they make the question generation feel **alive and responsive**, just like watching a conversation unfold in a chat app!
