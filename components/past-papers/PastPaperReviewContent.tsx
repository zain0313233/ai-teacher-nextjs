'use client';

import ExtractionMethodBadge from '@/components/pattern/ExtractionMethodBadge';

import { useEffect, useState, useCallback } from 'react';
import { useParams, useRouter, usePathname } from 'next/navigation';
import Link from 'next/link';
import {
  CheckCircle2, XCircle, Loader2, RefreshCw, ArrowLeft, Download,
} from 'lucide-react';
import { api } from '@/lib/api';

type Tab = 'structured' | 'english' | 'raw';

interface Question {
  question_number?: string | number;
  question_text: string;
  question_text_ur?: string;
  type?: string;
  marks?: number;
  options?: Record<string, string>;
}

export function PastPaperReviewContent() {
  const params = useParams();
  const router = useRouter();
  const pathname = usePathname();
  const id = params.id as string;

  const isTeacherPortal = pathname.startsWith('/teacher');
  const backHref = isTeacherPortal ? '/teacher/past-papers' : '/dashboard/exam-genie';
  const backLabel = isTeacherPortal ? 'Back to Past Papers' : 'Back to ExamGenie';

  const [loading, setLoading] = useState(true);
  const [paper, setPaper] = useState<any>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [summary, setSummary] = useState<any>(null);
  const [tab, setTab] = useState<Tab>('structured');
  const [actionLoading, setActionLoading] = useState('');
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    try {
      setError('');
      const res = await api.getPastPaperExtraction(id);
      setPaper(res.pastPaper);
      setQuestions(res.questions || []);
      setSummary(res.summary);
    } catch (e: any) {
      setError(e.message || 'Failed to load extraction');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    load();
    const interval = setInterval(() => {
      if (paper?.extractionStatus === 'extracting' || paper?.extractionStatus === 'uploaded') {
        load();
      }
    }, 5000);
    return () => clearInterval(interval);
  }, [load, paper?.extractionStatus]);

  const handleApprove = async () => {
    if (!confirm(`Approve and index ${questions.length} questions to your library?`)) return;
    setActionLoading('approve');
    try {
      await api.approvePastPaper(id);
      router.push(backHref);
    } catch (e: any) {
      const msg = e.message || 'Approval failed';
      alert(msg);
      if (msg.includes('log in again') || msg === 'Unauthorized') {
        router.push('/login');
      }
    } finally {
      setActionLoading('');
    }
  };

  const handleReject = async () => {
    if (!confirm('Reject this extraction? You can re-extract later.')) return;
    setActionLoading('reject');
    try {
      await api.rejectPastPaper(id);
      router.push(backHref);
    } catch (e: any) {
      alert(e.message || 'Reject failed');
    } finally {
      setActionLoading('');
    }
  };

  const handleReExtract = async (method?: string) => {
    setActionLoading('extract');
    try {
      await api.extractPastPaper(id, method);
      setLoading(true);
      setTimeout(load, 2000);
    } catch (e: any) {
      alert(e.message || 'Re-extract failed');
    } finally {
      setActionLoading('');
    }
  };

  const downloadJson = () => {
    const blob = new Blob([JSON.stringify({ paper, questions, summary }, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${paper?.fileName || 'past-paper'}-extracted.json`;
    a.click();
  };

  const statusBadge = (status: string) => {
    const map: Record<string, string> = {
      uploaded: 'bg-gray-100 text-gray-700',
      extracting: 'bg-blue-100 text-blue-800',
      pending_review: 'bg-amber-100 text-amber-800',
      approved: 'bg-indigo-100 text-indigo-800',
      indexed: 'bg-green-100 text-green-800',
      failed: 'bg-red-100 text-red-800',
    };
    return map[status] || 'bg-gray-100 text-gray-700';
  };

  if (loading && !paper) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-5xl">
      <Link href={backHref} className="inline-flex items-center gap-2 text-sm text-gray-600 hover:text-gray-900 mb-6">
        <ArrowLeft className="w-4 h-4" /> {backLabel}
      </Link>

      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Review Extraction</h1>
        <p className="text-gray-600 mt-1">{paper?.fileName}</p>
        <div className="flex flex-wrap gap-3 mt-3 text-sm">
          <span className={`px-2.5 py-1 rounded-full font-medium ${statusBadge(paper?.extractionStatus)}`}>
            {paper?.extractionStatus?.replace('_', ' ')}
          </span>
          <span className="text-gray-500">{paper?.subject} · Class {paper?.class} · {paper?.year}</span>
          {paper?.extractionMethod && (
            <ExtractionMethodBadge method={paper.extractionMethod} />
          )}
          {summary && (
            <span className="text-gray-700 font-medium">
              {summary.MCQ ?? 0} MCQ · {summary['Short Answer'] ?? 0} Short · {summary.Long ?? 0} Long
            </span>
          )}
        </div>
      </div>

      {error && (
        <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg text-red-800 text-sm">{error}</div>
      )}

      {(paper?.extractionStatus === 'extracting' || paper?.extractionStatus === 'uploaded') && (
        <div className="mb-6 p-6 bg-blue-50 border border-blue-200 rounded-xl flex items-center gap-3">
          <Loader2 className="w-5 h-5 animate-spin text-blue-600" />
          <div>
            <p className="font-medium text-blue-900">Extracting questions…</p>
            <p className="text-sm text-blue-700">Gemini Vision is reading your PDF. This may take 1–3 minutes.</p>
          </div>
        </div>
      )}

      {paper?.extractionStatus === 'failed' && (
        <div className="mb-6 p-6 bg-red-50 border border-red-200 rounded-xl">
          <p className="font-medium text-red-900">Extraction failed</p>
          <p className="text-sm text-red-700 mt-1">Try re-extracting with Tesseract OCR fallback.</p>
          <button
            onClick={() => handleReExtract('tesseract')}
            disabled={!!actionLoading}
            className="mt-3 inline-flex items-center gap-2 bg-red-600 text-white px-4 py-2 rounded-lg text-sm"
          >
            <RefreshCw className="w-4 h-4" /> Re-extract with OCR
          </button>
        </div>
      )}

      {paper?.extractionStatus === 'pending_review' && (
        <>
          <div className="flex gap-2 mb-4 border-b">
            {(['structured', 'english', 'raw'] as Tab[]).map((t) => (
              <button
                key={t}
                onClick={() => setTab(t)}
                className={`px-4 py-2 text-sm font-medium capitalize ${
                  tab === t ? 'border-b-2 border-blue-600 text-blue-600' : 'text-gray-500'
                }`}
              >
                {t}
              </button>
            ))}
          </div>

          <div className="bg-white border rounded-xl p-6 mb-6 max-h-[55vh] overflow-y-auto">
            {tab === 'structured' && (
              <div className="space-y-4">
                {questions.length === 0 ? (
                  <p className="text-gray-500">No questions extracted.</p>
                ) : (
                  questions.map((q, i) => (
                    <div key={i} className="border-b pb-4 last:border-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-xs font-bold text-blue-600 uppercase">{q.type || 'Question'}</span>
                        <span className="text-xs text-gray-400">Q{q.question_number ?? i + 1}</span>
                        {q.marks != null && <span className="text-xs text-gray-400">{q.marks} marks</span>}
                      </div>
                      <p className="text-gray-900 text-sm">{q.question_text}</p>
                      {q.question_text_ur && (
                        <p className="text-gray-500 text-sm mt-1 dir-rtl text-right">{q.question_text_ur}</p>
                      )}
                      {q.options && (
                        <div className="mt-2 grid grid-cols-1 sm:grid-cols-2 gap-1">
                          {Object.entries(q.options).map(([k, v]) => (
                            <p key={k} className="text-xs text-gray-600"><strong>{k}.</strong> {v}</p>
                          ))}
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            )}

            {tab === 'english' && (
              <div className="space-y-3">
                {questions.map((q, i) => (
                  <p key={i} className="text-sm text-gray-800">
                    <strong>{i + 1}.</strong> {q.question_text}
                  </p>
                ))}
              </div>
            )}

            {tab === 'raw' && (
              <pre className="text-xs text-gray-700 whitespace-pre-wrap overflow-x-auto">
                {JSON.stringify({ summary, questions }, null, 2)}
              </pre>
            )}
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              onClick={handleApprove}
              disabled={!!actionLoading || questions.length === 0}
              className="inline-flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white px-5 py-2.5 rounded-lg font-medium disabled:opacity-50"
            >
              {actionLoading === 'approve' ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
              Approve & Index
            </button>
            <button
              onClick={() => handleReExtract()}
              disabled={!!actionLoading}
              className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-lg font-medium"
            >
              {actionLoading === 'extract' ? <Loader2 className="w-4 h-4 animate-spin" /> : <RefreshCw className="w-4 h-4" />}
              Re-extract (Gemini)
            </button>
            <button
              onClick={() => handleReExtract('tesseract')}
              disabled={!!actionLoading}
              className="inline-flex items-center gap-2 bg-gray-600 hover:bg-gray-700 text-white px-5 py-2.5 rounded-lg font-medium"
            >
              <RefreshCw className="w-4 h-4" /> OCR Fallback
            </button>
            <button
              onClick={handleReject}
              disabled={!!actionLoading}
              className="inline-flex items-center gap-2 border border-red-300 text-red-700 px-5 py-2.5 rounded-lg font-medium"
            >
              <XCircle className="w-4 h-4" /> Reject
            </button>
            <button
              onClick={downloadJson}
              className="inline-flex items-center gap-2 border border-gray-300 text-gray-700 px-5 py-2.5 rounded-lg font-medium"
            >
              <Download className="w-4 h-4" /> Download JSON
            </button>
          </div>
        </>
      )}

      {paper?.extractionStatus === 'indexed' && (
        <div className="p-6 bg-green-50 border border-green-200 rounded-xl flex items-start gap-3">
          <CheckCircle2 className="w-6 h-6 text-green-600 shrink-0" />
          <div>
            <p className="font-semibold text-green-900">Indexed successfully</p>
            <p className="text-sm text-green-800 mt-1">
              {paper.questionCount} questions are now in your pattern library.
              {!isTeacherPortal && ' ExamGenie predictions and quizzes can use this paper.'}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
