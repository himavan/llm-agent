'use client';

import { useState, useEffect, useRef } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import { QuestionPreview } from '@/components/worksheet/QuestionPreview';
import { QuestionSkeleton } from '@/components/worksheet/QuestionSkeleton';
import { LLMProvider, QuestionType, Question } from '@/types';
import { MODEL_CONFIG } from '@/lib/model-config';
import { FileText, Link as LinkIcon, Upload, Sparkles, Download } from 'lucide-react';

export default function Home() {
  const [provider, setProvider] = useState<LLMProvider>('openai');
  const [model, setModel] = useState(MODEL_CONFIG.openai.default);
  const [apiKey, setApiKey] = useState('');
  const [contentType, setContentType] = useState<'text' | 'url' | 'pdf'>('text');
  const [content, setContent] = useState('');
  const [selectedTypes, setSelectedTypes] = useState<QuestionType[]>(['multiple-choice']);
  const [numberOfQuestions, setNumberOfQuestions] = useState(5);
  const [difficulty, setDifficulty] = useState<'easy' | 'medium' | 'hard'>('medium');
  const [isGenerating, setIsGenerating] = useState(false);
  const [progress, setProgress] = useState(0);
  const [currentStep, setCurrentStep] = useState('');
  const [questions, setQuestions] = useState<Question[]>([]);
  const [error, setError] = useState('');

  // Ref for scrolling to bottom
  const questionsEndRef = useRef<HTMLDivElement>(null);

  // Update model when provider changes
  useEffect(() => {
    setModel(MODEL_CONFIG[provider].default);
  }, [provider]);

  // Auto-scroll to bottom when new questions are added
  useEffect(() => {
    if (questions.length > 0) {
      questionsEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [questions.length]);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.type === 'application/pdf') {
      // For PDF, we'll send the file to the server
      const reader = new FileReader();
      reader.onload = async (event) => {
        const text = event.target?.result as string;
        setContent(text);
      };
      reader.readAsText(file);
    }
  };

  const toggleQuestionType = (type: QuestionType) => {
    setSelectedTypes((prev) =>
      prev.includes(type) ? prev.filter((t) => t !== type) : [...prev, type]
    );
  };

  const handleGenerate = async () => {
    if (!apiKey) {
      setError('Please enter your API key');
      return;
    }

    if (!content) {
      setError('Please enter some content');
      return;
    }

    if (selectedTypes.length === 0) {
      setError('Please select at least one question type');
      return;
    }

    setIsGenerating(true);
    setError('');
    setQuestions([]);
    setProgress(0);
    setCurrentStep('Starting...');

    try {
      const response = await fetch('/api/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          provider,
          model,
          content,
          contentType,
          questionTypes: selectedTypes,
          numberOfQuestions,
          difficulty,
          apiKey,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to generate questions');
      }

      const reader = response.body?.getReader();
      if (!reader) throw new Error('No reader available');

      const decoder = new TextDecoder();
      let buffer = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() || '';

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            const data = JSON.parse(line.slice(6));

            if (data.error) {
              setError(data.error);
              setIsGenerating(false);
              return;
            }

            if (data.step) {
              setCurrentStep(data.step);
            }

            if (data.progress !== undefined) {
              setProgress(data.progress);
            }

            // Update questions as they come in (question-by-question)
            if (data.questions) {
              setQuestions(data.questions);
            }

            // Mark as complete when all questions are done
            if (data.complete) {
              setIsGenerating(false);
            }
          }
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
      setIsGenerating(false);
    }
  };

  const handleExport = () => {
    const worksheet = {
      questions,
      metadata: {
        generated: new Date().toISOString(),
        provider,
        difficulty,
      },
    };

    const blob = new Blob([JSON.stringify(worksheet, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `worksheet-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800 p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="text-center space-y-2">
          <h1 className="text-4xl font-bold text-gray-900 dark:text-white flex items-center justify-center gap-2">
            <Sparkles className="w-8 h-8 text-indigo-600" />
            AI Worksheet Generator
          </h1>
          <p className="text-gray-600 dark:text-gray-300">
            Generate educational worksheets with AI-powered question generation
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Configuration Panel */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>AI Provider</CardTitle>
                <CardDescription>Select your preferred LLM provider</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="provider">Provider</Label>
                  <Select value={provider} onValueChange={(value) => setProvider(value as LLMProvider)}>
                    <SelectTrigger id="provider">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="openai">OpenAI (GPT-4)</SelectItem>
                      <SelectItem value="claude">Anthropic Claude</SelectItem>
                      <SelectItem value="gemini">Google Gemini</SelectItem>
                      <SelectItem value="perplexity">Perplexity</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="model">Model</Label>
                  <Select value={model} onValueChange={setModel}>
                    <SelectTrigger id="model">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {MODEL_CONFIG[provider].models.map((m) => (
                        <SelectItem key={m.value} value={m.value}>
                          {m.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="apiKey">API Key</Label>
                  <Input
                    id="apiKey"
                    type="password"
                    placeholder="Enter your API key"
                    value={apiKey}
                    onChange={(e) => setApiKey(e.target.value)}
                  />
                  <p className="text-xs text-muted-foreground">
                    Your API key is only used for this session and never stored
                  </p>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Content Input</CardTitle>
                <CardDescription>Provide the content for question generation</CardDescription>
              </CardHeader>
              <CardContent>
                <Tabs value={contentType} onValueChange={(value) => setContentType(value as typeof contentType)}>
                  <TabsList className="grid w-full grid-cols-3">
                    <TabsTrigger value="text" className="flex items-center gap-1">
                      <FileText className="w-4 h-4" />
                      Text
                    </TabsTrigger>
                    <TabsTrigger value="url" className="flex items-center gap-1">
                      <LinkIcon className="w-4 h-4" />
                      URL
                    </TabsTrigger>
                    <TabsTrigger value="pdf" className="flex items-center gap-1">
                      <Upload className="w-4 h-4" />
                      PDF
                    </TabsTrigger>
                  </TabsList>

                  <TabsContent value="text" className="space-y-2">
                    <Label htmlFor="text-content">Paste your content</Label>
                    <Textarea
                      id="text-content"
                      placeholder="Enter or paste the content you want to generate questions from..."
                      className="min-h-[200px]"
                      value={content}
                      onChange={(e) => setContent(e.target.value)}
                    />
                  </TabsContent>

                  <TabsContent value="url" className="space-y-2">
                    <Label htmlFor="url-content">Enter URL</Label>
                    <Input
                      id="url-content"
                      type="url"
                      placeholder="https://example.com/article"
                      value={content}
                      onChange={(e) => setContent(e.target.value)}
                    />
                    <p className="text-xs text-muted-foreground">
                      Content will be extracted from the webpage
                    </p>
                  </TabsContent>

                  <TabsContent value="pdf" className="space-y-2">
                    <Label htmlFor="pdf-upload">Upload PDF</Label>
                    <Input
                      id="pdf-upload"
                      type="file"
                      accept=".pdf"
                      onChange={handleFileUpload}
                    />
                    <p className="text-xs text-muted-foreground">
                      Text will be extracted from the PDF file
                    </p>
                  </TabsContent>
                </Tabs>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Question Settings</CardTitle>
                <CardDescription>Configure your worksheet questions</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>Question Types</Label>
                  <div className="grid grid-cols-2 gap-2">
                    {[
                      { value: 'fill-in-blank', label: 'Fill in the Blank' },
                      { value: 'multiple-choice', label: 'Multiple Choice' },
                      { value: 'labeling', label: 'Labeling' },
                      { value: 'match-following', label: 'Match Following' },
                    ].map((type) => (
                      <Button
                        key={type.value}
                        variant={selectedTypes.includes(type.value as QuestionType) ? 'default' : 'outline'}
                        size="sm"
                        onClick={() => toggleQuestionType(type.value as QuestionType)}
                      >
                        {type.label}
                      </Button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="num-questions">Number of Questions: {numberOfQuestions}</Label>
                  <Input
                    id="num-questions"
                    type="range"
                    min="1"
                    max="20"
                    value={numberOfQuestions}
                    onChange={(e) => setNumberOfQuestions(parseInt(e.target.value))}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="difficulty">Difficulty Level</Label>
                  <Select value={difficulty} onValueChange={(value) => setDifficulty(value as typeof difficulty)}>
                    <SelectTrigger id="difficulty">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="easy">Easy</SelectItem>
                      <SelectItem value="medium">Medium</SelectItem>
                      <SelectItem value="hard">Hard</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <Button
                  className="w-full"
                  size="lg"
                  onClick={handleGenerate}
                  disabled={isGenerating}
                >
                  {isGenerating ? 'Generating...' : 'Generate Worksheet'}
                </Button>

                {error && (
                  <div className="bg-red-50 dark:bg-red-950 text-red-600 dark:text-red-400 p-3 rounded-md text-sm">
                    {error}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Preview Panel */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Worksheet Preview</CardTitle>
                <CardDescription>
                  Live preview of generated questions
                </CardDescription>
              </CardHeader>
              <CardContent>
                {/* Progress bar - always show when generating */}
                {isGenerating && (
                  <div className="space-y-4 mb-6">
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">{currentStep}</span>
                        <span className="font-medium">{progress}%</span>
                      </div>
                      <Progress value={progress} />
                    </div>
                  </div>
                )}

                {/* Empty state - only show when not generating and no questions */}
                {!isGenerating && questions.length === 0 && (
                  <div className="text-center py-12 text-muted-foreground">
                    <Sparkles className="w-12 h-12 mx-auto mb-4 opacity-50" />
                    <p>No questions generated yet</p>
                    <p className="text-sm">Configure settings and click Generate</p>
                  </div>
                )}

                {/* Questions - show whenever we have them (even while generating!) */}
                {questions.length > 0 && (
                  <div className="space-y-4">
                    <div className="flex justify-between items-center">
                      <p className="text-sm text-muted-foreground">
                        {questions.length} question{questions.length !== 1 ? 's' : ''} generated
                        {isGenerating && ' (generating more...)'}
                      </p>
                      {!isGenerating && (
                        <Button onClick={handleExport} size="sm" variant="outline">
                          <Download className="w-4 h-4 mr-2" />
                          Export
                        </Button>
                      )}
                    </div>
                    <div className="max-h-[calc(100vh-300px)] overflow-y-auto space-y-4 scroll-smooth">
                      {questions.map((question, index) => (
                        <QuestionPreview key={index} question={question} index={index} />
                      ))}

                      {/* Skeleton loader for next question being generated */}
                      {isGenerating && questions.length < numberOfQuestions && (
                        <QuestionSkeleton />
                      )}

                      {/* Invisible div for auto-scroll */}
                      <div ref={questionsEndRef} />
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
