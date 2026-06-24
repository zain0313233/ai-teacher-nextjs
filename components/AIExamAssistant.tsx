'use client';

import { useState, useRef, useEffect, useMemo, useCallback } from 'react';
import { MessageCircle, X, Send, Loader2, Sparkles } from 'lucide-react';
import { api } from '@/lib/api';
import { toast } from 'sonner';

interface Message {
  role: 'user' | 'assistant';
  content: string;
  suggestions?: string[];
}

/** Optional hints from Generate Exam form — not required for chat. */
export interface ExamAssistantFormHints {
  subject?: string;
  class?: string;
  examType?: string;
  patternId?: string;
  section?: string;
  chapterStart?: number | string;
  chapterEnd?: number | string;
  topics?: string[];
}

interface ChipDraft {
  subject: string;
  class: string;
  examType: string;
  section: string;
  chapterStart: string;
  chapterEnd: string;
  board: string;
}

interface PrepareState {
  pendingMessage: string;
  missing: string[];
  resolved: Partial<ChipDraft> & { classSource?: string };
  options: {
    subjects: string[];
    classes: string[];
    examTypes: string[];
    sections: string[];
    chapters: Array<{ number: number; name: string }>;
  };
  prompt: string;
}

interface AIExamAssistantProps {
  formHints?: ExamAssistantFormHints;
  onExamGenerated?: (examData: unknown) => void;
}

const EXAM_MSG_RE =
  /generate|banao|create|make.*exam|exam.*ch|test paper|paper bana|tyar.*exam/i;

/** Only pass form fields the teacher actually filled — avoids stale chapter defaults. */
function compactFormHints(h?: ExamAssistantFormHints): ExamAssistantFormHints | undefined {
  if (!h) return undefined;
  const out: ExamAssistantFormHints = {};
  if (h.subject?.trim()) out.subject = h.subject.trim();
  if (h.class?.trim()) out.class = h.class.trim();
  if (h.examType?.trim()) out.examType = h.examType.trim();
  if (h.section?.trim()) out.section = h.section.trim();
  if (h.patternId) out.patternId = h.patternId;
  if (h.chapterStart != null && h.chapterStart !== '') out.chapterStart = h.chapterStart;
  if (h.chapterEnd != null && h.chapterEnd !== '') out.chapterEnd = h.chapterEnd;
  if (h.topics?.length) out.topics = h.topics;
  return Object.keys(out).length > 0 ? out : undefined;
}

function isExamGenerationMessage(text: string): boolean {
  return EXAM_MSG_RE.test(text);
}

function buildWelcomeSuggestions(): string[] {
  return [
    'Generate 9th class phy mid-term exam ch 1 to 3',
    'Explain kinematics from chapter 2',
    'Show past paper questions for physics',
    'What topics appear most in past papers?',
  ];
}

const EMPTY_CHIP: ChipDraft = {
  subject: '',
  class: '',
  examType: 'mid-term',
  section: 'A',
  chapterStart: '1',
  chapterEnd: '1',
  board: '',
};

export function AIExamAssistant({ formHints: rawFormHints, onExamGenerated }: AIExamAssistantProps) {
  const formHints = useMemo(() => compactFormHints(rawFormHints), [rawFormHints]);
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [generatingExam, setGeneratingExam] = useState(false);
  const [prepareState, setPrepareState] = useState<PrepareState | null>(null);
  const [chipDraft, setChipDraft] = useState<ChipDraft>(EMPTY_CHIP);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const welcomeSuggestions = useMemo(() => buildWelcomeSuggestions(), []);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, loading, prepareState]);

  useEffect(() => {
    if (isOpen && messages.length === 0) {
      setMessages([
        {
          role: 'assistant',
          content: `Hi! I'm your AI Exam Assistant. Just tell me what you need — for example:
"Generate 9th class phy mid-term exam chapters 1 to 3"

I'll use your **profile board** and pick the right **paper pattern** automatically. If anything is missing, I'll ask with quick tags before generating.`,
          suggestions: welcomeSuggestions,
        },
      ]);
    }
  }, [isOpen, welcomeSuggestions, messages.length]);

  const loadChaptersForSubject = useCallback(async (subject: string) => {
    if (!subject) return [];
    try {
      const res = await api.getChapters(subject);
      const list = res.chapters || res.data?.chapters || [];
      return Array.isArray(list)
        ? list.map((ch: { number?: number; chapterNumber?: number; name?: string; chapterName?: string }) => ({
            number: ch.number ?? ch.chapterNumber ?? 0,
            name: ch.name ?? ch.chapterName ?? `Chapter ${ch.number ?? ch.chapterNumber}`,
          }))
        : [];
    } catch {
      return [];
    }
  }, []);

  const runChat = async (
    text: string,
    context?: Record<string, unknown>,
    showUserBubble = true,
  ) => {
    if (showUserBubble) {
      setMessages((prev) => [...prev, { role: 'user', content: text }]);
    }

    setLoading(true);
    const mightGenerate = isExamGenerationMessage(text) || Boolean(context?.confirmed);
    if (mightGenerate) setGeneratingExam(true);

    try {
      const response = await api.chatWithAssistant(text, context);

      if (!response.success && response.tool_used === 'none') {
        toast.error(response.message || 'Assistant request failed');
      }

      if (response.tool_used === 'exam_prepare') {
        const prep = response.data as PrepareState & { missing?: string[]; resolved?: Record<string, unknown> };
        openChipPanel(text, {
          pendingMessage: text,
          missing: prep.missing || [],
          resolved: (prep.resolved || {}) as Partial<ChipDraft>,
          options: {
            subjects: prep.options?.subjects || [],
            classes: prep.options?.classes || [],
            examTypes: prep.options?.examTypes || ['mid-term', 'final', 'quiz', 'practice'],
            sections: prep.options?.sections || ['A', 'B', 'C', 'D'],
            chapters: prep.options?.chapters || [],
          },
          prompt: prep.prompt || response.response || 'Please confirm:',
        });
        setMessages((prev) => [
          ...prev,
          {
            role: 'assistant',
            content: response.response || prep.prompt || 'Please confirm the details below.',
          },
        ]);
        return;
      }

      const assistantMessage: Message = {
        role: 'assistant',
        content: response.response || response.message || 'Done.',
        suggestions: response.suggestions || response.next_suggestions,
      };
      setMessages((prev) => [...prev, assistantMessage]);

      if (
        response.tool_used === 'exam_generator_tool' &&
        response.data?.download_ready &&
        response.data?.files?.length
      ) {
        onExamGenerated?.(response.data);
        if (response.data.exam_id) {
          toast.success('Exam saved to your History');
        }
      } else if (
        response.tool_used === 'exam_generator_tool' &&
        response.success &&
        !response.data?.files?.length
      ) {
        toast.error('Exam was created but the file could not be delivered. Try again.');
      }
    } catch (error: unknown) {
      const err = error as Error;
      setMessages((prev) => [
        ...prev,
        { role: 'assistant', content: err.message || 'Sorry, something went wrong.' },
      ]);
      toast.error(err.message || 'Failed to send message');
    } finally {
      setLoading(false);
      setGeneratingExam(false);
    }
  };

  const openChipPanel = async (text: string, prep: PrepareState) => {
    const r = prep.resolved;
    const resolvedStart = (r as { chapterStart?: number }).chapterStart;
    const resolvedEnd = (r as { chapterEnd?: number }).chapterEnd;

    const draft: ChipDraft = {
      subject: String(r.subject ?? formHints?.subject ?? prep.options.subjects[0] ?? ''),
      class: String(r.class ?? formHints?.class ?? ''),
      examType: String(r.examType ?? formHints?.examType ?? 'mid-term'),
      section: String(r.section ?? formHints?.section ?? 'A'),
      chapterStart: String(
        resolvedStart ??
          formHints?.chapterStart ??
          prep.options.chapters[0]?.number ??
          '1',
      ),
      chapterEnd: String(
        resolvedEnd ??
          formHints?.chapterEnd ??
          prep.options.chapters[0]?.number ??
          '1',
      ),
      board: String(r.board ?? ''),
    };

    let chapters = prep.options.chapters;
    if (!chapters.length && draft.subject) {
      chapters = await loadChaptersForSubject(draft.subject);
    }

    setChipDraft(draft);
    setPrepareState({
      ...prep,
      options: { ...prep.options, chapters },
    });
  };

  const handleSend = async (messageText?: string) => {
    const text = messageText || input.trim();
    if (!text || loading) return;
    setInput('');
    setPrepareState(null);

    if (!isExamGenerationMessage(text)) {
      await runChat(text, formHints ? { ...formHints } : undefined);
      return;
    }

    setLoading(true);
    try {
      const prep = await api.prepareAssistantExam(
        text,
        formHints ? { ...formHints } : undefined,
      );

      if (!prep.is_exam_request || prep.action === 'skip') {
        setLoading(false);
        await runChat(text, formHints ? { ...formHints } : undefined, true);
        return;
      }

      setMessages((prev) => [...prev, { role: 'user', content: text }]);

      if (prep.action === 'ready') {
        const ctx = {
          ...(prep.resolved || {}),
          confirmed: true,
          ...(formHints?.patternId ? { patternId: formHints.patternId } : {}),
        };
        setLoading(false);
        await runChat(text, ctx, false);
        return;
      }

      await openChipPanel(text, {
        pendingMessage: text,
        missing: prep.missing || [],
        resolved: (prep.resolved || {}) as Partial<ChipDraft>,
        options: {
          subjects: prep.options?.subjects || [],
          classes: (prep.options as any)?.classes || [],
          examTypes: prep.options?.examTypes || ['mid-term', 'final', 'quiz', 'practice'],
          sections: prep.options?.sections || ['A', 'B', 'C', 'D'],
          chapters: prep.options?.chapters || [],
        },
        prompt: prep.prompt || 'Please confirm:',
      });

      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: prep.prompt || 'Please confirm the details below, then tap **Generate exam**.',
        },
      ]);
    } catch (error: unknown) {
      const err = error as Error;
      toast.error(err.message || 'Could not prepare exam');
    } finally {
      setLoading(false);
    }
  };

  const handleChipSubjectChange = async (subject: string) => {
    setChipDraft((d) => ({ ...d, subject }));
    if (!prepareState || !subject) return;
    const chapters = await loadChaptersForSubject(subject);
    setPrepareState((s) =>
      s ? { ...s, options: { ...s.options, chapters } } : s,
    );
    if (chapters.length) {
      setChipDraft((d) => ({
        ...d,
        subject,
        chapterStart: String(chapters[0].number),
        chapterEnd: String(chapters[0].number),
      }));
    }
  };

  const handleConfirmGenerate = async () => {
    if (!prepareState) return;

    const { pendingMessage, missing } = prepareState;
    if (missing.includes('subject') && !chipDraft.subject) {
      toast.error('Please select a subject');
      return;
    }
    if (missing.includes('class') && !chipDraft.class) {
      toast.error('Please enter class');
      return;
    }
    if (missing.includes('examType') && !chipDraft.examType) {
      toast.error('Please select exam type');
      return;
    }
    if (missing.includes('section') && !chipDraft.section) {
      toast.error('Please select section');
      return;
    }
    if (missing.includes('chapters')) {
      const start = parseInt(chipDraft.chapterStart, 10);
      const end = parseInt(chipDraft.chapterEnd, 10);
      if (Number.isNaN(start) || Number.isNaN(end)) {
        toast.error('Please select chapter range');
        return;
      }
    }

    setPrepareState(null);
    const ctx: Record<string, unknown> = {
      subject: chipDraft.subject,
      class: chipDraft.class,
      examType: chipDraft.examType,
      section: chipDraft.section,
      chapterStart: parseInt(chipDraft.chapterStart, 10),
      chapterEnd: parseInt(chipDraft.chapterEnd, 10),
      board: chipDraft.board || undefined,
      confirmed: true,
      ...(formHints?.patternId ? { patternId: formHints.patternId } : {}),
    };

    await runChat(pendingMessage, ctx, false);
  };

  const showChip = (field: string) =>
    !prepareState || prepareState.missing.includes(field);

  const buildResolvedTags = (): string[] => {
    if (!prepareState) return [];
    const tags: string[] = [];
    const { missing, resolved } = prepareState;
    if (chipDraft.subject && !missing.includes('subject')) {
      tags.push(chipDraft.subject);
    }
    if (chipDraft.class && !missing.includes('class')) {
      const src =
        resolved.classSource === 'profile'
          ? `Class ${chipDraft.class} (from profile)`
          : `Class ${chipDraft.class}`;
      tags.push(src);
    }
    if (
      chipDraft.chapterStart &&
      chipDraft.chapterEnd &&
      !missing.includes('chapters')
    ) {
      tags.push(`Ch ${chipDraft.chapterStart}–${chipDraft.chapterEnd}`);
    }
    if (chipDraft.examType && !missing.includes('examType')) {
      tags.push(chipDraft.examType);
    }
  if (chipDraft.board) tags.push(chipDraft.board);
    return tags;
  };

  if (!isOpen) {
    return (
      <button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-6 right-6 bg-gradient-to-r from-blue-600 to-purple-600 text-white p-4 rounded-full shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-110 z-50 group"
        aria-label="Open AI Assistant"
      >
        <MessageCircle className="w-6 h-6" />
        <span className="absolute -top-1 -right-1 w-3 h-3 bg-green-400 rounded-full animate-pulse" />
        <div className="absolute bottom-full right-0 mb-2 px-3 py-2 bg-gray-900 text-white text-sm rounded-lg opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
          Ask AI Assistant
        </div>
      </button>
    );
  }

  return (
    <div className="exam-assistant-panel fixed bottom-6 right-6 w-96 h-[600px] rounded-2xl shadow-2xl flex flex-col z-50 border border-gray-200 bg-white">
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white p-4 rounded-t-2xl flex items-center justify-between shrink-0">
        <div className="flex items-center gap-2">
          <Sparkles className="w-5 h-5" />
          <h3 className="font-semibold">AI Exam Assistant</h3>
        </div>
        <button
          onClick={() => setIsOpen(false)}
          className="hover:bg-white/20 p-1 rounded-lg transition-colors"
          aria-label="Close"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((message, index) => (
          <div key={index}>
            <div
              className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[85%] rounded-2xl px-4 py-2 ${
                  message.role === 'user'
                    ? 'bg-blue-600 text-white'
                    : 'exam-assistant-bubble bg-gray-100 text-gray-900'
                }`}
              >
                <p className="text-sm whitespace-pre-wrap">{message.content}</p>
              </div>
            </div>

            {message.suggestions && message.suggestions.length > 0 && (
              <div className="mt-2 space-y-2">
                {message.suggestions.map((suggestion, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleSend(suggestion)}
                    className="exam-assistant-suggestion block w-full text-left text-sm px-3 py-2 bg-blue-50 hover:bg-blue-100 text-blue-700 rounded-lg transition-colors"
                    disabled={loading}
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
            )}
          </div>
        ))}

        {prepareState && (
          <div className="exam-assistant-chips rounded-xl border border-blue-200 bg-blue-50/80 p-3 space-y-3">
            <p className="text-xs font-medium text-blue-900">Confirm before generating</p>

            {buildResolvedTags().length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {buildResolvedTags().map((tag) => (
                  <span
                    key={tag}
                    className="exam-assistant-resolved-tag text-xs px-2 py-1 rounded-full bg-white border border-blue-200 text-blue-800"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            )}

            {showChip('subject') && (
              <div>
                <label className="text-xs text-gray-600 block mb-1">Subject</label>
                <select
                  value={chipDraft.subject}
                  onChange={(e) => handleChipSubjectChange(e.target.value)}
                  className="exam-assistant-chip-input w-full text-sm rounded-lg border border-gray-300 px-2 py-1.5"
                >
                  <option value="">Select subject</option>
                  {(prepareState.options.subjects.length
                    ? prepareState.options.subjects
                    : chipDraft.subject
                      ? [chipDraft.subject]
                      : []
                  ).map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {showChip('class') && (
              <div>
                <label className="text-xs text-gray-600 block mb-1">Class</label>
                {prepareState.options.classes.length > 1 ? (
                  <select
                    value={chipDraft.class}
                    onChange={(e) => setChipDraft((d) => ({ ...d, class: e.target.value }))}
                    className="exam-assistant-chip-input w-full text-sm rounded-lg border border-gray-300 px-2 py-1.5"
                  >
                    {prepareState.options.classes.map((c) => (
                      <option key={c} value={c}>
                        Class {c}
                      </option>
                    ))}
                  </select>
                ) : (
                  <input
                    type="text"
                    value={chipDraft.class}
                    onChange={(e) => setChipDraft((d) => ({ ...d, class: e.target.value }))}
                    placeholder="e.g. 9"
                    className="exam-assistant-chip-input w-full text-sm rounded-lg border border-gray-300 px-2 py-1.5"
                  />
                )}
              </div>
            )}

            {showChip('chapters') && prepareState.options.chapters.length === 0 && (
              <p className="text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-lg px-2 py-1.5">
                No chapters uploaded for this subject. Upload your textbook in Documents first.
              </p>
            )}

            {showChip('chapters') && prepareState.options.chapters.length > 0 && (
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-xs text-gray-600 block mb-1">From chapter</label>
                  <select
                    value={chipDraft.chapterStart}
                    onChange={(e) =>
                      setChipDraft((d) => ({ ...d, chapterStart: e.target.value }))
                    }
                    className="exam-assistant-chip-input w-full text-sm rounded-lg border border-gray-300 px-2 py-1.5"
                  >
                    {prepareState.options.chapters.map((ch) => (
                      <option key={ch.number} value={String(ch.number)}>
                        Ch {ch.number}: {ch.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-xs text-gray-600 block mb-1">To chapter</label>
                  <select
                    value={chipDraft.chapterEnd}
                    onChange={(e) =>
                      setChipDraft((d) => ({ ...d, chapterEnd: e.target.value }))
                    }
                    className="exam-assistant-chip-input w-full text-sm rounded-lg border border-gray-300 px-2 py-1.5"
                  >
                    {prepareState.options.chapters.map((ch) => (
                      <option key={ch.number} value={String(ch.number)}>
                        Ch {ch.number}: {ch.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            )}

            {showChip('examType') && (
              <div>
                <label className="text-xs text-gray-600 block mb-1">Exam type</label>
                <select
                  value={chipDraft.examType}
                  onChange={(e) => setChipDraft((d) => ({ ...d, examType: e.target.value }))}
                  className="exam-assistant-chip-input w-full text-sm rounded-lg border border-gray-300 px-2 py-1.5"
                >
                  {prepareState.options.examTypes.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {showChip('section') && (
              <div>
                <label className="text-xs text-gray-600 block mb-1">Section</label>
                <select
                  value={chipDraft.section}
                  onChange={(e) => setChipDraft((d) => ({ ...d, section: e.target.value }))}
                  className="exam-assistant-chip-input w-full text-sm rounded-lg border border-gray-300 px-2 py-1.5"
                >
                  {prepareState.options.sections.map((s) => (
                    <option key={s} value={s}>
                      Section {s}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <button
              type="button"
              onClick={handleConfirmGenerate}
              disabled={loading}
              className="w-full py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 disabled:opacity-50"
            >
              Generate exam
            </button>
          </div>
        )}

        {loading && (
          <div className="flex justify-start">
            <div className="exam-assistant-bubble bg-gray-100 rounded-2xl px-4 py-3 max-w-[85%]">
              <div className="flex items-center gap-2">
                <Loader2 className="w-5 h-5 animate-spin text-blue-600 shrink-0" />
                <p className="text-sm text-gray-700">
                  {generatingExam
                    ? 'Generating exam… this may take 2–5 minutes. Please wait.'
                    : 'Thinking…'}
                </p>
              </div>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      <div className="p-4 border-t border-gray-200 shrink-0">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSend();
          }}
          className="flex gap-2"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={
              prepareState
                ? 'Or edit tags above, then Generate exam'
                : generatingExam
                  ? 'Generating exam…'
                  : 'e.g. Generate 9th phy exam ch 1-3'
            }
            className="exam-assistant-input flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent"
            disabled={loading}
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            className="bg-blue-600 text-white p-2 rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            aria-label="Send"
          >
            <Send className="w-5 h-5" />
          </button>
        </form>
      </div>
    </div>
  );
}
