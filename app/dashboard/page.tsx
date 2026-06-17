'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { api } from '@/lib/api';
import {
  BarChart3,
  BookOpen,
  CheckCircle2,
  FileStack,
  FileText,
  GraduationCap,
  MessageSquare,
  RefreshCw,
  Sparkles,
  Target,
  TrendingUp,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

interface QuizItem {
  id: string;
  subject: string;
  chapterStart: number;
  chapterEnd: number;
  questionCount: number;
  status: string;
  mode: string;
  quizType: string;
  createdAt: string;
  latestAttempt: {
    score: number;
    total: number;
    percentage: number;
    completedAt: string;
  } | null;
}

interface ClassroomItem {
  id: string;
  name: string;
  subject: string;
  pendingAssignments: number;
  overdueAssignments: number;
}

interface MaterialDoc {
  id: string;
  fileName: string;
  documentType?: string | null;
  subject: string;
  uploadDate: string;
}

interface MaterialPaper {
  id: string;
  fileName: string;
  subject: string;
  createdAt: string;
}

const CHART_TOOLTIP = {
  borderRadius: '8px',
  border: '1px solid #2A2F3E',
  background: '#1A1F2E',
  color: '#e2e8f0',
  boxShadow: '0 4px 6px -1px rgba(0,0,0,0.4)',
};

function formatRelativeDate(dateStr: string) {
  const date = new Date(dateStr);
  const diffMs = Date.now() - date.getTime();
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  if (diffDays === 0) return 'Today';
  if (diffDays === 1) return 'Yesterday';
  if (diffDays < 7) return `${diffDays} days ago`;
  return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

function quizLabel(quiz: QuizItem) {
  const ch =
    quiz.chapterStart === quiz.chapterEnd
      ? `Ch ${quiz.chapterStart}`
      : `Ch ${quiz.chapterStart}–${quiz.chapterEnd}`;
  return `${quiz.subject} · ${ch}`;
}

export default function StudentDashboard() {
  const [userName, setUserName] = useState('');
  const [quizzes, setQuizzes] = useState<QuizItem[]>([]);
  const [documents, setDocuments] = useState<MaterialDoc[]>([]);
  const [pastPapers, setPastPapers] = useState<MaterialPaper[]>([]);
  const [classrooms, setClassrooms] = useState<ClassroomItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadDashboard();
  }, []);

  const loadDashboard = async () => {
    try {
      const [profile, quizRes, materialsRes, classRes] = await Promise.all([
        api.getProfile().catch(() => null),
        api.getExamGenieQuizzes().catch(() => ({ quizzes: [] })),
        api.getExamGenieMaterials().catch(() => ({ documents: [], pastPapers: [] })),
        api.getMyClassrooms().catch(() => ({ classrooms: [] })),
      ]);

      const profileData = profile?.user || profile;
      setUserName(profileData?.name?.split(' ')[0] || 'Student');

      const quizList: QuizItem[] = Array.isArray(quizRes)
        ? quizRes
        : quizRes?.quizzes || [];
      setQuizzes(quizList);

      setDocuments(materialsRes?.documents || []);
      setPastPapers(materialsRes?.pastPapers || []);

      const classList: ClassroomItem[] = classRes?.classrooms || [];
      setClassrooms(classList);
    } catch (error) {
      console.error('Error loading student dashboard:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleRefresh = () => {
    setRefreshing(true);
    loadDashboard();
  };

  const completedQuizzes = useMemo(
    () => quizzes.filter((q) => q.latestAttempt?.completedAt),
    [quizzes],
  );

  const avgScore = useMemo(() => {
    if (completedQuizzes.length === 0) return null;
    const sum = completedQuizzes.reduce(
      (acc, q) => acc + (q.latestAttempt?.percentage ?? 0),
      0,
    );
    return Math.round(sum / completedQuizzes.length);
  }, [completedQuizzes]);

  const pendingAssignments = useMemo(
    () => classrooms.reduce((acc, c) => acc + (c.pendingAssignments || 0), 0),
    [classrooms],
  );

  const overdueAssignments = useMemo(
    () => classrooms.reduce((acc, c) => acc + (c.overdueAssignments || 0), 0),
    [classrooms],
  );

  const textbookCount = useMemo(
    () =>
      documents.filter((d) => !d.documentType || d.documentType === 'textbook').length,
    [documents],
  );

  const handoutCount = useMemo(
    () => documents.filter((d) => d.documentType === 'notes').length,
    [documents],
  );

  const activityData = useMemo(() => {
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const today = new Date();
    const weekData: Record<string, { quizzes: number; uploads: number }> = {};

    for (let i = 6; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(d.getDate() - i);
      weekData[days[d.getDay()]] = { quizzes: 0, uploads: 0 };
    }

    completedQuizzes.forEach((q) => {
      const completedAt = q.latestAttempt?.completedAt;
      if (!completedAt) return;
      const d = new Date(completedAt);
      if (today.getTime() - d.getTime() < 7 * 24 * 60 * 60 * 1000) {
        const key = days[d.getDay()];
        if (weekData[key]) weekData[key].quizzes++;
      }
    });

    [...documents, ...pastPapers].forEach((item) => {
      const d = new Date(item.uploadDate || item.createdAt);
      if (today.getTime() - d.getTime() < 7 * 24 * 60 * 60 * 1000) {
        const key = days[d.getDay()];
        if (weekData[key]) weekData[key].uploads++;
      }
    });

    const result: { name: string; quizzes: number; uploads: number }[] = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(d.getDate() - i);
      const key = days[d.getDay()];
      result.push({ name: key, ...weekData[key] });
    }
    return result;
  }, [completedQuizzes, documents, pastPapers]);

  const scoreTrendData = useMemo(() => {
    return [...completedQuizzes]
      .sort(
        (a, b) =>
          new Date(a.latestAttempt!.completedAt).getTime() -
          new Date(b.latestAttempt!.completedAt).getTime(),
      )
      .slice(-8)
      .map((q, idx) => ({
        name: `#${idx + 1}`,
        score: Math.round(q.latestAttempt?.percentage ?? 0),
        label: quizLabel(q),
      }));
  }, [completedQuizzes]);

  const materialsDistribution = [
    { name: 'Textbooks', value: textbookCount, color: '#60a5fa' },
    { name: 'Handouts', value: handoutCount, color: '#a78bfa' },
    { name: 'Past Papers', value: pastPapers.length, color: '#00C9A7' },
  ];

  const hasMaterialsData = materialsDistribution.some((d) => d.value > 0);

  const recentQuizzes = useMemo(
    () =>
      [...completedQuizzes]
        .sort(
          (a, b) =>
            new Date(b.latestAttempt!.completedAt).getTime() -
            new Date(a.latestAttempt!.completedAt).getTime(),
        )
        .slice(0, 5),
    [completedQuizzes],
  );

  const recentMaterials = useMemo(() => {
    const combined = [
      ...documents.map((d) => ({
        id: d.id,
        name: d.fileName,
        subject: d.subject,
        date: d.uploadDate,
        type: d.documentType === 'notes' ? 'Handout' : 'Textbook',
      })),
      ...pastPapers.map((p) => ({
        id: p.id,
        name: p.fileName,
        subject: p.subject,
        date: p.createdAt,
        type: 'Past Paper',
      })),
    ];
    return combined
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      .slice(0, 5);
  }, [documents, pastPapers]);

  const statCards = [
    {
      title: 'Quizzes Taken',
      value: completedQuizzes.length,
      subtitle: `${quizzes.length} total generated`,
      icon: CheckCircle2,
      iconBg: 'bg-emerald-500',
      badge: completedQuizzes.length > 0 ? 'Active' : null,
      badgeColor: 'text-emerald-400 bg-emerald-900/30',
      link: '/dashboard/exam-genie?tab=overview',
    },
    {
      title: 'Average Score',
      value: avgScore !== null ? `${avgScore}%` : '—',
      subtitle: 'Across completed quizzes',
      icon: Target,
      iconBg: 'bg-blue-500',
      badge:
        avgScore !== null
          ? avgScore >= 80
            ? 'Strong'
            : avgScore >= 60
              ? 'Good'
              : 'Keep going'
          : null,
      badgeColor:
        avgScore !== null && avgScore >= 80
          ? 'text-emerald-400 bg-emerald-900/30'
          : 'text-blue-400 bg-blue-900/30',
      link: '/dashboard/exam-genie?tab=overview',
    },
    {
      title: 'Study Materials',
      value: documents.length + pastPapers.length,
      subtitle: 'Uploaded for practice',
      icon: FileText,
      iconBg: 'bg-purple-500',
      badge: documents.length + pastPapers.length > 0 ? 'Ready' : null,
      badgeColor: 'text-purple-400 bg-purple-900/30',
      link: '/dashboard/exam-genie?tab=materials',
    },
    {
      title: 'Pending Tasks',
      value: pendingAssignments,
      subtitle: `${classrooms.length} classes joined`,
      icon: GraduationCap,
      iconBg: 'bg-amber-500',
      badge:
        overdueAssignments > 0
          ? `${overdueAssignments} overdue`
          : pendingAssignments > 0
            ? 'Due soon'
            : null,
      badgeColor:
        overdueAssignments > 0
          ? 'text-red-400 bg-red-900/30'
          : 'text-amber-400 bg-amber-900/30',
      link: '/dashboard/classes',
    },
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div
            className="w-16 h-16 border-4 border-t-transparent rounded-full animate-spin mx-auto mb-4"
            style={{ borderColor: '#00C9A7', borderTopColor: 'transparent' }}
          />
          <p className="text-gray-500">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-teal-600 via-emerald-600 to-cyan-700 rounded-xl p-6 sm:p-8 text-white flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold">
            Welcome back, {userName}!
          </h1>
          <p className="text-teal-100 mt-1 text-sm sm:text-base">
            Track your quiz progress, materials, and class assignments in one place.
          </p>
        </div>
        <button
          onClick={handleRefresh}
          disabled={refreshing}
          className="flex items-center gap-2 bg-white/20 hover:bg-white/30 backdrop-blur-sm text-white px-4 py-2 rounded-lg transition-colors text-sm font-medium"
        >
          <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((stat) => {
          const Icon = stat.icon;
          return (
            <Link
              key={stat.title}
              href={stat.link}
              className="bg-white rounded-xl border border-gray-200 p-5 hover:shadow-md transition-all group"
            >
              <div className="flex items-start justify-between mb-3">
                <div
                  className={`${stat.iconBg} w-11 h-11 rounded-xl flex items-center justify-center`}
                >
                  <Icon className="w-5 h-5 text-white" />
                </div>
                {stat.badge && (
                  <span
                    className={`text-xs font-medium px-2 py-0.5 rounded-full ${stat.badgeColor}`}
                  >
                    {stat.badge}
                  </span>
                )}
              </div>
              <p className="text-3xl font-bold text-gray-900">{stat.value}</p>
              <p className="text-sm font-medium text-gray-700 mt-0.5">{stat.title}</p>
              <p className="text-xs text-gray-400 mt-0.5">{stat.subtitle}</p>
            </Link>
          );
        })}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Weekly Activity */}
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 bg-blue-50 rounded-lg flex items-center justify-center">
              <BarChart3 className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-gray-900">Weekly Activity</h2>
              <p className="text-sm text-gray-500">Quizzes completed & uploads this week</p>
            </div>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={activityData} barGap={4}>
                <CartesianGrid strokeDasharray="3 3" stroke="#2A2F3E" />
                <XAxis
                  dataKey="name"
                  tick={{ fontSize: 12, fill: '#8B92A5' }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fontSize: 12, fill: '#8B92A5' }}
                  axisLine={false}
                  tickLine={false}
                  allowDecimals={false}
                />
                <Tooltip contentStyle={CHART_TOOLTIP} />
                <Bar
                  dataKey="quizzes"
                  fill="#00C9A7"
                  radius={[4, 4, 0, 0]}
                  name="Quizzes"
                />
                <Bar
                  dataKey="uploads"
                  fill="#60a5fa"
                  radius={[4, 4, 0, 0]}
                  name="Uploads"
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Score Trend or Materials Pie */}
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 bg-emerald-50 rounded-lg flex items-center justify-center">
              <TrendingUp className="w-5 h-5 text-emerald-600" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-gray-900">
                {scoreTrendData.length >= 2 ? 'Score Trend' : 'Materials Breakdown'}
              </h2>
              <p className="text-sm text-gray-500">
                {scoreTrendData.length >= 2
                  ? 'Recent quiz performance'
                  : 'Your uploaded study content'}
              </p>
            </div>
          </div>
          <div className="h-64">
            {scoreTrendData.length >= 2 ? (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={scoreTrendData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#2A2F3E" />
                  <XAxis
                    dataKey="name"
                    tick={{ fontSize: 12, fill: '#8B92A5' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    domain={[0, 100]}
                    tick={{ fontSize: 12, fill: '#8B92A5' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    contentStyle={CHART_TOOLTIP}
                    formatter={(value: number) => [`${value}%`, 'Score']}
                    labelFormatter={(_, payload) =>
                      payload?.[0]?.payload?.label || ''
                    }
                  />
                  <Line
                    type="monotone"
                    dataKey="score"
                    stroke="#00C9A7"
                    strokeWidth={2.5}
                    dot={{ fill: '#00C9A7', r: 4 }}
                    activeDot={{ r: 6 }}
                    name="Score"
                  />
                </LineChart>
              </ResponsiveContainer>
            ) : hasMaterialsData ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={materialsDistribution.filter((d) => d.value > 0)}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={90}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {materialsDistribution
                      .filter((d) => d.value > 0)
                      .map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                  </Pie>
                  <Tooltip contentStyle={CHART_TOOLTIP} />
                  <Legend
                    verticalAlign="bottom"
                    iconType="circle"
                    iconSize={8}
                    formatter={(value: string) => (
                      <span style={{ color: '#8B92A5', fontSize: '12px' }}>{value}</span>
                    )}
                  />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-full">
                <div className="text-center">
                  <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-3">
                    <TrendingUp className="w-5 h-5 text-gray-400" />
                  </div>
                  <p className="text-sm text-gray-500">No analytics yet</p>
                  <p className="text-xs text-gray-400 mt-1">
                    Take a quiz or upload materials to see your progress
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ExamGenie Featured Card */}
      <div className="bg-gradient-to-r from-purple-600 to-violet-700 rounded-xl p-6 sm:p-8 text-white">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <Sparkles className="w-6 h-6" />
              <h2 className="text-xl sm:text-2xl font-bold">ExamGenie</h2>
            </div>
            <p className="text-purple-100 max-w-xl">
              Upload materials, generate practice quizzes, and track your exam readiness — all in one place.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/dashboard/exam-genie?tab=quiz"
              className="inline-flex items-center gap-2 bg-white text-purple-700 px-5 py-2.5 rounded-lg hover:bg-purple-50 transition-colors font-medium text-sm"
            >
              <BookOpen className="w-4 h-4" />
              Take a Quiz
            </Link>
            <Link
              href="/dashboard/exam-genie?tab=materials"
              className="inline-flex items-center gap-2 bg-purple-500/30 text-white border border-purple-300/40 px-5 py-2.5 rounded-lg hover:bg-purple-500/40 transition-colors font-medium text-sm"
            >
              <FileStack className="w-4 h-4" />
              My Materials
            </Link>
            <Link
              href="/dashboard/exam-genie?tab=overview"
              className="inline-flex items-center gap-2 bg-purple-500/30 text-white border border-purple-300/40 px-5 py-2.5 rounded-lg hover:bg-purple-500/40 transition-colors font-medium text-sm"
            >
              <BarChart3 className="w-4 h-4" />
              My Progress
            </Link>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div>
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            {
              title: 'Take a Quiz',
              desc: 'Practice with AI-generated questions',
              icon: Sparkles,
              link: '/dashboard/exam-genie?tab=quiz',
              gradient: 'from-purple-500 to-violet-600',
            },
            {
              title: 'My Materials',
              desc: 'Upload textbooks & past papers',
              icon: FileText,
              link: '/dashboard/exam-genie?tab=materials',
              gradient: 'from-blue-500 to-blue-600',
            },
            {
              title: 'My Classes',
              desc: 'View assignments & deadlines',
              icon: GraduationCap,
              link: '/dashboard/classes',
              gradient: 'from-emerald-500 to-teal-600',
            },
            {
              title: 'Ask Ustaad',
              desc: 'Get help from your AI tutor',
              icon: MessageSquare,
              link: '/dashboard/ustaad',
              gradient: 'from-amber-500 to-orange-500',
            },
          ].map((action) => {
            const Icon = action.icon;
            return (
              <Link
                key={action.title}
                href={action.link}
                className={`bg-gradient-to-br ${action.gradient} rounded-xl p-5 text-white hover:shadow-lg transition-all hover:-translate-y-0.5`}
              >
                <Icon className="w-7 h-7 mb-3 opacity-90" />
                <h3 className="font-semibold text-sm">{action.title}</h3>
                <p className="text-xs mt-1 text-white/80">{action.desc}</p>
              </Link>
            );
          })}
        </div>
      </div>

      {/* Recent Activity */}
      <div className="grid lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl border border-gray-200">
          <div className="p-6 border-b border-gray-200 flex items-center justify-between">
            <div>
              <h2 className="text-lg font-semibold text-gray-900">Recent Quizzes</h2>
              <p className="text-sm text-gray-500">Your latest completed attempts</p>
            </div>
            <Link
              href="/dashboard/exam-genie?tab=overview"
              className="text-sm text-teal-500 hover:text-teal-400 font-medium"
            >
              View all
            </Link>
          </div>
          <div className="p-6">
            {recentQuizzes.length === 0 ? (
              <div className="text-center py-8">
                <CheckCircle2 className="w-10 h-10 text-gray-500 mx-auto mb-3 opacity-50" />
                <p className="text-sm text-gray-500">No quizzes completed yet</p>
                <Link
                  href="/dashboard/exam-genie?tab=quiz"
                  className="inline-block mt-3 text-sm text-teal-500 hover:text-teal-400 font-medium"
                >
                  Take your first quiz →
                </Link>
              </div>
            ) : (
              <div className="space-y-4">
                {recentQuizzes.map((quiz) => (
                  <div
                    key={quiz.id}
                    className="flex items-start gap-4 pb-4 border-b border-gray-100 last:border-0 last:pb-0"
                  >
                    <div className="w-10 h-10 bg-emerald-900/30 rounded-lg flex items-center justify-center flex-shrink-0">
                      <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-gray-900 truncate">{quizLabel(quiz)}</p>
                      <p className="text-sm text-gray-600">
                        {quiz.questionCount} questions · {quiz.quizType?.replace('_', ' ') || 'MCQ'}
                      </p>
                      <p className="text-xs text-gray-500 mt-1">
                        {formatRelativeDate(quiz.latestAttempt!.completedAt)}
                      </p>
                    </div>
                    <div className="text-right flex-shrink-0">
                      <p
                        className={`text-lg font-bold ${
                          (quiz.latestAttempt?.percentage ?? 0) >= 80
                            ? 'text-emerald-400'
                            : (quiz.latestAttempt?.percentage ?? 0) >= 60
                              ? 'text-blue-400'
                              : 'text-amber-400'
                        }`}
                      >
                        {Math.round(quiz.latestAttempt?.percentage ?? 0)}%
                      </p>
                      <p className="text-xs text-gray-500">
                        {quiz.latestAttempt?.score}/{quiz.latestAttempt?.total}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="bg-white rounded-xl border border-gray-200">
          <div className="p-6 border-b border-gray-200 flex items-center justify-between">
            <div>
              <h2 className="text-lg font-semibold text-gray-900">Recent Materials</h2>
              <p className="text-sm text-gray-500">Latest uploads for study</p>
            </div>
            <Link
              href="/dashboard/exam-genie?tab=materials"
              className="text-sm text-teal-500 hover:text-teal-400 font-medium"
            >
              Manage
            </Link>
          </div>
          <div className="p-6">
            {recentMaterials.length === 0 ? (
              <div className="text-center py-8">
                <FileText className="w-10 h-10 text-gray-500 mx-auto mb-3 opacity-50" />
                <p className="text-sm text-gray-500">No materials uploaded yet</p>
                <Link
                  href="/dashboard/exam-genie?tab=materials"
                  className="inline-block mt-3 text-sm text-teal-500 hover:text-teal-400 font-medium"
                >
                  Upload materials →
                </Link>
              </div>
            ) : (
              <div className="space-y-4">
                {recentMaterials.map((doc) => (
                  <div
                    key={doc.id}
                    className="flex items-start gap-4 pb-4 border-b border-gray-100 last:border-0 last:pb-0"
                  >
                    <div className="w-10 h-10 bg-blue-900/30 rounded-lg flex items-center justify-center flex-shrink-0">
                      <FileText className="w-5 h-5 text-blue-400" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-gray-900 truncate">{doc.name}</p>
                      <p className="text-sm text-gray-600">
                        {doc.subject} · {doc.type}
                      </p>
                      <p className="text-xs text-gray-500 mt-1">{formatRelativeDate(doc.date)}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
