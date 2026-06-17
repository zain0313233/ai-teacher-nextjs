'use client';

import { useEffect, useState } from 'react';
import {
  BarChart3,
  Loader2,
  Target,
  TrendingUp,
  TrendingDown,
  Minus,
} from 'lucide-react';
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { api } from '@/lib/api';

const strengthStyles: Record<string, { label: string; className: string; icon: typeof TrendingUp }> = {
  strong: { label: 'Strong', className: 'bg-emerald-50 text-emerald-700 border-emerald-200', icon: TrendingUp },
  moderate: { label: 'Moderate', className: 'bg-blue-50 text-blue-700 border-blue-200', icon: Minus },
  weak: { label: 'Needs work', className: 'bg-amber-50 text-amber-700 border-amber-200', icon: TrendingDown },
};

export default function StudentSubjectAnalytics() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      try {
        const res = await api.getExamGenieAnalytics();
        if (!cancelled) setData(res);
      } catch (e) {
        console.error(e);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center py-10">
        <Loader2 className="w-6 h-6 animate-spin text-teal-500" />
      </div>
    );
  }

  if (!data?.subjects?.length) {
    return (
      <div className="bg-white border border-gray-200 rounded-xl p-5">
        <h2 className="text-gray-900 font-semibold flex items-center gap-2 mb-2">
          <BarChart3 className="w-4 h-4 text-teal-500" /> Subject analytics
        </h2>
        <p className="text-sm text-gray-500">
          {data?.overall?.message || 'Complete quizzes to unlock subject-wise strength and weakness insights.'}
        </p>
      </div>
    );
  }

  const scoreTrend = (data.scoreTrend || []).map((row: any, i: number) => ({
    name: `#${i + 1}`,
    score: row.score,
    subject: row.subject,
  }));

  return (
    <div className="space-y-4">
      {data.overall && (
        <div className="bg-gradient-to-r from-teal-50 to-blue-50 border border-teal-100 rounded-xl p-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="text-gray-900 font-semibold flex items-center gap-2">
                <Target className="w-4 h-4 text-teal-600" /> My progress
              </h2>
              <p className="text-sm text-gray-600 mt-1">{data.overall.message}</p>
            </div>
            <div className="text-right">
              <p className="text-2xl font-bold text-gray-900">
                {data.overall.avgScore != null ? `${data.overall.avgScore}%` : '—'}
              </p>
              <p className="text-xs text-gray-500">
                {data.overall.totalAttempts} attempts · benchmark {data.overall.benchmarkTarget}%
              </p>
            </div>
          </div>
        </div>
      )}

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {data.subjects.map((s: any) => {
          const style = strengthStyles[s.strength] || strengthStyles.moderate;
          const Icon = style.icon;
          return (
            <div
              key={s.subject}
              className="bg-white border border-gray-200 rounded-xl p-4 hover:border-teal-200 transition-colors"
            >
              <div className="flex items-start justify-between gap-2 mb-2">
                <p className="font-semibold text-gray-900">{s.subject}</p>
                <span className={`text-xs font-medium px-2 py-0.5 rounded-full border flex items-center gap-1 ${style.className}`}>
                  <Icon className="w-3 h-3" />
                  {style.label}
                </span>
              </div>
              <p className="text-2xl font-bold text-gray-900">{s.avgScore}%</p>
              <p className="text-xs text-gray-500 mt-1">
                {s.attemptCount} quiz{s.attemptCount !== 1 ? 'zes' : ''} · best {s.bestScore}%
              </p>
              {s.vsBenchmark != null && (
                <p className={`text-xs mt-2 font-medium ${s.vsBenchmark >= 0 ? 'text-emerald-600' : 'text-amber-600'}`}>
                  {s.vsBenchmark >= 0 ? '+' : ''}
                  {s.vsBenchmark}% vs board benchmark
                </p>
              )}
              {s.weakTopics?.length > 0 && (
                <ul className="mt-3 pt-3 border-t border-gray-100 space-y-1">
                  {s.weakTopics.map((t: any, i: number) => (
                    <li key={i} className="text-xs text-amber-800">
                      {t.topic} · {t.wrongCount} missed
                    </li>
                  ))}
                </ul>
              )}
            </div>
          );
        })}
      </div>

      {scoreTrend.length > 1 && (
        <div className="bg-white border border-gray-200 rounded-xl p-5">
          <h3 className="text-gray-900 font-semibold mb-4">Recent score trend</h3>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={scoreTrend} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} />
                <Tooltip
                  formatter={(v: number) => [`${v}%`, 'Score']}
                  labelFormatter={(_, payload) => {
                    const row = payload?.[0]?.payload;
                    return row?.subject ? `${row.name} · ${row.subject}` : row?.name;
                  }}
                />
                <Line type="monotone" dataKey="score" stroke="#0d9488" strokeWidth={2} dot={{ r: 3 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}
    </div>
  );
}
