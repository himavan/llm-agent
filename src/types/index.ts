export type LLMProvider = 'openai' | 'claude' | 'gemini' | 'perplexity';

export type QuestionType = 'fill-in-blank' | 'multiple-choice' | 'labeling' | 'match-following';

export interface FillInBlankQuestion {
  type: 'fill-in-blank';
  question: string;
  blanks: string[];
  answer: string[];
}

export interface MultipleChoiceQuestion {
  type: 'multiple-choice';
  question: string;
  options: string[];
  correctAnswer: number;
  explanation?: string;
}

export interface LabelingQuestion {
  type: 'labeling';
  title: string;
  description: string;
  items: {
    id: string;
    label: string;
    position?: { x: number; y: number };
  }[];
  imageUrl?: string;
}

export interface MatchFollowingQuestion {
  type: 'match-following';
  title: string;
  pairs: {
    left: string;
    right: string;
  }[];
}

export type Question =
  | FillInBlankQuestion
  | MultipleChoiceQuestion
  | LabelingQuestion
  | MatchFollowingQuestion;

export interface GenerationProgress {
  step: string;
  progress: number;
  message: string;
}

export interface ContentInput {
  type: 'text' | 'url' | 'pdf';
  content: string;
  file?: File;
}

export interface WorksheetConfig {
  provider: LLMProvider;
  model?: string;
  questionTypes: QuestionType[];
  numberOfQuestions: number;
  difficulty?: 'easy' | 'medium' | 'hard';
  content: ContentInput;
}
