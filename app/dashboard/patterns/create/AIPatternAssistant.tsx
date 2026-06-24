'use client';

import { useState, useRef, useEffect } from 'react';
import { X, Send, Loader2, Sparkles } from 'lucide-react';
import { api } from '@/lib/api';
import { toast } from 'sonner';
import PatternPreviewModal from './PatternPreviewModal';

interface Message {
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

interface PatternPreview {
  name: string;
  subject: string;
  totalMarks: number;
  duration: number;
  sections: Array<{
    name: string;
    questionType: string;
    numberOfQuestions: number;
    questionsToAttempt?: number;
    marksPerQuestion: number;
    notes?: string;
  }>;
}

interface AIPatternAssistantProps {
  onPatternCreated: (pattern: unknown) => void;
}

export default function AIPatternAssistant({ onPatternCreated }: AIPatternAssistantProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'assistant',
      content:
        'Hi! Describe your board, class, and subject to create an exam pattern.\n\nExample:\n"Punjab Board Class 9 Physics — PECTA Smart Syllabus 60 marks"\n\nYou will preview the pattern before it is saved.',
      timestamp: new Date(),
    },
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [previewPattern, setPreviewPattern] = useState<PatternPreview | null>(null);
  const [previewSource, setPreviewSource] = useState('');
  const [showPreviewModal, setShowPreviewModal] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const formatDuration = (minutes: number) => {
    if (minutes >= 60) {
      const h = Math.floor(minutes / 60);
      const m = minutes % 60;
      return m > 0 ? `${h}h ${m}min` : `${h} hour${h > 1 ? 's' : ''}`;
    }
    return `${minutes} minutes`;
  };

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const prompt = input.trim();
    setMessages((prev) => [
      ...prev,
      { role: 'user', content: prompt, timestamp: new Date() },
    ]);
    setInput('');
    setIsLoading(true);

    try {
      const response = await api.previewPatternWithAI(prompt);

      if (response.success && response.pattern) {
        const p = response.pattern as PatternPreview;
        setPreviewPattern(p);
        setPreviewSource((response as { source?: string }).source || 'ai');
        setShowPreviewModal(true);

        const sectionSummary = p.sections
          .map((s) => {
            const attempt = s.questionsToAttempt ?? s.numberOfQuestions;
            return `• ${s.name}: ${attempt}×${s.marksPerQuestion} = ${attempt * s.marksPerQuestion} marks`;
          })
          .join('\n');

        setMessages((prev) => [
          ...prev,
          {
            role: 'assistant',
            content: `Built "${p.name}" (${p.totalMarks} marks, ${formatDuration(p.duration)}).\n\n${sectionSummary}\n\nReview the preview — save if correct, or send a follow-up to adjust.`,
            timestamp: new Date(),
          },
        ]);
      } else {
        throw new Error('No pattern returned');
      }
    } catch (error: unknown) {
      const msg = error instanceof Error ? error.message : 'Unknown error';
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: `Sorry, I couldn't build the pattern. ${msg}`,
          timestamp: new Date(),
        },
      ]);
      toast.error('Failed to generate pattern preview');
    } finally {
      setIsLoading(false);
    }
  };

  const handleConfirmSave = async () => {
    if (!previewPattern || isSaving) return;
    setIsSaving(true);
    try {
      const saved = await api.createPattern({
        name: previewPattern.name,
        subject: previewPattern.subject,
        totalMarks: previewPattern.totalMarks,
        duration: previewPattern.duration,
        sections: previewPattern.sections,
      });

      onPatternCreated(saved);
      toast.success('Pattern saved!');
      setShowPreviewModal(false);
      setPreviewPattern(null);
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: `✅ "${previewPattern.name}" saved (source: ${previewSource}).`,
          timestamp: new Date(),
        },
      ]);
    } catch (error: unknown) {
      const msg = error instanceof Error ? error.message : 'Failed to save pattern';
      toast.error(msg);
    } finally {
      setIsSaving(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <>
      {!isOpen && (
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          className="fixed bottom-6 right-6 bg-gradient-to-r from-blue-600 to-purple-600 text-white p-4 rounded-full shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-110 z-50 flex items-center gap-2"
        >
          <Sparkles className="w-6 h-6" />
          <span className="font-medium">AI Pattern Assistant</span>
        </button>
      )}

      {isOpen && (
        <div className="fixed bottom-6 right-6 w-96 h-[600px] bg-white rounded-2xl shadow-2xl flex flex-col z-50 border border-gray-200">
          <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white p-4 rounded-t-2xl flex items-center justify-between">
            <p className="flex items-center gap-2 font-semibold">
              <Sparkles className="w-5 h-5" />
              AI Pattern Assistant
            </p>
            <button type="button" onClick={() => setIsOpen(false)} className="hover:bg-white/20 p-1 rounded-lg">
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {messages.map((message, index) => (
              <div
                key={index}
                className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm whitespace-pre-wrap ${
                    message.role === 'user' ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-900'
                  }`}
                >
                  {message.content}
                </div>
              </div>
            ))}
            {isLoading && (
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <Loader2 className="w-4 h-4 animate-spin text-blue-600" />
                Building pattern preview...
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {previewPattern && (
            <div className="px-4 py-2 border-t bg-blue-50 flex gap-2">
              <button
                type="button"
                onClick={() => setShowPreviewModal(true)}
                className="flex-1 text-sm py-2 border border-blue-300 text-blue-700 rounded-lg bg-white hover:bg-blue-50"
              >
                View Preview
              </button>
              <button
                type="button"
                onClick={handleConfirmSave}
                disabled={isSaving}
                className="flex-1 text-sm py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
              >
                {isSaving ? 'Saving...' : 'Save Pattern'}
              </button>
            </div>
          )}

          <div className="p-4 border-t border-gray-200">
            <div className="flex gap-2">
              <textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Punjab Board Class 9 Physics PECTA 60 marks..."
                className="flex-1 px-4 py-3 bg-gray-50 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-600 resize-none"
                rows={2}
                disabled={isLoading}
              />
              <button
                type="button"
                onClick={handleSend}
                disabled={!input.trim() || isLoading}
                className="bg-blue-600 text-white p-3 rounded-xl hover:bg-blue-700 disabled:opacity-50"
              >
                {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5" />}
              </button>
            </div>
          </div>
        </div>
      )}

      {previewPattern && showPreviewModal && (
        <PatternPreviewModal
          isOpen={showPreviewModal}
          onClose={() => setShowPreviewModal(false)}
          patternName={previewPattern.name}
          subject={previewPattern.subject}
          totalMarks={previewPattern.totalMarks}
          duration={formatDuration(previewPattern.duration)}
          sections={previewPattern.sections}
          instructions={`Source: ${previewSource}. Close to edit your message, or save from the chat bar.`}
        />
      )}
    </>
  );
}
