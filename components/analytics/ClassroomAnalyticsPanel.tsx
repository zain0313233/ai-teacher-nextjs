'use client';

import { useEffect, useState } from 'react';
import {
  BarChart3,
  Loader2,
  Target,
  TrendingUp,
  AlertTriangle,
  Users,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { api } from '@/lib/api';

type Props = {
  classroomId: string;
};

export default function ClassroomAnalyticsPanel({ classroomId }: Props) {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      try {
        const res = await api.getClassroomAnalytics(classroomId);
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
  }, [classroomId]);

  if (loading) {
    return (
      <div className="flex justify-center py-16">
        <Loader2 className="w-8 h-8 animate-spin text-emerald-500" />
      </div>
    );
  }

  if (!data?.summary) {
    return (
      <div className="bg-white rounded-xl border border-gray-200 text-center py-16">
        <BarChart3 className="w-12 h-12 text-gray-300 mx-auto mb-3" />
        <p className="text-gray-600 font-medium">No analytics yet</p>
        <p className="text-gray-500 text-sm mt-1">Assign quizzes and collect submissions to see trends</p>
      </div>
    );
  }

  const assignmentChartData = (data.assignmentTrend || []).map((a: any) => ({
    name: a.title.length > 18 ? `${a.title.slice(0, 18)}…` : a.title,
    fullTitle: a.title,
    avgScore: a.avgScore ?? 0,
    submissionRate: a.submissionRate,
  }));

  const monthlyChartData = (data.monthlyTrend || []).map((m: any) => ({
    month: m.month,
    avgScore: m.avgScore,
    attempts: m.attemptCount,
  }));

  const benchmark = data.boardBenchmark;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <div className="w-10 h-10 bg-emerald-500 rounded-xl flex items-center justify-center mb-3">
            <Users className="w-5 h-5 text-white" />
          </div>
          <p className="text-2xl font-bold text-gray-900">{data.summary.studentCount}</p>
          <p className="text-sm text-gray-600">Students</p>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <div className="w-10 h-10 bg-blue-500 rounded-xl flex items-center justify-center mb-3">
            <BarChart3 className="w-5 h-5 text-white" />
          </div>
          <p className="text-2xl font-bold text-gray-900">{data.summary.totalAssignments}</p>
          <p className="text-sm text-gray-600">Assignments</p>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <div className="w-10 h-10 bg-teal-500 rounded-xl flex items-center justify-center mb-3">
            <Target className="w-5 h-5 text-white" />
          </div>
          <p className="text-2xl font-bold text-gray-900">
            {data.summary.classAvgScore != null ? `${data.summary.classAvgScore}%` : '—'}
          </p>
          <p className="text-sm text-gray-600">Class average</p>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <div className="w-10 h-10 bg-amber-500 rounded-xl flex items-center justify-center mb-3">
            <TrendingUp className="w-5 h-5 text-white" />
          </div>
          <p className="text-2xl font-bold text-gray-900">{data.summary.submissionRate}%</p>
          <p className="text-sm text-gray-600">Overall submission rate</p>
        </div>
      </div>

      {benchmark && (
        <div className="bg-gradient-to-r from-indigo-50 to-blue-50 border border-indigo-100 rounded-xl p-5">
          <h3 className="text-gray-900 font-semibold mb-1">Board benchmark</h3>
          <p className="text-sm text-gray-600 mb-3">{benchmark.message}</p>
          <div className="flex flex-wrap gap-4 text-sm">
            <span className="text-gray-700">
              Target: <strong>{benchmark.targetPercent}%</strong>
            </span>
            {benchmark.classAvgScore != null && (
              <span className="text-gray-700">
                Class avg: <strong>{benchmark.classAvgScore}%</strong>
              </span>
            )}
            {benchmark.delta != null && (
              <span
                className={
                  benchmark.delta >= 0 ? 'text-emerald-700 font-medium' : 'text-amber-700 font-medium'
                }
              >
                {benchmark.delta >= 0 ? '+' : ''}
                {benchmark.delta}% vs benchmark
              </span>
            )}
          </div>
        </div>
      )}

      {assignmentChartData.length > 0 && (
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <h3 className="text-gray-900 font-semibold mb-4">Score & submission by assignment</h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={assignmentChartData} margin={{ top: 8, right: 8, left: 0, bottom: 24 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} angle={-20} textAnchor="end" height={60} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} />
                <Tooltip
                  formatter={(value: number, name: string) => [
                    `${value}${name === 'avgScore' ? '%' : '%'}`,
                    name === 'avgScore' ? 'Avg score' : 'Submission rate',
                  ]}
                  labelFormatter={(_, payload) => payload?.[0]?.payload?.fullTitle || ''}
                />
                <Legend />
                <Bar dataKey="avgScore" name="Avg score" fill="#10b981" radius={[4, 4, 0, 0]} />
                <Bar dataKey="submissionRate" name="Submission rate" fill="#3b82f6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {monthlyChartData.length > 1 && (
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <h3 className="text-gray-900 font-semibold mb-4">Monthly performance trend</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={monthlyChartData} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} />
                <Tooltip formatter={(v: number) => [`${v}%`, 'Avg score']} />
                <Line type="monotone" dataKey="avgScore" stroke="#0d9488" strokeWidth={2} dot={{ r: 4 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {data.weakTopics?.length > 0 && (
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <h3 className="text-gray-900 font-semibold mb-4 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-500" />
            Class weak topics
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-gray-500 border-b border-gray-200">
                  <th className="py-2 text-left font-medium">Topic</th>
                  <th className="py-2 text-left font-medium">Subject</th>
                  <th className="py-2 text-right font-medium">Missed</th>
                  <th className="py-2 text-right font-medium">Accuracy</th>
                </tr>
              </thead>
              <tbody>
                {data.weakTopics.map((t: any, i: number) => (
                  <tr key={`${t.topic}-${i}`} className="border-b border-gray-100 last:border-0">
                    <td className="py-2.5 text-gray-900">
                      {t.topic}
                      {t.chapterLabel && (
                        <span className="text-gray-400 text-xs ml-1">({t.chapterLabel})</span>
                      )}
                    </td>
                    <td className="py-2.5 text-gray-600">{t.subject}</td>
                    <td className="py-2.5 text-right text-amber-700 font-medium">{t.wrongCount}</td>
                    <td className="py-2.5 text-right text-gray-700">{t.accuracy}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
