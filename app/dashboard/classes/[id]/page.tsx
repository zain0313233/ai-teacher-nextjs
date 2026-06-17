'use client';

import { useEffect, useMemo, useState, useCallback } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import {
  ArrowLeft,
  FileStack,
  FileText,
  Sparkles,
  Loader2,
  CheckCircle2,
  Clock,
  AlertTriangle,
  BarChart3,
  BookOpen,
  Target,
  CalendarDays,
  MessageCircle,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { api } from '@/lib/api';

const CHART_TOOLTIP = {
  borderRadius: '8px',
  border: '1px solid #2A2F3E',
  background: '#1A1F2E',
  color: '#e2e8f0',
  boxShadow: '0 4px 6px -1px rgba(0,0,0,0.4)',
};

function AssignmentStatusBadge({ status }: { status: string }) {
  if (status === 'overdue') {
    return (
      <span className="inline-flex items-center gap-1 text-xs font-medium bg-red-900/30 text-red-400 px-2.5 py-1 rounded-full">
        <AlertTriangle className="w-3 h-3" /> Overdue
      </span>
    );
  }
  if (status === 'due_soon') {
    return (
      <span className="inline-flex items-center gap-1 text-xs font-medium bg-amber-900/30 text-amber-400 px-2.5 py-1 rounded-full">
        <Clock className="w-3 h-3" /> Due soon
      </span>
    );
  }
  if (status === 'scheduled') {
    return (
      <span className="inline-flex items-center gap-1 text-xs font-medium bg-violet-900/30 text-violet-400 px-2.5 py-1 rounded-full">
        <CalendarDays className="w-3 h-3" /> Scheduled
      </span>
    );
  }
  if (status === 'submitted') {
    return (
      <span className="inline-flex items-center gap-1 text-xs font-medium bg-emerald-900/30 text-emerald-400 px-2.5 py-1 rounded-full">
        <CheckCircle2 className="w-3 h-3" /> Submitted
      </span>
    );
  }
  return (
    <span className="text-xs font-medium bg-gray-100 text-gray-500 px-2.5 py-1 rounded-full">
      Pending
    </span>
  );
}

function ScoreRing({ percentage }: { percentage: number }) {
  const clamped = Math.min(100, Math.max(0, percentage));
  const color =
    clamped >= 80 ? '#10b981' : clamped >= 60 ? '#60a5fa' : clamped > 0 ? '#f59e0b' : '#6b7280';
  const circumference = 2 * Math.PI * 18;
  const offset = circumference - (clamped / 100) * circumference;

  return (
    <div className="relative w-12 h-12 shrink-0">
      <svg className="w-12 h-12 -rotate-90" viewBox="0 0 44 44">
        <circle cx="22" cy="22" r="18" fill="none" stroke="#2A2F3E" strokeWidth="4" />
        <circle
          cx="22"
          cy="22"
          r="18"
          fill="none"
          stroke={color}
          strokeWidth="4"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
        />
      </svg>
      <span className="absolute inset-0 flex items-center justify-center text-[10px] font-bold text-gray-700">
        {Math.round(clamped)}%
      </span>
    </div>
  );
}

function formatDueDate(dueAt: string) {
  const d = new Date(dueAt);
  const date = d.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
  const time = d.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' });
  return `${date} at ${time}`;
}

export default function StudentClassDetailPage() {
  const params = useParams();
  const id = params.id as string;
  const [classroom, setClassroom] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [assignmentFilter, setAssignmentFilter] = useState<
    'all' | 'pending' | 'overdue' | 'submitted'
  >('all');

  const load = useCallback(async () => {
    try {
      const res = await api.getMyClassroom(id);
      setClassroom(res.classroom);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  const analytics = useMemo(() => {
    const assignments = classroom?.assignments || [];
    const submitted = assignments.filter((a: any) => a.submitted);
    const pending = assignments.filter((a: any) => !a.submitted);
    const overdue = assignments.filter((a: any) => a.isOverdue);
    const withScores = submitted.filter((a: any) => a.latestAttempt?.percentage != null);
    const avgScore =
      withScores.length > 0
        ? Math.round(
            withScores.reduce((acc: number, a: any) => acc + a.latestAttempt.percentage, 0) /
              withScores.length,
          )
        : null;
    const completionRate =
      assignments.length > 0
        ? Math.round((submitted.length / assignments.length) * 100)
        : 0;

    const scoreChart = submitted
      .filter((a: any) => a.latestAttempt?.percentage != null)
      .slice(0, 8)
      .map((a: any, idx: number) => ({
        name: `#${idx + 1}`,
        score: Math.round(a.latestAttempt.percentage),
        title: a.title.length > 20 ? `${a.title.slice(0, 18)}…` : a.title,
      }));

    return {
      submitted: submitted.length,
      pending: pending.length,
      overdue: overdue.length,
      avgScore,
      completionRate,
      scoreChart,
      materialsCount: classroom?.materials?.length || 0,
    };
  }, [classroom]);

  const filteredAssignments = useMemo(() => {
    const list = classroom?.assignments || [];
    if (assignmentFilter === 'all') return list;
    if (assignmentFilter === 'submitted') return list.filter((a: any) => a.submitted);
    if (assignmentFilter === 'overdue') return list.filter((a: any) => a.isOverdue);
    return list.filter((a: any) => !a.submitted);
  }, [classroom, assignmentFilter]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <div className="text-center">
          <Loader2
            className="w-10 h-10 animate-spin mx-auto mb-3"
            style={{ color: '#14B8A6' }}
          />
          <p className="text-gray-500 text-sm">Loading class...</p>
        </div>
      </div>
    );
  }

  if (!classroom) {
    return (
      <div className="bg-white rounded-xl border border-gray-200 p-8 text-center">
        <p className="text-gray-500">Class not found</p>
        <Link
          href="/dashboard/classes"
          className="inline-block mt-4 text-sm text-teal-400 hover:text-teal-300"
        >
          Back to My Classes
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Link
        href="/dashboard/classes"
        className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-gray-300 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" /> Back to My Classes
      </Link>

      <div className="flex flex-wrap items-center justify-end gap-2">
        <Link
          href={`/dashboard/classes/${id}/chat`}
          className="inline-flex items-center gap-2 text-sm font-medium text-white bg-teal-600 hover:bg-teal-500 px-3 py-1.5 rounded-lg shadow-sm"
        >
          <MessageCircle className="w-4 h-4" />
          Class Chat
        </Link>
        <Link
          href="/dashboard/classes?view=calendar"
          className="inline-flex items-center gap-2 text-sm font-medium text-teal-500 hover:text-teal-400 bg-teal-50 border border-teal-200 px-3 py-1.5 rounded-lg"
        >
          <CalendarDays className="w-4 h-4" />
          Assignment calendar
        </Link>
      </div>

      {/* Class Header */}
      <div className="bg-gradient-to-r from-blue-600 via-teal-500 to-emerald-500 rounded-xl p-6 sm:p-8 text-white">
        <p className="text-blue-100 text-sm font-medium">{classroom.subject}</p>
        <h1 className="text-2xl sm:text-3xl font-bold mt-1">{classroom.name}</h1>
        <p className="text-blue-100 text-sm mt-2">
          Teacher: {classroom.teacher?.name}
          {classroom.classGrade ? ` · Grade ${classroom.classGrade}` : ''}
        </p>
        {analytics.pending > 0 && (
          <div className="flex flex-wrap gap-2 mt-4">
            {analytics.overdue > 0 && (
              <span className="inline-flex items-center gap-1 text-xs font-medium bg-red-500/20 text-red-100 px-3 py-1 rounded-full border border-red-400/30">
                <AlertTriangle className="w-3 h-3" />
                {analytics.overdue} overdue
              </span>
            )}
            <span className="text-xs font-medium bg-white/15 text-white px-3 py-1 rounded-full">
              {analytics.pending} to complete
            </span>
          </div>
        )}
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {
            label: 'Completion',
            value: `${analytics.completionRate}%`,
            sub: `${analytics.submitted}/${classroom.assignments?.length || 0} done`,
            icon: Target,
            iconBg: 'bg-emerald-500',
          },
          {
            label: 'Average Score',
            value: analytics.avgScore !== null ? `${analytics.avgScore}%` : '—',
            sub: 'Across submitted',
            icon: BarChart3,
            iconBg: 'bg-blue-500',
          },
          {
            label: 'Pending',
            value: analytics.pending,
            sub: analytics.overdue > 0 ? `${analytics.overdue} overdue` : 'Assignments left',
            icon: Clock,
            iconBg: analytics.overdue > 0 ? 'bg-red-500' : 'bg-amber-500',
          },
          {
            label: 'Materials',
            value: analytics.materialsCount,
            sub: 'Shared by teacher',
            icon: BookOpen,
            iconBg: 'bg-teal-500',
          },
        ].map((stat) => {
          const Icon = stat.icon;
          return (
            <div
              key={stat.label}
              className="bg-white rounded-xl border border-gray-200 p-4 sm:p-5"
            >
              <div className={`${stat.iconBg} w-10 h-10 rounded-xl flex items-center justify-center mb-3`}>
                <Icon className="w-5 h-5 text-white" />
              </div>
              <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
              <p className="text-sm font-medium text-gray-700 mt-0.5">{stat.label}</p>
              <p className="text-xs text-gray-500">{stat.sub}</p>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Assignments */}
        <div className="xl:col-span-2 bg-white rounded-xl border border-gray-200 overflow-hidden">
          <div className="p-5 sm:p-6 border-b border-gray-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-teal-900/30 rounded-lg flex items-center justify-center">
                <Sparkles className="w-5 h-5 text-teal-400" />
              </div>
              <div>
                <h2 className="text-lg font-semibold text-gray-900">Assignments</h2>
                <p className="text-sm text-gray-500">Quizzes assigned by your teacher</p>
              </div>
            </div>
            {classroom.assignments?.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {(
                  [
                    { id: 'all', label: 'All' },
                    { id: 'pending', label: 'Pending' },
                    { id: 'overdue', label: 'Overdue' },
                    { id: 'submitted', label: 'Done' },
                  ] as const
                ).map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setAssignmentFilter(f.id)}
                    className={`text-xs font-medium px-3 py-1.5 rounded-lg transition-colors ${
                      assignmentFilter === f.id
                        ? 'bg-gradient-to-r from-blue-600 to-teal-500 text-white'
                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="p-5 sm:p-6">
            {!classroom.assignments?.length ? (
              <div className="text-center py-10">
                <Sparkles className="w-10 h-10 text-gray-400 mx-auto mb-3 opacity-50" />
                <p className="text-gray-500 text-sm">No assignments yet</p>
                <p className="text-xs text-gray-400 mt-1">Check back when your teacher adds one</p>
              </div>
            ) : filteredAssignments.length === 0 ? (
              <div className="text-center py-10">
                <p className="text-gray-500 text-sm">No assignments in this filter</p>
                <button
                  type="button"
                  onClick={() => setAssignmentFilter('all')}
                  className="text-xs text-teal-500 mt-2 hover:text-teal-400"
                >
                  Show all
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                {filteredAssignments.map((a: any) => (
                  <div
                    key={a.id}
                    className={`rounded-xl border p-4 sm:p-5 transition-colors ${
                      a.isOverdue
                        ? 'border-red-800/40 bg-red-900/10'
                        : a.status === 'due_soon'
                          ? 'border-amber-800/30 bg-amber-900/5'
                          : a.submitted
                            ? 'border-gray-200 bg-gray-50/50'
                            : 'border-gray-200 hover:border-teal-500/30'
                    }`}
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                      <div className="flex-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="text-gray-900 font-medium">{a.title}</p>
                          <AssignmentStatusBadge status={a.status} />
                        </div>
                        <p className="text-xs text-gray-500 mt-1.5">
                          Ch {a.chapterStart}–{a.chapterEnd} · {a.questionCount} questions ·{' '}
                          {a.assignmentMode === 'timed'
                            ? `Timed${a.durationMinutes ? ` (${a.durationMinutes} min)` : ''}${a.proctoringEnabled ? ' · Proctored' : ''}`
                            : 'Practice'}
                        </p>
                        {a.dueAt && (
                          <p
                            className={`text-xs mt-1 ${a.isOverdue ? 'text-red-400' : 'text-gray-400'}`}
                          >
                            Due {formatDueDate(a.dueAt)}
                          </p>
                        )}
                        {a.status === 'scheduled' && a.publishAt && (
                          <p className="text-xs mt-1 text-violet-500">
                            Opens {formatDueDate(a.publishAt)}
                          </p>
                        )}
                        {a.instructions && (
                          <p className="text-xs text-gray-500 mt-1 line-clamp-2">{a.instructions}</p>
                        )}
                      </div>

                      <div className="flex items-center gap-3 shrink-0">
                        {a.submitted && a.latestAttempt ? (
                          <>
                            <ScoreRing percentage={a.latestAttempt.percentage ?? 0} />
                            <div className="text-right min-w-[4rem]">
                              <p className="text-emerald-400 font-bold text-sm">
                                {a.latestAttempt.score}/{a.latestAttempt.total}
                              </p>
                              <Link
                                href={`/dashboard/classes/assignment/${a.id}`}
                                className="text-xs text-teal-400 hover:text-teal-300 font-medium"
                              >
                                View results
                              </Link>
                            </div>
                          </>
                        ) : a.status === 'scheduled' ? (
                          <span className="text-xs text-violet-500 px-4 py-2 rounded-lg border border-violet-800/40 bg-violet-900/20 font-medium">
                            Not open yet
                          </span>
                        ) : a.isOverdue ? (
                          <span className="text-xs text-red-400 px-4 py-2 rounded-lg border border-red-800/50 bg-red-900/20 font-medium">
                            Deadline passed
                          </span>
                        ) : (
                          <Link
                            href={`/dashboard/classes/assignment/${a.id}`}
                            className={`inline-flex items-center gap-1.5 text-xs px-4 py-2.5 rounded-lg font-medium text-white transition-opacity ${
                              a.assignmentMode === 'timed'
                                ? 'bg-amber-600 hover:bg-amber-700'
                                : 'bg-gradient-to-r from-blue-600 to-teal-500 hover:opacity-90'
                            }`}
                          >
                            {a.assignmentMode === 'timed' ? (
                              <>
                                <Clock className="w-3.5 h-3.5" /> Start Timed Quiz
                              </>
                            ) : (
                              <>
                                <Sparkles className="w-3.5 h-3.5" /> Start Quiz
                              </>
                            )}
                          </Link>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Sidebar: Score chart + Materials */}
        <div className="space-y-6">
          {/* Score Chart */}
          <div className="bg-white rounded-xl border border-gray-200 p-5 sm:p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-9 h-9 bg-blue-900/30 rounded-lg flex items-center justify-center">
                <BarChart3 className="w-4 h-4 text-blue-400" />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-gray-900">Score Overview</h3>
                <p className="text-xs text-gray-500">Recent assignment results</p>
              </div>
            </div>
            {analytics.scoreChart.length >= 1 ? (
              <div className="h-48">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={analytics.scoreChart} barGap={2}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#2A2F3E" />
                    <XAxis
                      dataKey="name"
                      tick={{ fontSize: 11, fill: '#8B92A5' }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis
                      domain={[0, 100]}
                      tick={{ fontSize: 11, fill: '#8B92A5' }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip
                      contentStyle={CHART_TOOLTIP}
                      formatter={(value: number) => [`${value}%`, 'Score']}
                      labelFormatter={(_, payload) =>
                        payload?.[0]?.payload?.title || ''
                      }
                    />
                    <Bar
                      dataKey="score"
                      fill="#14B8A6"
                      radius={[4, 4, 0, 0]}
                      name="Score"
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="text-center py-8">
                <BarChart3 className="w-8 h-8 text-gray-400 mx-auto mb-2 opacity-50" />
                <p className="text-xs text-gray-500">Complete assignments to see scores</p>
              </div>
            )}
          </div>

          {/* Materials */}
          <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
            <div className="p-5 border-b border-gray-200">
              <h3 className="text-sm font-semibold text-gray-900">Shared Materials</h3>
              <p className="text-xs text-gray-500 mt-0.5">Resources from your teacher</p>
            </div>
            <div className="p-4">
              {!classroom.materials?.length ? (
                <div className="text-center py-8">
                  <FileText className="w-8 h-8 text-gray-400 mx-auto mb-2 opacity-50" />
                  <p className="text-xs text-gray-500">No materials shared yet</p>
                </div>
              ) : (
                <ul className="space-y-2">
                  {classroom.materials.map((m: any) => {
                    const isDoc = !!m.document;
                    const name = m.title || m.document?.fileName || m.pastPaper?.fileName;
                    return (
                      <li
                        key={m.id}
                        className="flex items-start gap-3 p-3 rounded-lg border border-gray-200 bg-gray-50/50"
                      >
                        <div
                          className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${
                            isDoc ? 'bg-blue-900/30' : 'bg-teal-900/30'
                          }`}
                        >
                          {isDoc ? (
                            <FileText className="w-4 h-4 text-blue-400" />
                          ) : (
                            <FileStack className="w-4 h-4 text-teal-400" />
                          )}
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-medium text-gray-900 truncate">{name}</p>
                          <p className="text-xs text-gray-500 mt-0.5">
                            {isDoc ? 'Document' : 'Past Paper'}
                            {m.pastPaper?.year ? ` · ${m.pastPaper.year}` : ''}
                          </p>
                          {m.note && (
                            <p className="text-xs text-gray-400 mt-1 line-clamp-2">{m.note}</p>
                          )}
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
