'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  Loader2,
  Sparkles,
  Upload,
} from 'lucide-react';
import { api } from '@/lib/api';
import { qualityStyle } from '@/lib/pattern/extractionMethod';
import ExtractionMethodBadge from './ExtractionMethodBadge';

export interface PatternCoverageData {
  subject: string;
  chapters: number[];
  mode: string;
  patternCount: number;
  rawPatternCount?: number;
  patternsFilteredByMode?: boolean;
  quality: string;
  qualityLabel: string;
  qualityScore: number;
  isReadyForPrediction: boolean;
  papers: {
    total: number;
    indexed: number;
    pendingReview: number;
    extracting: number;
    failed: number;
  };
  chapterQuestions: number;
  extractionMethods: Record<string, number>;
  guidance: {
    title: string;
    message: string;
    actions: Array<{ label: string; href: string }>;
  };
}

interface Props {
  subject: string;
  chapterStart: number;
  chapterEnd: number;
  mode?: string;
  pastPapersHref?: string;
  compact?: boolean;
}

function chapterRange(start: number, end: number) {
  const from = Math.min(start, end);
  const to = Math.max(start, end);
  const chapters: number[] = [];
  for (let i = from; i <= to; i++) chapters.push(i);
  return chapters;
}

export default function PatternCoveragePanel({
  subject,
  chapterStart,
  chapterEnd,
  mode = 'smart',
  pastPapersHref = '/dashboard/past-papers',
  compact,
}: Props) {
  const [coverage, setCoverage] = useState<PatternCoverageData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      setLoading(true);
      setError('');
      try {
        const chapters = chapterRange(chapterStart, chapterEnd);
        const res = await api.getPatternCoverage(subject, chapters, mode);
        if (!cancelled) setCoverage(res);
      } catch (e: any) {
        if (!cancelled) setError(e.message || 'Failed to load pattern coverage');
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    if (subject && chapterStart >= 1 && chapterEnd >= 1) {
      load();
    }
    return () => {
      cancelled = true;
    };
  }, [subject, chapterStart, chapterEnd, mode]);

  if (loading) {
    return (
      <div className="bg-white border border-gray-200 rounded-xl p-4 flex items-center gap-3">
        <Loader2 className="w-5 h-5 animate-spin text-teal-500 shrink-0" />
        <p className="text-sm text-gray-500">Checking pattern coverage for {subject}…</p>
      </div>
    );
  }

  if (error || !coverage) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-xl p-4 text-sm text-red-700">
        {error || 'Could not load pattern coverage'}
      </div>
    );
  }

  const style = qualityStyle(coverage.quality);
  const chapterLabel =
    chapterStart === chapterEnd
      ? `Chapter ${chapterStart}`
      : `Chapters ${Math.min(chapterStart, chapterEnd)}–${Math.max(chapterStart, chapterEnd)}`;

  if (compact) {
    return (
      <div className={`rounded-xl border p-4 ${style.bg}`}>
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className={`text-sm font-semibold ${style.text}`}>{coverage.qualityLabel}</p>
            <p className="text-xs text-gray-600 mt-0.5">
              {coverage.patternCount} pattern(s) · {chapterLabel}
            </p>
          </div>
          {coverage.isReadyForPrediction ? (
            <CheckCircle2 className={`w-5 h-5 ${style.text} shrink-0`} />
          ) : (
            <AlertTriangle className={`w-5 h-5 ${style.text} shrink-0`} />
          )}
        </div>
      </div>
    );
  }

  return (
    <div className={`rounded-xl border p-5 ${style.bg}`}>
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 mb-4">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-lg bg-white/80 flex items-center justify-center shrink-0">
            {coverage.isReadyForPrediction ? (
              <Sparkles className={`w-5 h-5 ${style.text}`} />
            ) : (
              <AlertTriangle className={`w-5 h-5 ${style.text}`} />
            )}
          </div>
          <div>
            <h3 className="text-sm font-semibold text-gray-900">
              Pattern coverage — {subject} ({chapterLabel})
            </h3>
            <p className={`text-sm font-medium mt-0.5 ${style.text}`}>{coverage.qualityLabel}</p>
          </div>
        </div>
        <div className="text-right shrink-0">
          <p className="text-2xl font-bold text-gray-900">{coverage.patternCount}</p>
          <p className="text-xs text-gray-500">patterns retrieved</p>
        </div>
      </div>

      <div className="mb-4">
        <div className="flex justify-between text-xs text-gray-600 mb-1.5">
          <span>Data quality score</span>
          <span className="font-medium">{coverage.qualityScore}%</span>
        </div>
        <div className="h-2.5 bg-white/70 rounded-full overflow-hidden border border-gray-200/80">
          <div
            className={`h-full rounded-full transition-all ${style.bar}`}
            style={{ width: `${coverage.qualityScore}%` }}
          />
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-4 text-center">
        {[
          { label: 'Indexed', value: coverage.papers.indexed },
          { label: 'Review', value: coverage.papers.pendingReview },
          { label: 'Processing', value: coverage.papers.extracting },
          { label: 'Ch. questions', value: coverage.chapterQuestions },
        ].map((s) => (
          <div key={s.label} className="bg-white/60 rounded-lg px-2 py-2 border border-gray-200/60">
            <p className="text-lg font-bold text-gray-900">{s.value}</p>
            <p className="text-[10px] uppercase tracking-wide text-gray-500">{s.label}</p>
          </div>
        ))}
      </div>

      {coverage.patternsFilteredByMode && coverage.rawPatternCount != null && (
        <p className="text-xs text-amber-700 bg-amber-100/50 border border-amber-200 rounded-lg px-3 py-2 mb-3">
          {coverage.rawPatternCount} pattern(s) exist in normal mode, but only {coverage.patternCount}{' '}
          match <strong>{mode}</strong> filters. Try Normal mode for broader coverage.
        </p>
      )}

      <div className="bg-white/70 rounded-lg border border-gray-200/80 p-3 mb-3">
        <p className="text-sm font-medium text-gray-900">{coverage.guidance.title}</p>
        <p className="text-xs text-gray-600 mt-1">{coverage.guidance.message}</p>
      </div>

      {Object.keys(coverage.extractionMethods).length > 0 && (
        <div className="flex flex-wrap items-center gap-2 mb-3">
          <span className="text-xs text-gray-500">Extraction methods used:</span>
          {Object.entries(coverage.extractionMethods).map(([method, count]) => (
            <span key={method} className="inline-flex items-center gap-1">
              <ExtractionMethodBadge method={method} compact />
              <span className="text-xs text-gray-500">×{count}</span>
            </span>
          ))}
        </div>
      )}

      <div className="flex flex-wrap gap-2">
        {coverage.guidance.actions.map((action) => (
          <Link
            key={action.label}
            href={action.href.startsWith('/') ? action.href : pastPapersHref}
            className="inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-lg bg-white border border-gray-200 text-gray-700 hover:border-teal-400 hover:text-teal-600 transition-colors"
          >
            <Upload className="w-3.5 h-3.5" />
            {action.label}
          </Link>
        ))}
        <Link
          href={pastPapersHref}
          className="inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-lg bg-gradient-to-r from-blue-600 to-teal-500 text-white hover:opacity-90"
        >
          <BookOpen className="w-3.5 h-3.5" />
          Manage past papers
        </Link>
      </div>
    </div>
  );
}
