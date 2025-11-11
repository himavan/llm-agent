import React from 'react';
import { Question } from '@/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

interface QuestionPreviewProps {
  question: Question;
  index: number;
}

export function QuestionPreview({ question, index }: QuestionPreviewProps) {
  return (
    <Card className="mb-4">
      <CardHeader>
        <CardTitle className="text-lg">Question {index + 1}</CardTitle>
      </CardHeader>
      <CardContent>
        {question.type === 'fill-in-blank' && (
          <FillInBlankPreview question={question} />
        )}
        {question.type === 'multiple-choice' && (
          <MultipleChoicePreview question={question} />
        )}
        {question.type === 'labeling' && (
          <LabelingPreview question={question} />
        )}
        {question.type === 'match-following' && (
          <MatchFollowingPreview question={question} />
        )}
      </CardContent>
    </Card>
  );
}

function FillInBlankPreview({ question }: { question: Extract<Question, { type: 'fill-in-blank' }> }) {
  return (
    <div className="space-y-4">
      <p className="text-base">{question.question}</p>
      <div className="bg-muted p-4 rounded-md">
        <p className="text-sm font-semibold mb-2">Answer:</p>
        <div className="flex flex-wrap gap-2">
          {question.answer.map((answer, idx) => (
            <span
              key={idx}
              className="bg-primary text-primary-foreground px-3 py-1 rounded-md text-sm"
            >
              {answer}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

function MultipleChoicePreview({ question }: { question: Extract<Question, { type: 'multiple-choice' }> }) {
  return (
    <div className="space-y-4">
      <p className="text-base font-medium">{question.question}</p>
      <div className="space-y-2">
        {question.options.map((option, idx) => (
          <div
            key={idx}
            className={`p-3 rounded-md border-2 ${
              idx === question.correctAnswer
                ? 'border-green-500 bg-green-50 dark:bg-green-950'
                : 'border-gray-200 dark:border-gray-700'
            }`}
          >
            <div className="flex items-center gap-2">
              <span className="font-semibold">{String.fromCharCode(65 + idx)}.</span>
              <span>{option}</span>
              {idx === question.correctAnswer && (
                <span className="ml-auto text-green-600 dark:text-green-400 text-sm font-semibold">
                  ✓ Correct
                </span>
              )}
            </div>
          </div>
        ))}
      </div>
      {question.explanation && (
        <div className="bg-blue-50 dark:bg-blue-950 p-3 rounded-md border-l-4 border-blue-500">
          <p className="text-sm">
            <span className="font-semibold">Explanation: </span>
            {question.explanation}
          </p>
        </div>
      )}
    </div>
  );
}

function LabelingPreview({ question }: { question: Extract<Question, { type: 'labeling' }> }) {
  return (
    <div className="space-y-4">
      <div>
        <h3 className="text-lg font-semibold">{question.title}</h3>
        <p className="text-sm text-muted-foreground">{question.description}</p>
      </div>
      <div className="grid grid-cols-2 gap-3">
        {question.items.map((item) => (
          <div
            key={item.id}
            className="p-3 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-md"
          >
            <span className="text-sm font-medium">{item.label}</span>
          </div>
        ))}
      </div>
      <p className="text-xs text-muted-foreground italic">
        Students should label the diagram/image with the items above
      </p>
    </div>
  );
}

function MatchFollowingPreview({ question }: { question: Extract<Question, { type: 'match-following' }> }) {
  return (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold">{question.title}</h3>
      <div className="grid grid-cols-2 gap-6">
        <div className="space-y-2">
          <p className="font-semibold text-sm text-muted-foreground">Column A</p>
          {question.pairs.map((pair, idx) => (
            <div key={idx} className="p-3 bg-muted rounded-md">
              <span className="font-medium">{idx + 1}. </span>
              {pair.left}
            </div>
          ))}
        </div>
        <div className="space-y-2">
          <p className="font-semibold text-sm text-muted-foreground">Column B</p>
          {question.pairs.map((pair, idx) => (
            <div key={idx} className="p-3 bg-muted rounded-md">
              <span className="font-medium">{String.fromCharCode(65 + idx)}. </span>
              {pair.right}
            </div>
          ))}
        </div>
      </div>
      <div className="bg-green-50 dark:bg-green-950 p-3 rounded-md">
        <p className="text-sm font-semibold mb-2">Correct Matches:</p>
        <div className="space-y-1">
          {question.pairs.map((pair, idx) => (
            <p key={idx} className="text-sm">
              {idx + 1} → {String.fromCharCode(65 + idx)}
            </p>
          ))}
        </div>
      </div>
    </div>
  );
}
