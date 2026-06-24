'use client';

import { useEffect, useState, useCallback, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  ArrowLeft, Loader2, ChevronRight, Clock, AlertTriangle,
} from 'lucide-react';
import { api } from '@/lib/api';
import { ApiRequestError } from '@/lib/auth-errors';
import PatternStructuredQuiz from '@/components/quiz/PatternStructuredQuiz';
import QuizProctorGuard from '@/components/quiz/QuizProctorGuard';
import type { PaperPatternLayout } from '@/lib/pattern-quiz';

function formatCountdown(totalSeconds: number) {
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return `${m}:${s.toString().padStart(2, '0')}`;
}

function FlatQuestionList({
  questions,
  answers,
  onAnswerChange,
  submitting,
  blockClipboard = false,
}: {
  questions: any[];
  answers: Record<string, string>;
  onAnswerChange: (questionId: string, value: string) => void;
  submitting: boolean;
  blockClipboard?: boolean;
}) {
  const blockPaste = (e: React.ClipboardEvent) => {
    if (blockClipboard) e.preventDefault();
  };
  return (
    <>
      {questions.map((q: any) => (
        <div key={q.id} className="bg-white border border-gray-200 rounded-xl p-5">
          <div className="flex gap-2 mb-3">
            <span className="text-teal-600 font-bold text-sm">Q{q.orderIndex}</span>
            <p className="text-gray-900 text-sm">{q.questionText}</p>
          </div>
          {q.questionType === 'mcq' ? (
            <div className="grid sm:grid-cols-2 gap-2">
              {Object.entries(q.options || {}).map(([key, val]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => onAnswerChange(q.id, key)}
                  disabled={submitting}
                  className={`text-left px-4 py-2.5 rounded-lg text-sm border ${
                    answers[q.id] === key
                      ? 'border-teal-500 bg-teal-50 text-gray-900'
                      : 'border-gray-200 text-gray-700 hover:border-teal-500/40'
                  }`}
                >
                  <span className="font-medium mr-2">{key}.</span>{val as string}
                </button>
              ))}
            </div>
          ) : (
            <textarea
              rows={q.questionType === 'long' ? 3 : 2}
              value={answers[q.id] || ''}
              onChange={(e) => onAnswerChange(q.id, e.target.value)}
              onCopy={blockPaste}
              onCut={blockPaste}
              onPaste={blockPaste}
              disabled={submitting}
              className="w-full bg-white border border-gray-300 text-gray-900 rounded-lg px-3 py-2 text-sm"
              placeholder="Write your answer..."
            />
          )}
        </div>
      ))}
    </>
  );
}

export default function ClassAssignmentPage() {
  const params = useParams();
  const router = useRouter();
  const assignmentId = params.assignmentId as string;

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [assignment, setAssignment] = useState<any>(null);
  const [quiz, setQuiz] = useState<any>(null);
  const [paperPattern, setPaperPattern] = useState<PaperPatternLayout | null>(null);
  const [alreadySubmitted, setAlreadySubmitted] = useState(false);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [result, setResult] = useState<any>(null);
  const [remainingSeconds, setRemainingSeconds] = useState<number | null>(null);
  const [assignmentBlocked, setAssignmentBlocked] = useState(false);
  const [opensAt, setOpensAt] = useState<string | null>(null);
  const autoSubmitTriggered = useRef(false);

  const isTimed = assignment?.assignmentMode === 'timed';
  const proctoringActive = Boolean(assignment?.proctoringEnabled && isTimed && !alreadySubmitted);

  const buildAnswerPayload = useCallback(() => {
    if (!quiz?.questions) return [];
    return quiz.questions.map((q: any) => ({
      questionId: q.id,
      selectedOption: answers[q.id] || '',
    }));
  }, [quiz, answers]);

  const hasSubjective =
    quiz?.questions?.some((q: any) => q.questionType !== 'mcq') ?? false;

  const handleAnswerChange = useCallback((questionId: string, value: string) => {
    setAnswers((prev) => ({ ...prev, [questionId]: value }));
  }, []);

  const handleSubmit = useCallback(async (autoSubmitted = false) => {
    if (!quiz?.questions || submitting) return;
    if (!autoSubmitted) {
      const unanswered = quiz.questions.filter((q: any) => !answers[q.id]);
      if (unanswered.length > 0) {
        if (!confirm(`${unanswered.length} unanswered. Submit anyway?`)) return;
      }
    }
    setSubmitting(true);
    try {
      const res = await api.submitClassAssignment(
        assignmentId,
        buildAnswerPayload(),
        { autoSubmitted },
      );
      setResult({
        ...res.attempt,
        reviewDisabled: res.attempt.reviewDisabled === true,
      });
      setAlreadySubmitted(true);
      setRemainingSeconds(null);
    } catch (err: any) {
      if (!autoSubmitted) {
        alert(err.message || 'Submit failed');
      }
    } finally {
      setSubmitting(false);
    }
  }, [quiz, answers, submitting, assignmentId, buildAnswerPayload]);

  useEffect(() => {
    (async () => {
      try {
        const res = await api.getClassAssignmentQuiz(assignmentId);
        setAssignment(res.assignment);
        setQuiz(res.quiz);
        setPaperPattern(res.quiz?.paperPattern ?? null);
        setAlreadySubmitted(res.alreadySubmitted);
        if (res.alreadySubmitted && res.quiz?.attempt) {
          setResult({
            ...res.quiz.attempt,
            reviewDisabled: res.quiz.reviewDisabled === true,
            results: (res.quiz.questions || []).map((q: any) => ({
              questionId: q.id,
              questionText: q.questionText,
              questionType: q.questionType,
              selectedOption: q.selectedOption,
              correctOption: q.correctOption,
              isCorrect: q.isCorrect,
              explanation: q.explanation,
            })),
          });
        }
        if (res.timing?.remainingSeconds != null) {
          setRemainingSeconds(res.timing.remainingSeconds);
        }
      } catch (err: unknown) {
        if (err instanceof ApiRequestError && err.code === 'ASSIGNMENT_NOT_PUBLISHED') {
          setAssignmentBlocked(true);
          setOpensAt(err.publishAt || null);
        } else {
          alert(err instanceof Error ? err.message : 'Failed to load assignment');
          router.push('/dashboard/classes');
        }
      } finally {
        setLoading(false);
      }
    })();
  }, [assignmentId, router]);

  useEffect(() => {
    if (!isTimed || alreadySubmitted || loading || !quiz) return;
    if (remainingSeconds === null) return;

    if (remainingSeconds <= 0) {
      if (!autoSubmitTriggered.current) {
        autoSubmitTriggered.current = true;
        handleSubmit(true);
      }
      return;
    }

    const timer = setInterval(() => {
      setRemainingSeconds((prev) => (prev === null || prev <= 0 ? 0 : prev - 1));
    }, 1000);

    return () => clearInterval(timer);
  }, [isTimed, alreadySubmitted, loading, quiz, remainingSeconds, handleSubmit]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <Loader2 className="w-8 h-8 animate-spin" style={{ color: '#14B8A6' }} />
      </div>
    );
  }

  if (assignmentBlocked) {
    return (
      <div className="max-w-lg mx-auto space-y-6 py-12">
        <Link
          href="/dashboard/classes"
          className="inline-flex items-center gap-2 text-sm text-gray-400 hover:text-white"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Classes
        </Link>
        <div className="bg-white border border-gray-200 rounded-xl p-8 text-center">
          <Clock className="w-12 h-12 text-violet-500 mx-auto mb-4" />
          <h1 className="text-xl font-semibold text-gray-900 mb-2">Assignment not open yet</h1>
          <p className="text-gray-600 text-sm">
            {opensAt
              ? `This assignment opens on ${new Date(opensAt).toLocaleString()}.`
              : 'Your teacher has scheduled this assignment for a later time.'}
          </p>
        </div>
      </div>
    );
  }

  if (result && alreadySubmitted) {
    const reviewDisabled = result.reviewDisabled || assignment?.allowReviewAfterSubmit === false;
  const reviewPattern = paperPattern
      ? {
          ...paperPattern,
          sections: paperPattern.sections.map((section) => ({
            ...section,
            questions: section.questions.map((q) => {
              const r = result.results?.find((row: any) => row.questionId === q.id);
              return {
                ...q,
                selectedOption: r?.selectedOption ?? null,
                correctOption: r?.correctOption,
                isCorrect: r?.isCorrect,
                explanation: r?.explanation,
              };
            }),
          })),
        }
      : null;

    return (
      <div className="max-w-4xl mx-auto space-y-6">
        <Link href="/dashboard/classes" className="inline-flex items-center gap-2 text-sm text-gray-400 hover:text-white">
          <ArrowLeft className="w-4 h-4" /> Back to Classes
        </Link>
        <div className="bg-white border border-gray-200 rounded-xl p-6 text-center">
          <h1 className="text-gray-900 font-semibold mb-2">{assignment?.title}</h1>
          <div className="text-5xl font-bold text-gray-900 my-4">
            {result.score}/{result.total}
          </div>
          <div className="text-2xl text-teal-600 mb-6">{result.percentage}%</div>
          {reviewDisabled ? (
            <p className="text-sm text-gray-500 mb-4">
              Your teacher has disabled answer review for this assignment. Your score has been recorded.
            </p>
          ) : reviewPattern ? (
            <div className="text-left mt-6">
              <PatternStructuredQuiz
                paperPattern={reviewPattern}
                reviewMode
              />
            </div>
          ) : (
            result.results?.map((r: any, i: number) => (
              <div
                key={r.questionId}
                className={`p-3 rounded-lg border text-left mb-2 ${
                  r.isCorrect === null
                    ? 'border-gray-300 bg-gray-50'
                    : r.isCorrect
                      ? 'border-emerald-300 bg-emerald-50'
                      : 'border-red-300 bg-red-50'
                }`}
              >
                <p className="text-xs text-gray-500 mb-1">
                  Q{i + 1}
                  {r.questionType && r.questionType !== 'mcq' ? ` · ${r.questionType}` : ''}
                </p>
                <p className="text-sm text-gray-800 whitespace-pre-wrap">
                  {r.selectedOption || '—'}
                </p>
                {r.isCorrect !== null && r.questionType === 'mcq' && (
                  <p className="text-xs text-gray-500 mt-1">Correct: {r.correctOption}</p>
                )}
                {r.explanation && (
                  <p className="text-xs text-teal-700 mt-2">{r.explanation}</p>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    );
  }

  const timerUrgent = remainingSeconds !== null && remainingSeconds <= 60;

  const quizBody = (
    <>
      {isTimed && remainingSeconds !== null && (
        <div
          className={`sticky top-16 z-30 flex items-center justify-between gap-3 px-4 py-3 rounded-xl border ${
            timerUrgent
              ? 'bg-red-900/30 border-red-600/50'
              : 'bg-amber-900/20 border-amber-600/40'
          }`}
        >
          <div className="flex items-center gap-2 text-sm">
            <Clock className={`w-4 h-4 ${timerUrgent ? 'text-red-400' : 'text-amber-400'}`} />
            <span className={timerUrgent ? 'text-red-200' : 'text-amber-100'}>
              Timed assessment — {assignment?.durationMinutes} min limit
              {proctoringActive ? ' · Proctored' : ''}
            </span>
          </div>
          <span className={`text-lg font-mono font-bold ${timerUrgent ? 'text-red-300' : 'text-amber-300'}`}>
            {formatCountdown(remainingSeconds)}
          </span>
        </div>
      )}

      <div>
        <h1 className="text-xl font-bold text-white">{assignment?.title}</h1>
        {assignment?.instructions && (
          <p className="text-sm text-gray-400 mt-1">{assignment.instructions}</p>
        )}
        <p className="text-xs mt-2">
          {isTimed ? (
            <span className="text-amber-400 flex items-center gap-1">
              <AlertTriangle className="w-3 h-3" />
              Timer started — quiz auto-submits when time runs out
              {proctoringActive ? ' · Single attempt · Stay on this tab' : ''}
            </span>
          ) : (
            <span className="text-emerald-400">Practice mode — no timer</span>
          )}
        </p>
        {assignment?.dueAt && (
          <p className="text-xs text-gray-500 mt-1">
            Due: {new Date(assignment.dueAt).toLocaleString()}
          </p>
        )}
      </div>

      {paperPattern ? (
        <PatternStructuredQuiz
          paperPattern={paperPattern}
          answers={answers}
          onAnswerChange={handleAnswerChange}
          disabled={submitting}
          blockClipboard={proctoringActive}
        />
      ) : (
        <FlatQuestionList
          questions={quiz?.questions || []}
          answers={answers}
          onAnswerChange={handleAnswerChange}
          submitting={submitting}
          blockClipboard={proctoringActive}
        />
      )}

      <button
        onClick={() => handleSubmit(false)}
        disabled={submitting || (isTimed && remainingSeconds === 0)}
        className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-blue-600 to-teal-500 hover:opacity-90 disabled:opacity-50 text-white py-3 rounded-xl font-semibold transition-opacity"
      >
        {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <ChevronRight className="w-4 h-4" />}
        {submitting
          ? hasSubjective
            ? 'Grading answers with AI...'
            : 'Submitting...'
          : 'Submit to Teacher'}
      </button>
    </>
  );

  return (
    <div className="max-w-4xl mx-auto space-y-4 pb-8">
      <QuizProctorGuard enabled={proctoringActive}>{quizBody}</QuizProctorGuard>
    </div>
  );
}
