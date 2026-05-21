'use client';

import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { FileText, Sparkles, TrendingUp, FileStack, RefreshCw, CheckCircle2, BarChart3 } from 'lucide-react';
import Link from 'next/link';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend,
} from 'recharts';

export default function TeacherDashboard() {
  const [stats, setStats] = useState({
    totalDocuments: 0,
    totalExams: 0,
    totalPatterns: 0,
    totalPastPapers: 0,
  });
  const [rawData, setRawData] = useState<{ exams: any[]; documents: any[] }>({ exams: [], documents: [] });
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    try {
      const [documents, exams, patterns, pastPapers] = await Promise.all([
        api.getDocuments().catch(() => []),
        api.getExams().catch(() => ({ exams: [] })),
        api.getPatterns().catch(() => []),
        api.getPastPapers().catch(() => ({ pastPapers: [] })),
      ]);

      // GET /documents returns array directly
      const docsArray = Array.isArray(documents) ? documents : (documents.documents || []);
      // GET /exams returns { success, exams: [...] }
      const examsArray = Array.isArray(exams) ? exams : (exams.exams || []);
      // GET /patterns returns array directly
      const patternsArray = Array.isArray(patterns) ? patterns : (patterns.patterns || []);
      // GET /past-papers returns { success, pastPapers: [...] }
      const pastPapersArray = Array.isArray(pastPapers) ? pastPapers : (pastPapers.pastPapers || []);

      setStats({
        totalDocuments: docsArray.length,
        totalExams: examsArray.length,
        totalPatterns: patternsArray.length,
        totalPastPapers: pastPapersArray.length,
      });
      setRawData({ exams: examsArray, documents: docsArray });
    } catch (error) {
      console.error('Error loading stats:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleRefresh = () => {
    setRefreshing(true);
    loadStats();
  };

  // Build weekly activity from real data
  const activityData = (() => {
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const today = new Date();
    const weekData: Record<string, { exams: number; documents: number }> = {};
    // Initialize last 7 days
    for (let i = 6; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(d.getDate() - i);
      const key = days[d.getDay()];
      weekData[key] = { exams: 0, documents: 0 };
    }
    // Count exams per day
    rawData.exams.forEach((e: any) => {
      const d = new Date(e.createdAt);
      if (today.getTime() - d.getTime() < 7 * 24 * 60 * 60 * 1000) {
        const key = days[d.getDay()];
        if (weekData[key]) weekData[key].exams++;
      }
    });
    // Count documents per day
    rawData.documents.forEach((doc: any) => {
      const d = new Date(doc.uploadDate || doc.createdAt);
      if (today.getTime() - d.getTime() < 7 * 24 * 60 * 60 * 1000) {
        const key = days[d.getDay()];
        if (weekData[key]) weekData[key].documents++;
      }
    });
    // Convert to ordered array (last 7 days)
    const result: { name: string; exams: number; documents: number }[] = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(d.getDate() - i);
      const key = days[d.getDay()];
      result.push({ name: key, ...weekData[key] });
    }
    return result;
  })();

  const contentDistribution = [
    { name: 'Documents', value: stats.totalDocuments, color: '#60a5fa' },
    { name: 'Past Papers', value: stats.totalPastPapers, color: '#a78bfa' },
    { name: 'Patterns', value: stats.totalPatterns, color: '#00C9A7' },
    { name: 'Exams', value: stats.totalExams, color: '#fbbf24' },
  ];

  const hasContentData = contentDistribution.some(d => d.value > 0);

  const statCards = [
    {
      title: 'Total Documents',
      value: stats.totalDocuments,
      subtitle: 'Uploaded materials',
      icon: FileText,
      iconBg: 'bg-blue-500',
      badge: stats.totalDocuments > 0 ? `${stats.totalDocuments} files` : null,
      badgeColor: 'text-blue-400 bg-blue-900/30',
      link: '/teacher/documents',
    },
    {
      title: 'Past Papers',
      value: stats.totalPastPapers,
      subtitle: 'For analysis',
      icon: FileStack,
      iconBg: 'bg-purple-500',
      badge: stats.totalPastPapers > 0 ? 'Analyzed' : null,
      badgeColor: 'text-purple-400 bg-purple-900/30',
      link: '/teacher/past-papers',
    },
    {
      title: 'Exam Patterns',
      value: stats.totalPatterns,
      subtitle: 'Ready for use',
      icon: TrendingUp,
      iconBg: 'bg-emerald-500',
      badge: 'Active',
      badgeColor: 'text-emerald-400 bg-emerald-900/30',
      link: '/teacher/patterns',
    },
    {
      title: 'Generated Exams',
      value: stats.totalExams,
      subtitle: 'AI-generated papers',
      icon: CheckCircle2,
      iconBg: 'bg-amber-500',
      badge: 'Success',
      badgeColor: 'text-amber-400 bg-amber-900/30',
      link: '/teacher/history',
    },
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-t-transparent rounded-full animate-spin mx-auto mb-4" style={{ borderColor: '#00C9A7', borderTopColor: 'transparent' }}></div>
          <p className="text-gray-500">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-blue-600 to-indigo-600 rounded-xl p-6 sm:p-8 text-white flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold">Welcome to Teacher Dashboard</h1>
          <p className="text-blue-100 mt-1 text-sm sm:text-base">
            Manage your teaching materials and generate exams with AI.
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
                <div className={`${stat.iconBg} w-11 h-11 rounded-xl flex items-center justify-center`}>
                  <Icon className="w-5 h-5 text-white" />
                </div>
                {stat.badge && (
                  <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${stat.badgeColor}`}>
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
        {/* Activity Bar Chart */}
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 bg-blue-50 rounded-lg flex items-center justify-center">
              <BarChart3 className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-gray-900">Weekly Activity</h2>
              <p className="text-sm text-gray-500">Exams & documents this week</p>
            </div>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={activityData} barGap={4}>
                <CartesianGrid strokeDasharray="3 3" stroke="#2A2F3E" />
                <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#8B92A5' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 12, fill: '#8B92A5' }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    borderRadius: '8px',
                    border: '1px solid #2A2F3E',
                    background: '#1A1F2E',
                    color: '#e2e8f0',
                    boxShadow: '0 4px 6px -1px rgba(0,0,0,0.4)',
                  }}
                />
                <Bar dataKey="exams" fill="#60a5fa" radius={[4, 4, 0, 0]} name="Exams" />
                <Bar dataKey="documents" fill="#a78bfa" radius={[4, 4, 0, 0]} name="Documents" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Content Distribution Donut */}
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 bg-emerald-50 rounded-lg flex items-center justify-center">
              <TrendingUp className="w-5 h-5 text-emerald-600" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-gray-900">Content Distribution</h2>
              <p className="text-sm text-gray-500">Breakdown by content type</p>
            </div>
          </div>
          <div className="h-64">
            {hasContentData ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={contentDistribution.filter(d => d.value > 0)}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={90}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {contentDistribution.filter(d => d.value > 0).map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      borderRadius: '8px',
                      border: '1px solid #2A2F3E',
                      background: '#1A1F2E',
                      color: '#e2e8f0',
                      boxShadow: '0 4px 6px -1px rgba(0,0,0,0.4)',
                    }}
                  />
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
                  <p className="text-sm text-gray-500">No content yet</p>
                  <p className="text-xs text-gray-400 mt-1">Upload documents or generate exams to see distribution</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div>
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { title: 'Upload Document', desc: 'Upload textbooks & materials', icon: FileText, link: '/teacher/documents', gradient: 'from-blue-500 to-blue-600' },
            { title: 'Upload Past Paper', desc: 'Analyze past exam papers', icon: FileStack, link: '/teacher/past-papers', gradient: 'from-purple-500 to-purple-600' },
            { title: 'Analyze Patterns', desc: 'View trends & patterns', icon: TrendingUp, link: '/teacher/paper-patterns', gradient: 'from-emerald-500 to-emerald-600' },
            { title: 'Generate Exam', desc: 'Create AI-powered exams', icon: Sparkles, link: '/teacher/generate', gradient: 'from-amber-500 to-orange-500' },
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
    </div>
  );
}
