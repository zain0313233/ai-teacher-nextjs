'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import {
  Brain, Upload, FileText, FileStack, Sparkles, CheckCircle2,
  XCircle, Loader2, TrendingUp, BookOpen, ChevronRight,
  BarChart3, Target, Award, ClipboardList, AlertTriangle,
} from 'lucide-react';
import { api } from '@/lib/api';
import TextbookUploadPanel from '@/components/upload/TextbookUploadPanel';
import PatternCoveragePanel from '@/components/pattern/PatternCoveragePanel';
import ExtractionMethodBadge from '@/components/pattern/ExtractionMethodBadge';
import PatternStructuredQuiz from '@/components/quiz/PatternStructuredQuiz';
import StudentSubjectAnalytics from '@/components/analytics/StudentSubjectAnalytics';
import type { PaperPatternLayout } from '@/lib/pattern-quiz';

type Tab = 'overview' | 'quiz' | 'materials' | 'predictions';

interface QuizQuestion {
  id: string;
  orderIndex: number;
  questionText: string;
  questionType: 'mcq' | 'short' | 'long';
  options: Record<string, string>;
  topicTag?: string;
  difficulty?: string;
  answerGuideline?: string | null;
}

interface QuizData {
  id: string;
  subject: string;
  chapterStart: number;
  chapterEnd: number;
  questionCount: number;
  quizType?: string;
  status: string;
  questions: QuizQuestion[];
  paperPattern?: PaperPatternLayout;
  sourceSummary?: { hasTextbookContext?: boolean; patternCount?: number; usedFallback?: boolean };
}

interface AttemptResult {
  score: number;
  total: number;
  percentage: number;
  allowReview?: boolean;
  reviewDisabled?: boolean;
  results: Array<{
    questionId: string;
    questionText?: string;
    questionType?: string;
    options?: Record<string, string>;
    selectedOption: string | null;
    correctOption?: string;
    isCorrect: boolean | null;
    explanation?: string;
  }>;
}

const SUBJECTS = ['Physics', 'Chemistry', 'Biology', 'Mathematics', 'English', 'Urdu', 'Islamiat', 'Pakistan Studies'];

export default function ExamGeniePage() {
  const searchParams = useSearchParams();
  const [tab, setTab] = useState<Tab>('overview');
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  // Materials
  const [materials, setMaterials] = useState<{ documents: any[]; pastPapers: any[]; readyForQuiz: boolean }>({
    documents: [], pastPapers: [], readyForQuiz: false,
  });
  const [materialSubject, setMaterialSubject] = useState('Physics');
  const [uploadType, setUploadType] = useState<'past-paper' | 'handout' | 'textbook'>('past-paper');
  const [uploadFile, setUploadFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadMsg, setUploadMsg] = useState('');

  // Quiz
  const [quizSubject, setQuizSubject] = useState('Physics');
  const [chapterStart, setChapterStart] = useState(1);
  const [chapterEnd, setChapterEnd] = useState(3);
  const [questionCount, setQuestionCount] = useState(15);
  const [quizMode, setQuizMode] = useState('smart');
  const [quizType, setQuizType] = useState<'mcq' | 'short' | 'long' | 'mcq_short' | 'mcq_long' | 'short_long' | 'all'>('mcq');
  const [selectedDocumentIds, setSelectedDocumentIds] = useState<string[]>([]);
  const [selectedPastPaperIds, setSelectedPastPaperIds] = useState<string[]>([]);
  const [generating, setGenerating] = useState(false);
  const [activeQuiz, setActiveQuiz] = useState<QuizData | null>(null);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [attemptResult, setAttemptResult] = useState<AttemptResult | null>(null);
  const [quizHistory, setQuizHistory] = useState<any[]>([]);
  const [loadingResult, setLoadingResult] = useState(false);
  const [availablePatterns, setAvailablePatterns] = useState<any[]>([]);
  const [selectedPatternId, setSelectedPatternId] = useState('');
  const [weakTopics, setWeakTopics] = useState<any>(null);
  const [loadingWeakTopics, setLoadingWeakTopics] = useState(false);

  // Predictions
  const [predSubject, setPredSubject] = useState('Physics');
  const [predChapterStart, setPredChapterStart] = useState(1);
  const [predChapterEnd, setPredChapterEnd] = useState(3);
  const [predictions, setPredictions] = useState<any>(null);
  const [loadingPred, setLoadingPred] = useState(false);

  useEffect(() => {
    const requestedTab = searchParams.get('tab');
    if (requestedTab === 'materials' || requestedTab === 'quiz' || requestedTab === 'predictions' || requestedTab === 'overview') {
      setTab(requestedTab as Tab);
    }
  }, [searchParams]);

  const loadProfile = useCallback(async () => {
    try {
      const res = await api.getProfile();
      const user = res.user || res;
      setProfile(user);
      const sp = user.studentProfile;
      if (sp?.subjects?.[0]) {
        setMaterialSubject(sp.subjects[0]);
        setQuizSubject(sp.subjects[0]);
        setPredSubject(sp.subjects[0]);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, []);

  const loadMaterials = useCallback(async (subject: string) => {
    try {
      const res = await api.getExamGenieMaterials(subject);
      setMaterials({
        documents: res.documents || [],
        pastPapers: res.pastPapers || [],
        readyForQuiz: res.readyForQuiz ?? false,
      });
    } catch (e) {
      console.error(e);
    }
  }, []);

  const loadQuizHistory = useCallback(async () => {
    try {
      const res = await api.getExamGenieQuizzes();
      setQuizHistory(res.quizzes || []);
    } catch (e) {
      console.error(e);
    }
  }, []);

  const loadAvailablePatterns = useCallback(async (subject: string) => {
    try {
      const res = await api.getExamGeniePatterns(subject);
      setAvailablePatterns(res.patterns || []);
    } catch (e) {
      console.error(e);
      setAvailablePatterns([]);
    }
  }, []);

  const loadWeakTopics = useCallback(async (subject?: string) => {
    setLoadingWeakTopics(true);
    try {
      const res = await api.getExamGenieWeakTopics(subject);
      setWeakTopics(res);
    } catch (e) {
      console.error(e);
    } finally {
      setLoadingWeakTopics(false);
    }
  }, []);

  useEffect(() => {
    loadProfile();
    loadQuizHistory();
    loadWeakTopics();
  }, [loadProfile, loadQuizHistory, loadWeakTopics]);

  useEffect(() => {
    if (!loading) loadMaterials(materialSubject);
  }, [loading, materialSubject, loadMaterials]);

  useEffect(() => {
    if (!loading && tab === 'quiz') {
      loadMaterials(quizSubject);
      loadAvailablePatterns(quizSubject);
    }
  }, [loading, tab, quizSubject, loadMaterials, loadAvailablePatterns]);

  useEffect(() => {
    if (tab === 'overview') {
      loadWeakTopics(quizSubject);
    }
  }, [tab, quizSubject, loadWeakTopics]);

  useEffect(() => {
    setSelectedPatternId('');
  }, [quizSubject]);

  useEffect(() => {
    if (materials.documents.length || materials.pastPapers.length) {
      setSelectedDocumentIds([]);
      setSelectedPastPaperIds([]);
    }
  }, [quizSubject, materials.documents.length, materials.pastPapers.length]);

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!uploadFile) return alert('Select a file first');
    setUploading(true);
    setUploadMsg('');
    try {
      const token = localStorage.getItem('accessToken');
      const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api';
      const formData = new FormData();
      formData.append('file', uploadFile);

      if (uploadType === 'past-paper') {
        formData.append('subject', materialSubject);
        formData.append('class', profile?.studentProfile?.classGrade || '9');
        formData.append('board', 'Punjab Board');
        formData.append('examType', 'final');
        formData.append('isMultiYear', 'false');
        formData.append('year', String(new Date().getFullYear()));
        const res = await fetch(`${API_URL}/past-papers/upload`, {
          method: 'POST',
          headers: { Authorization: `Bearer ${token}` },
          body: formData,
        });
        const data = await res.json();
        if (!data.success) throw new Error(data.message || 'Upload failed');
        setUploadMsg('Past paper uploaded — processing started.');
      } else {
        formData.append('subject', materialSubject);
        formData.append('level', profile?.studentProfile?.educationLevel || 'matric');
        formData.append('class', profile?.studentProfile?.classGrade || '9');
        formData.append('documentType', 'notes');
        formData.append('uploadMode', 'auto');
        const res = await fetch(`${API_URL}/documents/upload`, {
          method: 'POST',
          headers: { Authorization: `Bearer ${token}` },
          body: formData,
        });
        const data = await res.json();
        if (!data.id && !data.success) throw new Error(data.message || 'Upload failed');
        setUploadMsg('Handout uploaded — processing started.');
      }
      setUploadFile(null);
      setTimeout(() => loadMaterials(materialSubject), 3000);
    } catch (err: any) {
      alert(err.message || 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  const selectedPattern = availablePatterns.find((p) => p.id === selectedPatternId);
  const usingPattern = Boolean(selectedPatternId);
  const patternQuestionTotal = selectedPattern?.sections?.reduce(
    (sum: number, s: any) => sum + (s.numberOfQuestions || s.questionsToAttempt || 0),
    0,
  ) ?? 0;

  const handleGenerateQuiz = async () => {
    setGenerating(true);
    setAttemptResult(null);
    setAnswers({});
    try {
      const res = await api.generateExamGenieQuiz({
        subject: quizSubject,
        chapterStart,
        chapterEnd,
        questionCount: usingPattern ? undefined : questionCount,
        mode: quizMode,
        quizType: usingPattern ? 'all' : quizType,
        sourceDocumentIds: selectedDocumentIds,
        sourcePastPaperIds: selectedPastPaperIds,
        patternId: selectedPatternId || undefined,
      });
      setActiveQuiz(res.quiz);
      loadQuizHistory();
    } catch (err: any) {
      alert(err.message || 'Quiz generation failed');
    } finally {
      setGenerating(false);
    }
  };

  const handleSubmitQuiz = async () => {
    if (!activeQuiz) return;
    const unanswered = activeQuiz.questions.filter((q) => !answers[q.id]);
    if (unanswered.length > 0) {
      if (!confirm(`${unanswered.length} question(s) unanswered. Submit anyway?`)) return;
    }
    setSubmitting(true);
    try {
      const res = await api.submitExamGenieQuiz(
        activeQuiz.id,
        activeQuiz.questions.map((q) => ({
          questionId: q.id,
          selectedOption: answers[q.id] || '',
        })),
      );
      setAttemptResult({
        ...res.attempt,
        allowReview: res.attempt.allowReview !== false,
        reviewDisabled: res.attempt.reviewDisabled === true,
      });
      setActiveQuiz(null);
      setTab('overview');
      loadQuizHistory();
      loadWeakTopics(quizSubject);
    } catch (err: any) {
      alert(err.message || 'Submit failed');
    } finally {
      setSubmitting(false);
    }
  };

  const handleViewQuizResult = async (quizId: string) => {
    setLoadingResult(true);
    setAttemptResult(null);
    try {
      const res = await api.getExamGenieQuiz(quizId);
      const quiz = res.quiz;
      if (quiz?.attempt && quiz?.questions) {
        setAttemptResult({
          score: quiz.attempt.score,
          total: quiz.attempt.total,
          percentage: quiz.attempt.percentage,
          allowReview: quiz.allowReview !== false,
          reviewDisabled: quiz.reviewDisabled === true,
          results: (quiz.questions || []).map((q: any) => ({
            questionId: q.id,
            questionText: q.questionText,
            questionType: q.questionType,
            options: q.options,
            selectedOption: q.selectedOption,
            correctOption: q.correctOption,
            isCorrect: q.isCorrect,
            explanation: q.explanation,
          })),
        });
        setActiveQuiz(null);
        setTab('overview');
      }
    } catch (err: any) {
      alert(err.message || 'Failed to load quiz result');
    } finally {
      setLoadingResult(false);
    }
  };

  const loadPredictions = async () => {
    setLoadingPred(true);
    try {
      const chapters = [];
      for (let i = predChapterStart; i <= predChapterEnd; i++) chapters.push(i);
      const res = await api.getExamGeniePredictions(predSubject, chapters, 'prediction');
      setPredictions(res);
    } catch (err: any) {
      alert(err.message || 'Failed to load predictions');
    } finally {
      setLoadingPred(false);
    }
  };

  const textbooks = useMemo(
    () => materials.documents.filter((d) => !d.documentType || d.documentType === 'textbook'),
    [materials.documents],
  );
  const handouts = useMemo(
    () => materials.documents.filter((d) => d.documentType === 'notes'),
    [materials.documents],
  );

  const studentLevel = profile?.studentProfile?.educationLevel || 'matric';
  const studentClass = profile?.studentProfile?.classGrade || '9';

  const analytics = useMemo(() => {
    const completed = quizHistory.filter((q) => q.latestAttempt);
    const pending = quizHistory.filter((q) => !q.latestAttempt);
    const percentages = completed.map((q) => q.latestAttempt.percentage as number);
    const avg = percentages.length
      ? Math.round((percentages.reduce((a, b) => a + b, 0) / percentages.length) * 10) / 10
      : 0;
    const best = percentages.length ? Math.max(...percentages) : 0;
    const thisWeek = completed.filter((q) => {
      const completedAt = q.latestAttempt?.completedAt;
      if (!completedAt) return false;
      return Date.now() - new Date(completedAt).getTime() < 7 * 24 * 60 * 60 * 1000;
    }).length;

    return {
      total: quizHistory.length,
      completed: completed.length,
      pending: pending.length,
      averageScore: avg,
      bestScore: best,
      thisWeek,
      trend:
        avg >= 80 ? 'Excellent progress — keep it up!' :
        avg >= 60 ? 'Good progress — review weak chapters.' :
        avg > 0 ? 'Keep practicing — upload materials and retry.' :
        'Start your first quiz to unlock progress analytics.',
    };
  }, [quizHistory]);

  const formatQuizType = (type?: string) => {
    const map: Record<string, string> = {
      mcq: 'MCQ',
      short: 'Short',
      long: 'Long',
      mcq_short: 'MCQ + Short',
      mcq_long: 'MCQ + Long',
      short_long: 'Short + Long',
      all: 'All Types',
    };
    return map[type || 'mcq'] || 'MCQ';
  };

  const scoreColor = (pct: number) => {
    if (pct >= 80) return 'text-emerald-400';
    if (pct >= 60) return 'text-amber-400';
    return 'text-red-400';
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="w-8 h-8 animate-spin" style={{ color: '#14B8A6' }} />
      </div>
    );
  }

  const tabs: { id: Tab; label: string; icon: typeof Brain }[] = [
    { id: 'overview', label: 'My Progress', icon: BarChart3 },
    { id: 'quiz', label: 'Take Quiz', icon: Sparkles },
    { id: 'materials', label: 'My Materials', icon: Upload },
    { id: 'predictions', label: 'Predictions', icon: TrendingUp },
  ];

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-blue-600 via-teal-500 to-emerald-500 rounded-xl p-6 sm:p-8 text-white">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-xl bg-white/20 backdrop-blur-sm flex items-center justify-center shrink-0">
            <Brain className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold">ExamGenie</h1>
            <p className="text-blue-100 text-sm sm:text-base mt-1">
              Practice, track progress, and improve your exam readiness
            </p>
          </div>
        </div>
      </div>

      {/* Analytics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Quizzes Taken', value: analytics.completed, icon: ClipboardList, iconBg: 'bg-blue-500' },
          { label: 'Average Score', value: analytics.completed ? `${analytics.averageScore}%` : '—', icon: BarChart3, iconBg: 'bg-teal-500' },
          { label: 'Best Score', value: analytics.completed ? `${analytics.bestScore}%` : '—', icon: Award, iconBg: 'bg-emerald-500' },
          { label: 'This Week', value: analytics.thisWeek, icon: Target, iconBg: 'bg-sky-500' },
        ].map(({ label, value, icon: Icon, iconBg }) => (
          <div key={label} className="bg-white rounded-xl border border-gray-200 p-4 sm:p-5">
            <div className={`${iconBg} w-10 h-10 rounded-xl flex items-center justify-center mb-3`}>
              <Icon className="w-5 h-5 text-white" />
            </div>
            <p className="text-2xl sm:text-3xl font-bold text-gray-900">{value}</p>
            <p className="text-xs sm:text-sm text-gray-500 mt-0.5">{label}</p>
          </div>
        ))}
      </div>

      {/* Progress insight */}
      <div className="bg-white rounded-xl border border-gray-200 px-5 py-4 flex items-start gap-3">
        <div className="w-10 h-10 rounded-lg bg-teal-900/30 flex items-center justify-center shrink-0">
          <TrendingUp className="w-5 h-5 text-teal-400" />
        </div>
        <div>
          <p className="text-sm text-gray-900 font-medium">Your progress</p>
          <p className="text-xs sm:text-sm text-gray-500 mt-0.5">{analytics.trend}</p>
          {analytics.pending > 0 && (
            <p className="text-xs text-amber-500 mt-1.5">
              {analytics.pending} quiz(es) started but not submitted yet
            </p>
          )}
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 p-1 bg-white rounded-xl border border-gray-200">
        {tabs.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => setTab(id)}
            className={`flex items-center gap-2 px-4 py-2.5 text-sm font-medium rounded-lg transition-all ${
              tab === id
                ? 'bg-gradient-to-r from-blue-600 to-teal-500 text-white shadow-sm'
                : 'text-gray-500 hover:text-gray-900 hover:bg-gray-100'
            }`}
          >
            <Icon className="w-4 h-4" />
            {label}
          </button>
        ))}
      </div>

      {/* ── Overview / Progress Tab ── */}
      {tab === 'overview' && (
        <div className="space-y-6">
          {attemptResult && (
            <div className="bg-white border border-gray-200 rounded-xl p-6">
              <div className="text-center mb-6">
                <div className="text-5xl font-bold text-gray-900 mb-2">
                  {attemptResult.score}/{attemptResult.total}
                </div>
                <div className={`text-2xl font-semibold mb-2 ${scoreColor(attemptResult.percentage)}`}>
                  {attemptResult.percentage}%
                </div>
                <p className="text-gray-500 text-sm">
                  {attemptResult.percentage >= 80 ? 'Excellent work!' :
                   attemptResult.percentage >= 60 ? 'Good effort — review weak topics below.' :
                   'Keep practicing — ask Ustaad AI for help!'}
                </p>
                {attemptResult.reviewDisabled && (
                  <p className="text-xs text-amber-600 mt-2 flex items-center justify-center gap-1">
                    <AlertTriangle className="w-3.5 h-3.5" />
                    Answer review was disabled for this assignment.
                  </p>
                )}
              </div>
              {attemptResult.reviewDisabled ? (
                <p className="text-sm text-gray-500 text-center mb-4">
                  Your score has been recorded. Contact your teacher if you need feedback on individual questions.
                </p>
              ) : (
              <div className="space-y-3 text-left mb-4 max-h-[28rem] overflow-y-auto">
                {attemptResult.results.map((r, i) => (
                  <div key={r.questionId} className={`p-4 rounded-lg border ${
                    r.isCorrect === null
                      ? 'border-gray-200 bg-gray-50'
                      : r.isCorrect
                      ? 'border-emerald-200 bg-emerald-50'
                      : 'border-red-200 bg-red-50'
                  }`}>
                    <div className="flex items-start gap-2">
                      {r.isCorrect === null
                        ? <BookOpen className="w-4 h-4 text-gray-400 shrink-0 mt-0.5" />
                        : r.isCorrect
                        ? <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                        : <XCircle className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />}
                      <div className="min-w-0 flex-1">
                        <p className="text-xs text-gray-500 mb-1">
                          Q{i + 1}{r.questionType && r.questionType !== 'mcq' ? ` · ${r.questionType}` : ''}
                        </p>
                        {r.questionText && (
                          <p className="text-sm text-gray-800 mb-2">{r.questionText}</p>
                        )}
                        <p className="text-sm text-gray-700">
                          Your answer: <span className="font-medium">{r.selectedOption || '—'}</span>
                          {r.isCorrect !== null && r.correctOption && (
                            <> · Correct: <span className="font-medium text-emerald-700">{r.correctOption}</span></>
                          )}
                        </p>
                        {r.explanation && (
                          <p className="text-xs text-teal-700 mt-2 bg-teal-50 border border-teal-100 rounded px-2 py-1.5">{r.explanation}</p>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              )}
              <button
                onClick={() => setAttemptResult(null)}
                className="w-full bg-gray-100 hover:bg-gray-200 text-gray-900 px-4 py-2.5 rounded-lg text-sm font-medium transition-colors"
              >
                Back to Quiz History
              </button>
            </div>
          )}

          {!attemptResult && (
            <>
            <StudentSubjectAnalytics />

            <div className="bg-white border border-gray-200 rounded-xl p-5">
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-gray-900 font-semibold flex items-center gap-2">
                  <Target className="w-4 h-4 text-amber-500" /> Weak Topics to Practice
                </h2>
                <select
                  value={quizSubject}
                  onChange={(e) => setQuizSubject(e.target.value)}
                  className="text-xs border border-gray-200 rounded-lg px-2 py-1.5 text-gray-700"
                >
                  {SUBJECTS.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
              {loadingWeakTopics ? (
                <div className="flex justify-center py-6">
                  <Loader2 className="w-5 h-5 animate-spin text-teal-500" />
                </div>
              ) : weakTopics?.weakTopics?.length > 0 ? (
                <>
                  <p className="text-xs text-gray-500 mb-3">{weakTopics.summary}</p>
                  <div className="space-y-2">
                    {weakTopics.weakTopics.map((t: any, i: number) => (
                      <div key={`${t.subject}-${t.topic}-${i}`} className="flex items-start justify-between gap-3 p-3 rounded-lg bg-amber-50 border border-amber-100">
                        <div>
                          <p className="text-sm font-medium text-gray-900">{t.topic}</p>
                          <p className="text-xs text-gray-500">{t.subject}{t.chapterLabel ? ` · ${t.chapterLabel}` : ''} · {t.wrongCount} missed</p>
                          <p className="text-xs text-amber-800 mt-1">{t.recommendation}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setQuizSubject(t.subject);
                            setTab('quiz');
                          }}
                          className="shrink-0 text-xs font-medium px-2.5 py-1.5 rounded-lg bg-gradient-to-r from-blue-600 to-teal-500 text-white hover:opacity-90"
                        >
                          Practice
                        </button>
                      </div>
                    ))}
                  </div>
                </>
              ) : (
                <p className="text-sm text-gray-500">{weakTopics?.summary || 'Complete quizzes to get personalized weak-topic recommendations.'}</p>
              )}
            </div>

            <div className="bg-white border border-gray-200 rounded-xl p-5">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-gray-900 font-semibold flex items-center gap-2">
                  <BarChart3 className="w-4 h-4 text-teal-400" /> All Quizzes & Results
                </h2>
                <button
                  onClick={() => setTab('quiz')}
                  className="text-xs font-medium px-3 py-1.5 rounded-lg bg-gradient-to-r from-blue-600 to-teal-500 text-white hover:opacity-90 transition-opacity"
                >
                  + New Quiz
                </button>
              </div>

              {loadingResult ? (
                <div className="flex justify-center py-10">
                  <Loader2 className="w-6 h-6 animate-spin text-teal-400" />
                </div>
              ) : quizHistory.length === 0 ? (
                <div className="text-center py-12">
                  <Sparkles className="w-10 h-10 text-gray-600 mx-auto mb-3" />
                  <p className="text-gray-400 text-sm mb-4">No quizzes yet. Take your first quiz to start tracking progress.</p>
                  <button
                    onClick={() => setTab('quiz')}
                    className="bg-gradient-to-r from-blue-600 to-teal-500 hover:opacity-90 text-white px-5 py-2.5 rounded-lg text-sm font-medium transition-opacity"
                  >
                    Take First Quiz
                  </button>
                </div>
              ) : (
                <div className="space-y-3">
                  {quizHistory.map((q) => {
                    const attempt = q.latestAttempt;
                    const date = q.createdAt ? new Date(q.createdAt).toLocaleDateString() : '';
                    return (
                      <div
                        key={q.id}
                        className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 sm:p-5 rounded-xl border border-gray-200 bg-gray-50/50 hover:border-teal-500/30 transition-colors"
                      >
                        <div className="min-w-0 flex items-start gap-3">
                          <div className="w-10 h-10 rounded-lg bg-blue-900/30 flex items-center justify-center shrink-0">
                            <Sparkles className="w-4 h-4 text-blue-400" />
                          </div>
                          <div>
                            <p className="text-gray-900 font-medium text-sm">
                              {q.subject} — Ch {q.chapterStart}–{q.chapterEnd}
                            </p>
                            <p className="text-xs text-gray-500 mt-1">
                              {formatQuizType(q.quizType)} · {q.questionCount} questions · {date}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-3 shrink-0">
                          {attempt ? (
                            <>
                              <div className="text-right">
                                <p className={`font-bold text-sm ${scoreColor(attempt.percentage)}`}>
                                  {attempt.score}/{attempt.total}
                                </p>
                                <p className="text-xs text-gray-500">{attempt.percentage}%</p>
                              </div>
                              <button
                                onClick={() => handleViewQuizResult(q.id)}
                                className="text-xs text-teal-400 border border-teal-500/40 bg-teal-900/20 px-3 py-1.5 rounded-lg hover:bg-teal-900/30 font-medium transition-colors"
                              >
                                View Details
                              </button>
                            </>
                          ) : (
                            <span className="text-xs text-amber-500 bg-amber-900/20 border border-amber-700/40 px-3 py-1.5 rounded-lg font-medium">
                              Not submitted
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
            </>
          )}
        </div>
      )}

      {/* ── Materials Tab ── */}
      {tab === 'materials' && (
        <div className="space-y-6">
          <div className="flex items-center gap-3">
            <label className="text-sm text-gray-400">Subject</label>
            <select
              value={materialSubject}
              onChange={(e) => setMaterialSubject(e.target.value)}
              className="bg-gray-800 border border-gray-700 text-white rounded-lg px-3 py-2 text-sm"
            >
              {SUBJECTS.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
            {materials.readyForQuiz ? (
              <span className="text-xs text-emerald-400 flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" /> Ready for quiz
              </span>
            ) : (
              <span className="text-xs text-amber-400">Upload materials to improve quiz quality</span>
            )}
          </div>

          {/* Upload form */}
          <div className="bg-white border border-gray-200 rounded-xl p-6">
            <h2 className="text-gray-900 font-semibold mb-4 flex items-center gap-2">
              <Upload className="w-4 h-4 text-teal-400" /> Upload Material
            </h2>
            <div className="flex flex-wrap gap-3 mb-4">
              {(['past-paper', 'handout', 'textbook'] as const).map((t) => (
                <button
                  key={t}
                  onClick={() => setUploadType(t)}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                    uploadType === t
                      ? 'bg-gradient-to-r from-blue-600 to-teal-500 text-white'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  {t === 'past-paper' ? 'Past Paper' : t === 'handout' ? 'Handout / Notes' : 'Textbooks'}
                </button>
              ))}
            </div>
            {uploadType === 'textbook' ? (
              <TextbookUploadPanel
                variant="student"
                subject={materialSubject}
                lockSubject
                defaultLevel={studentLevel}
                defaultClass={studentClass}
                onSuccess={() => loadMaterials(materialSubject)}
              />
            ) : (
            <form onSubmit={handleUpload} className="space-y-3">
              <input
                type="file"
                accept={uploadType === 'past-paper' ? '.pdf,image/*' : '.pdf,.doc,.docx'}
                onChange={(e) => setUploadFile(e.target.files?.[0] || null)}
                className="block w-full text-sm text-gray-400 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-blue-600 file:text-white hover:file:bg-blue-700"
              />
              <button
                type="submit"
                disabled={uploading}
                className="flex items-center gap-2 bg-gradient-to-r from-blue-600 to-teal-500 hover:opacity-90 disabled:opacity-50 text-white px-5 py-2.5 rounded-lg text-sm font-medium transition-opacity"
              >
                {uploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
                Upload
              </button>
              {uploadMsg && <p className="text-sm text-emerald-400">{uploadMsg}</p>}
            </form>
            )}
          </div>

          {/* Lists */}
          <div className="grid md:grid-cols-3 gap-4">
            <div className="bg-white border border-gray-200 rounded-xl p-5">
              <h3 className="text-gray-900 font-medium mb-3 flex items-center gap-2">
                <FileStack className="w-4 h-4 text-blue-400" /> Past Papers ({materials.pastPapers.length})
              </h3>
              {materials.pastPapers.length === 0 ? (
                <p className="text-sm text-gray-500">No past papers yet</p>
              ) : (
                <ul className="space-y-2">
                  {materials.pastPapers.map((p) => (
                    <li key={p.id} className="flex items-center justify-between text-sm gap-2">
                      <span className="text-gray-300 truncate">{p.fileName}</span>
                      <div className="flex items-center gap-2 shrink-0">
                        {p.extractionMethod && (
                          <ExtractionMethodBadge method={p.extractionMethod} compact />
                        )}
                        {p.extractionStatus === 'pending_review' && (
                          <Link href={`/dashboard/past-papers/${p.id}/review`} className="text-teal-400 text-xs hover:underline">
                            Review
                          </Link>
                        )}
                        <span className={`text-xs px-2 py-0.5 rounded-full ${
                          p.extractionStatus === 'indexed' || p.processed
                            ? 'bg-emerald-900/50 text-emerald-400'
                            : p.extractionStatus === 'pending_review'
                            ? 'bg-amber-900/50 text-amber-400'
                            : 'bg-amber-900/50 text-amber-400'
                        }`}>
                          {p.extractionStatus === 'indexed' ? 'Indexed' :
                           p.extractionStatus === 'pending_review' ? 'Review' :
                           p.processed ? 'Ready' : 'Processing'}
                        </span>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
            <div className="bg-white border border-gray-200 rounded-xl p-5">
              <h3 className="text-gray-900 font-medium mb-3 flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-emerald-400" /> Textbooks ({textbooks.length})
              </h3>
              {textbooks.length === 0 ? (
                <p className="text-sm text-gray-500">No textbooks yet</p>
              ) : (
                <ul className="space-y-2">
                  {textbooks.map((d) => (
                    <li key={d.id} className="flex items-center justify-between text-sm gap-2">
                      <div className="min-w-0">
                        <span className="text-gray-300 truncate block">{d.fileName}</span>
                        {d.chapterNumber && (
                          <span className="text-xs text-gray-500">
                            Ch {d.chapterNumber}{d.chapterName ? `: ${d.chapterName}` : ''}
                          </span>
                        )}
                      </div>
                      <span className={`text-xs px-2 py-0.5 rounded-full shrink-0 ${d.processed ? 'bg-emerald-900/50 text-emerald-400' : 'bg-amber-900/50 text-amber-400'}`}>
                        {d.processed ? 'Ready' : 'Processing'}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
            <div className="bg-white border border-gray-200 rounded-xl p-5">
              <h3 className="text-gray-900 font-medium mb-3 flex items-center gap-2">
                <FileText className="w-4 h-4 text-blue-400" /> Handouts ({handouts.length})
              </h3>
              {handouts.length === 0 ? (
                <p className="text-sm text-gray-500">No handouts yet</p>
              ) : (
                <ul className="space-y-2">
                  {handouts.map((d) => (
                    <li key={d.id} className="flex items-center justify-between text-sm">
                      <span className="text-gray-300 truncate">{d.fileName}</span>
                      <span className={`text-xs px-2 py-0.5 rounded-full ${d.processed ? 'bg-emerald-900/50 text-emerald-400' : 'bg-amber-900/50 text-amber-400'}`}>
                        {d.processed ? 'Ready' : 'Processing'}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ── Quiz Tab ── */}
      {tab === 'quiz' && (
        <div className="space-y-6">
          {!activeQuiz ? (
            <>
              <PatternCoveragePanel
                subject={quizSubject}
                chapterStart={chapterStart}
                chapterEnd={chapterEnd}
                mode={quizMode}
                pastPapersHref="/dashboard/exam-genie?tab=materials"
              />
              <div className="bg-white border border-gray-200 rounded-xl p-6 space-y-4">
                  <h2 className="text-gray-900 font-semibold flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-teal-400" /> Generate Quiz
                  </h2>
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label className="text-xs text-gray-400 block mb-1">Subject</label>
                      <select value={quizSubject} onChange={(e) => setQuizSubject(e.target.value)}
                        className="w-full bg-gray-800 border border-gray-700 text-white rounded-lg px-3 py-2 text-sm">
                        {SUBJECTS.map((s) => <option key={s} value={s}>{s}</option>)}
                      </select>
                    </div>
                    <div>
                      <label className="text-xs text-gray-400 block mb-1">Mode</label>
                      <select value={quizMode} onChange={(e) => setQuizMode(e.target.value)}
                        className="w-full bg-gray-800 border border-gray-700 text-white rounded-lg px-3 py-2 text-sm">
                        <option value="smart">Smart (balanced)</option>
                        <option value="prediction">Prediction (exam prep)</option>
                        <option value="normal">Normal (all topics)</option>
                      </select>
                    </div>
                    <div className="sm:col-span-2">
                      <label className="text-xs text-gray-400 block mb-1">Paper Pattern (optional)</label>
                      <select
                        value={selectedPatternId}
                        onChange={(e) => setSelectedPatternId(e.target.value)}
                        className="w-full bg-gray-800 border border-gray-700 text-white rounded-lg px-3 py-2 text-sm"
                      >
                        <option value="">None — custom quiz settings</option>
                        {availablePatterns.map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.name} ({p.totalMarks} marks{p.duration ? ` · ${p.duration} min` : ''})
                            {p.source === 'builtin' ? ' · board template' : p.source === 'teacher' ? ' · from teacher' : ''}
                          </option>
                        ))}
                      </select>
                      {usingPattern && selectedPattern && (
                        <div className="mt-2 p-3 rounded-lg bg-teal-900/20 border border-teal-700/40 text-xs text-teal-100">
                          <p className="font-medium">{selectedPattern.name} — {patternQuestionTotal} questions</p>
                          <ul className="mt-1 space-y-0.5 opacity-90">
                            {selectedPattern.sections?.slice(0, 4).map((s: any, i: number) => (
                              <li key={i}>
                                {s.name}: {s.numberOfQuestions} × {s.questionType}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                    <div>
                      <label className="text-xs text-gray-400 block mb-1">Quiz Format</label>
                      <select value={quizType} onChange={(e) => setQuizType(e.target.value as any)}
                        disabled={usingPattern}
                        className="w-full bg-gray-800 border border-gray-700 text-white rounded-lg px-3 py-2 text-sm disabled:opacity-50">
                        <option value="mcq">MCQ Quiz</option>
                        <option value="short">Short Questions</option>
                        <option value="long">Long Questions</option>
                        <option value="mcq_short">MCQ + Short</option>
                        <option value="mcq_long">MCQ + Long</option>
                        <option value="short_long">Short + Long</option>
                        <option value="all">All Types (MCQ + Short + Long)</option>
                      </select>
                    </div>
                    <div>
                      <label className="text-xs text-gray-400 block mb-1">Chapter Start</label>
                      <input type="number" min={1} max={20} value={chapterStart}
                        onChange={(e) => setChapterStart(parseInt(e.target.value))}
                        className="w-full bg-gray-800 border border-gray-700 text-white rounded-lg px-3 py-2 text-sm" />
                    </div>
                    <div>
                      <label className="text-xs text-gray-400 block mb-1">Chapter End</label>
                      <input type="number" min={1} max={20} value={chapterEnd}
                        onChange={(e) => setChapterEnd(parseInt(e.target.value))}
                        className="w-full bg-gray-800 border border-gray-700 text-white rounded-lg px-3 py-2 text-sm" />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="text-xs text-gray-400 block mb-1">
                        Questions: {usingPattern ? patternQuestionTotal : questionCount}
                        {usingPattern && ' (from pattern)'}
                      </label>
                      <input type="range" min={5} max={20} value={questionCount}
                        disabled={usingPattern}
                        onChange={(e) => setQuestionCount(parseInt(e.target.value))}
                        className="w-full accent-teal-500 disabled:opacity-40" />
                    </div>
                    <div className="sm:col-span-2 bg-gray-900/40 border border-gray-700/60 rounded-lg p-3">
                      <label className="text-xs text-gray-300 block mb-2">Choose your documents/papers for this quiz (optional)</label>
                      <div className="grid sm:grid-cols-2 gap-3">
                        <div>
                          <p className="text-xs text-gray-500 mb-2">Handouts</p>
                          <div className="space-y-1 max-h-28 overflow-auto pr-1">
                            {materials.documents.filter((d) => d.processed).length === 0 ? (
                              <p className="text-xs text-gray-600">No ready handouts</p>
                            ) : (
                              materials.documents.filter((d) => d.processed).map((d) => (
                                <label key={d.id} className="flex items-center gap-2 text-xs text-gray-300">
                                  <input
                                    type="checkbox"
                                    checked={selectedDocumentIds.includes(d.id)}
                                    onChange={(e) => {
                                      setSelectedDocumentIds((prev) =>
                                        e.target.checked ? [...prev, d.id] : prev.filter((id) => id !== d.id),
                                      );
                                    }}
                                  />
                                  <span className="truncate">{d.fileName}</span>
                                </label>
                              ))
                            )}
                          </div>
                        </div>
                        <div>
                          <p className="text-xs text-gray-500 mb-2">Past Papers</p>
                          <div className="space-y-1 max-h-28 overflow-auto pr-1">
                            {materials.pastPapers.filter((p) => p.extractionStatus === 'indexed' || p.processed).length === 0 ? (
                              <p className="text-xs text-gray-600">No indexed past papers</p>
                            ) : (
                              materials.pastPapers
                                .filter((p) => p.extractionStatus === 'indexed' || p.processed)
                                .map((p) => (
                                  <label key={p.id} className="flex items-center gap-2 text-xs text-gray-300">
                                    <input
                                      type="checkbox"
                                      checked={selectedPastPaperIds.includes(p.id)}
                                      onChange={(e) => {
                                        setSelectedPastPaperIds((prev) =>
                                          e.target.checked ? [...prev, p.id] : prev.filter((id) => id !== p.id),
                                        );
                                      }}
                                    />
                                    <span className="truncate">{p.fileName}</span>
                                  </label>
                                ))
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                  <button onClick={handleGenerateQuiz} disabled={generating}
                    className="flex items-center gap-2 bg-gradient-to-r from-blue-600 to-teal-500 hover:opacity-90 disabled:opacity-50 text-white px-6 py-3 rounded-lg font-medium transition-opacity">
                    {generating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                    {generating ? 'Generating...' : 'Generate Quiz'}
                  </button>
                </div>
            </>
          ) : (
            /* Active quiz */
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-white font-semibold">{activeQuiz.subject} — Ch {activeQuiz.chapterStart}–{activeQuiz.chapterEnd}</h2>
                  {activeQuiz.sourceSummary?.usedFallback && (
                    <p className="text-xs text-amber-400 mt-1">Generated from curriculum knowledge — upload materials for better accuracy</p>
                  )}
                </div>
                <span className="text-sm text-gray-400">{Object.keys(answers).length}/{activeQuiz.questions.length} answered</span>
              </div>

              {activeQuiz.paperPattern ? (
                <PatternStructuredQuiz
                  paperPattern={activeQuiz.paperPattern}
                  answers={answers}
                  onAnswerChange={(questionId, value) =>
                    setAnswers((prev) => ({ ...prev, [questionId]: value }))
                  }
                  disabled={submitting}
                />
              ) : (
                activeQuiz.questions.map((q) => (
                  <div key={q.id} className="bg-white border border-gray-200 rounded-xl p-5">
                    <div className="flex items-start gap-2 mb-3">
                      <span className="text-teal-400 font-bold text-sm shrink-0">Q{q.orderIndex}</span>
                      <div>
                        <p className="text-white text-sm leading-relaxed">{q.questionText}</p>
                        {q.topicTag && <p className="text-xs text-gray-500 mt-1">{q.topicTag}</p>}
                      </div>
                    </div>
                    {q.questionType === 'mcq' ? (
                      <div className="grid sm:grid-cols-2 gap-2">
                        {Object.entries(q.options).map(([key, val]) => (
                          <button
                            key={key}
                            onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: key }))}
                            className={`text-left px-4 py-2.5 rounded-lg text-sm border transition-colors ${
                              answers[q.id] === key
                                ? 'border-teal-500 bg-teal-900/30 text-gray-900'
                                : 'border-gray-200 text-gray-700 hover:border-teal-500/40 hover:bg-gray-50'
                            }`}
                          >
                            <span className="font-medium mr-2">{key}.</span>{val}
                          </button>
                        ))}
                      </div>
                    ) : (
                      <div className="space-y-2">
                        <textarea
                          rows={q.questionType === 'long' ? 3 : 2}
                          value={answers[q.id] || ''}
                          onChange={(e) => setAnswers((prev) => ({ ...prev, [q.id]: e.target.value }))}
                          placeholder={q.questionType === 'long' ? 'Write detailed answer...' : 'Write short answer...'}
                          className="w-full bg-gray-900 border border-gray-700 text-gray-200 rounded-lg px-3 py-2 text-sm"
                        />
                        {q.answerGuideline && (
                          <p className="text-xs text-gray-500">Hint: {q.answerGuideline}</p>
                        )}
                      </div>
                    )}
                  </div>
                ))
              )}

              <button onClick={handleSubmitQuiz} disabled={submitting}
                className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-blue-600 to-teal-500 hover:opacity-90 disabled:opacity-50 text-white py-3 rounded-xl font-semibold transition-opacity">
                {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <ChevronRight className="w-4 h-4" />}
                Submit Quiz
              </button>
            </div>
          )}
        </div>
      )}

      {/* ── Predictions Tab ── */}
      {tab === 'predictions' && (
        <div className="space-y-6">
          <PatternCoveragePanel
            subject={predSubject}
            chapterStart={predChapterStart}
            chapterEnd={predChapterEnd}
            mode="prediction"
            pastPapersHref="/dashboard/exam-genie?tab=materials"
          />
          <div className="bg-white border border-gray-200 rounded-xl p-6">
            <h2 className="text-gray-900 font-semibold mb-4 flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-teal-400" /> Likely Exam Topics
            </h2>
            <div className="grid sm:grid-cols-3 gap-4 mb-4">
              <div>
                <label className="text-xs text-gray-400 block mb-1">Subject</label>
                <select value={predSubject} onChange={(e) => setPredSubject(e.target.value)}
                  className="w-full bg-gray-800 border border-gray-700 text-white rounded-lg px-3 py-2 text-sm">
                  {SUBJECTS.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
              <div>
                <label className="text-xs text-gray-400 block mb-1">Ch From</label>
                <input type="number" min={1} value={predChapterStart}
                  onChange={(e) => setPredChapterStart(parseInt(e.target.value))}
                  className="w-full bg-gray-800 border border-gray-700 text-white rounded-lg px-3 py-2 text-sm" />
              </div>
              <div>
                <label className="text-xs text-gray-400 block mb-1">Ch To</label>
                <input type="number" min={1} value={predChapterEnd}
                  onChange={(e) => setPredChapterEnd(parseInt(e.target.value))}
                  className="w-full bg-gray-800 border border-gray-700 text-white rounded-lg px-3 py-2 text-sm" />
              </div>
            </div>
            <button onClick={loadPredictions} disabled={loadingPred}
              className="flex items-center gap-2 bg-gradient-to-r from-blue-600 to-teal-500 hover:opacity-90 disabled:opacity-50 text-white px-5 py-2.5 rounded-lg text-sm font-medium transition-opacity">
              {loadingPred ? <Loader2 className="w-4 h-4 animate-spin" /> : <BookOpen className="w-4 h-4" />}
              Analyze Patterns
            </button>
          </div>

          {predictions && (
            <>
              <p className="text-sm text-gray-500">{predictions.message}</p>
              {predictions.marksPatternHint && (
                <div className="flex gap-4 text-sm">
                  {['mcq', 'short', 'long'].map((k) => (
                    <span key={k} className="text-gray-300 capitalize">
                      {k}: <span className="text-teal-400 font-medium">{predictions.marksPatternHint[k]} marks</span>
                    </span>
                  ))}
                </div>
              )}
              {predictions.highChanceTopics?.length === 0 ? (
                <div className="bg-white border border-gray-200 rounded-xl p-8">
                  <div className="text-center max-w-lg mx-auto">
                    <AlertTriangle className="w-10 h-10 text-amber-500 mx-auto mb-3" />
                    <p className="text-gray-700 font-medium">No predictions for this range</p>
                    <p className="text-sm text-gray-500 mt-2">{predictions.message}</p>
                    {predictions.coverage?.guidance?.actions?.length > 0 && (
                      <div className="flex flex-wrap justify-center gap-2 mt-4">
                        {predictions.coverage.guidance.actions.map((a: any) => (
                          <Link
                            key={a.label}
                            href={a.href || '/dashboard/exam-genie?tab=materials'}
                            className="text-sm font-medium text-teal-600 hover:text-teal-500"
                          >
                            {a.label} →
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                <div className="grid gap-3">
                  {predictions.highChanceTopics.map((t: any, i: number) => (
                    <div key={i} className="bg-white border border-gray-200 rounded-xl p-5">
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <h3 className="text-gray-900 font-medium">{t.concept}</h3>
                          <p className="text-xs text-gray-500 mt-0.5">{t.method}</p>
                        </div>
                        <div className="text-right shrink-0">
                          <div className="text-teal-400 font-bold text-sm">{Math.round(t.priorityScore)}</div>
                          <div className="text-xs text-gray-500">priority</div>
                        </div>
                      </div>
                      <div className="flex gap-3 mt-2 text-xs">
                        <span className={`px-2 py-0.5 rounded-full ${
                          t.trend === 'RISING' ? 'bg-emerald-900/50 text-emerald-400' :
                          t.trend === 'DECLINING' ? 'bg-red-900/50 text-red-400' :
                          'bg-gray-700 text-gray-400'
                        }`}>{t.trend}</span>
                        <span className="text-gray-500">Freq: {t.frequency}</span>
                      </div>
                      {t.sampleQuestions?.length > 0 && (
                        <p className="text-xs text-gray-400 mt-2 italic truncate">
                          e.g. {t.sampleQuestions[0]}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
}
