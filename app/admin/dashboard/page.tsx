'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  Users,
  FileText,
  CheckCircle,
  Clock,
  BookOpen,
  Settings,
  FileStack,
  Loader2,
  RefreshCw,
  BarChart3,
  Shield,
  TrendingUp,
  Sparkles,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { api } from '@/lib/api';

interface Stats {
  users: {
    total: number;
    students: number;
    teachers: number;
    admins: number;
  };
  documents: {
    total: number;
    verified: number;
    pending: number;
    processed: number;
    processing: number;
  };
  exams: {
    total: number;
  };
}

const CHART_TOOLTIP = {
  borderRadius: '8px',
  border: '1px solid #e5e7eb',
  background: '#ffffff',
  color: '#111827',
  boxShadow: '0 4px 6px -1px rgba(0,0,0,0.08)',
};

export default function AdminDashboard() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [adminName, setAdminName] = useState('Admin');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchStats = async () => {
    try {
      const token = localStorage.getItem('accessToken');
      const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api';
      const response = await fetch(`${API_URL}/admin/stats`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (response.ok) {
        const data = await response.json();
        setStats(data.stats);
      }
    } catch (error) {
      console.error('Failed to fetch stats:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchStats();
    api.getProfile().then((res: any) => {
      const user = res?.user || res;
      if (user?.name) setAdminName(user.name.split(' ')[0]);
    }).catch(() => {});
  }, []);

  const handleRefresh = () => {
    setRefreshing(true);
    fetchStats();
  };

  const processingPercent = useMemo(() => {
    if (!stats?.documents.total) return 0;
    return Math.round((stats.documents.processed / stats.documents.total) * 100);
  }, [stats]);

  const userDistribution = useMemo(() => {
    if (!stats) return [];
    return [
      { name: 'Students', value: stats.users.students, color: '#3B82F6' },
      { name: 'Teachers', value: stats.users.teachers, color: '#14B8A6' },
      { name: 'Admins', value: stats.users.admins, color: '#10B981' },
    ].filter((d) => d.value > 0);
  }, [stats]);

  const documentDistribution = useMemo(() => {
    if (!stats) return [];
    return [
      { name: 'Processed', value: stats.documents.processed, color: '#10B981' },
      { name: 'Processing', value: stats.documents.processing, color: '#F59E0B' },
      { name: 'Verified', value: stats.documents.verified, color: '#3B82F6' },
      { name: 'Pending', value: stats.documents.pending, color: '#94A3B8' },
    ].filter((d) => d.value > 0);
  }, [stats]);

  const platformOverview = useMemo(() => {
    if (!stats) return [];
    return [
      { name: 'Users', count: stats.users.total },
      { name: 'Documents', count: stats.documents.total },
      { name: 'Exams', count: stats.exams.total },
      { name: 'Verified', count: stats.documents.verified },
    ];
  }, [stats]);

  const statCards = [
    {
      label: 'Total Users',
      value: stats?.users.total ?? 0,
      icon: Users,
      iconBg: 'bg-blue-500',
      subtext: `${stats?.users.students ?? 0} students · ${stats?.users.teachers ?? 0} teachers`,
      badge: stats?.users.admins ? `${stats.users.admins} admin` : null,
      badgeColor: 'text-emerald-700 bg-emerald-50',
      href: '/admin/users',
    },
    {
      label: 'Total Documents',
      value: stats?.documents.total ?? 0,
      icon: FileText,
      iconBg: 'bg-emerald-500',
      subtext: `${stats?.documents.verified ?? 0} verified · ${stats?.documents.pending ?? 0} pending`,
      badge: stats?.documents.pending ? `${stats.documents.pending} pending` : 'All verified',
      badgeColor: stats?.documents.pending
        ? 'text-amber-700 bg-amber-50'
        : 'text-emerald-700 bg-emerald-50',
      href: '/admin/uploaded-content',
    },
    {
      label: 'Processed',
      value: stats?.documents.processed ?? 0,
      icon: CheckCircle,
      iconBg: 'bg-teal-500',
      subtext: 'Ready for platform use',
      badge: `${processingPercent}% complete`,
      badgeColor: 'text-teal-700 bg-teal-50',
      href: '/admin/uploaded-content',
    },
    {
      label: 'Generated Exams',
      value: stats?.exams.total ?? 0,
      icon: Sparkles,
      iconBg: 'bg-amber-500',
      subtext: 'Across all users',
      badge: 'Platform-wide',
      badgeColor: 'text-amber-700 bg-amber-50',
      href: '/admin/users',
    },
  ];

  const quickActions = [
    {
      title: 'Upload Official Content',
      description: 'Add verified textbooks and past papers',
      icon: BookOpen,
      href: '/admin/content',
      gradient: 'from-emerald-600 to-teal-600',
    },
    {
      title: 'Manage Users',
      description: 'View and manage student and teacher accounts',
      icon: Users,
      href: '/admin/users',
      gradient: 'from-blue-600 to-blue-700',
    },
    {
      title: 'Content Verification',
      description: 'Review and approve user-submitted content',
      icon: CheckCircle,
      href: '/admin/verification',
      gradient: 'from-teal-500 to-emerald-600',
    },
    {
      title: 'System Settings',
      description: 'Configure boards, subjects, and system settings',
      icon: Settings,
      href: '/admin/settings',
      gradient: 'from-slate-600 to-slate-700',
    },
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <Loader2 className="w-10 h-10 animate-spin text-emerald-600 mx-auto mb-3" />
          <p className="text-gray-500 text-sm">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-700 rounded-xl p-6 sm:p-8 text-white flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-sm">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-xl bg-white/20 backdrop-blur-sm flex items-center justify-center shrink-0">
            <Shield className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold">Welcome, {adminName}!</h1>
            <p className="text-emerald-100 text-sm sm:text-base mt-1 max-w-xl">
              Manage the AI Teacher Assistant platform — upload official content, verify documents, and monitor users.
            </p>
          </div>
        </div>
        <button
          onClick={handleRefresh}
          disabled={refreshing}
          className="flex items-center gap-2 bg-white/20 hover:bg-white/30 backdrop-blur-sm text-white px-4 py-2 rounded-lg transition-colors text-sm font-medium shrink-0"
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
              key={stat.label}
              href={stat.href}
              className="bg-white rounded-xl border border-gray-200 p-5 hover:shadow-md hover:border-emerald-200 transition-all group"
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
              <p className="text-sm font-medium text-gray-700 mt-0.5">{stat.label}</p>
              <p className="text-xs text-gray-500 mt-0.5">{stat.subtext}</p>
            </Link>
          );
        })}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* User Distribution */}
        <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 bg-blue-50 rounded-lg flex items-center justify-center">
              <Users className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-gray-900">User Distribution</h2>
              <p className="text-sm text-gray-500">Breakdown by role</p>
            </div>
          </div>
          <div className="h-64">
            {userDistribution.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={userDistribution}
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={85}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {userDistribution.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={CHART_TOOLTIP} />
                  <Legend
                    verticalAlign="bottom"
                    iconType="circle"
                    iconSize={8}
                    formatter={(value: string) => (
                      <span style={{ color: '#6B7280', fontSize: '12px' }}>{value}</span>
                    )}
                  />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-full text-sm text-gray-500">
                No users yet
              </div>
            )}
          </div>
        </div>

        {/* Document Pipeline */}
        <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 bg-emerald-50 rounded-lg flex items-center justify-center">
              <FileText className="w-5 h-5 text-emerald-600" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-gray-900">Document Pipeline</h2>
              <p className="text-sm text-gray-500">Processing & verification status</p>
            </div>
          </div>
          <div className="h-64">
            {documentDistribution.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={documentDistribution}
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={85}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {documentDistribution.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={CHART_TOOLTIP} />
                  <Legend
                    verticalAlign="bottom"
                    iconType="circle"
                    iconSize={8}
                    formatter={(value: string) => (
                      <span style={{ color: '#6B7280', fontSize: '12px' }}>{value}</span>
                    )}
                  />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-full text-sm text-gray-500">
                No documents uploaded yet
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Platform Overview Bar Chart */}
      <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 bg-teal-50 rounded-lg flex items-center justify-center">
            <BarChart3 className="w-5 h-5 text-teal-600" />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-gray-900">Platform Overview</h2>
            <p className="text-sm text-gray-500">Key metrics at a glance</p>
          </div>
        </div>
        <div className="h-56">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={platformOverview} barGap={8}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" />
              <XAxis
                dataKey="name"
                tick={{ fontSize: 12, fill: '#6B7280' }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                tick={{ fontSize: 12, fill: '#6B7280' }}
                axisLine={false}
                tickLine={false}
                allowDecimals={false}
              />
              <Tooltip contentStyle={CHART_TOOLTIP} />
              <Bar dataKey="count" fill="#10B981" radius={[6, 6, 0, 0]} name="Count" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Quick Actions */}
      <div>
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {quickActions.map((action) => {
            const Icon = action.icon;
            return (
              <Link
                key={action.title}
                href={action.href}
                className={`bg-gradient-to-br ${action.gradient} rounded-xl p-5 text-white hover:shadow-lg transition-all hover:-translate-y-0.5`}
              >
                <Icon className="w-7 h-7 mb-3 opacity-90" />
                <h3 className="font-semibold text-sm">{action.title}</h3>
                <p className="text-xs mt-1 text-white/80">{action.description}</p>
              </Link>
            );
          })}
        </div>
      </div>

      {/* Document Processing Status */}
      <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-amber-50 rounded-lg flex items-center justify-center">
              <TrendingUp className="w-5 h-5 text-amber-600" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-gray-900">Document Processing</h2>
              <p className="text-sm text-gray-500">Live pipeline status</p>
            </div>
          </div>
          <button
            onClick={handleRefresh}
            disabled={refreshing}
            className="text-sm text-emerald-600 hover:text-emerald-700 font-medium flex items-center gap-1.5"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>

        {stats && stats.documents.total > 0 ? (
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4">
                <div className="flex items-center gap-3">
                  <CheckCircle className="w-8 h-8 text-emerald-600 shrink-0" />
                  <div>
                    <p className="text-2xl font-bold text-emerald-900">{stats.documents.processed}</p>
                    <p className="text-sm text-emerald-700">Processed & ready</p>
                  </div>
                </div>
              </div>
              <div className="rounded-xl border border-amber-200 bg-amber-50 p-4">
                <div className="flex items-center gap-3">
                  <Clock className="w-8 h-8 text-amber-600 shrink-0" />
                  <div>
                    <p className="text-2xl font-bold text-amber-900">{stats.documents.processing}</p>
                    <p className="text-sm text-amber-700">In processing queue</p>
                  </div>
                </div>
              </div>
              <div className="rounded-xl border border-blue-200 bg-blue-50 p-4">
                <div className="flex items-center gap-3">
                  <FileStack className="w-8 h-8 text-blue-600 shrink-0" />
                  <div>
                    <p className="text-2xl font-bold text-blue-900">{stats.documents.total}</p>
                    <p className="text-sm text-blue-700">Total documents</p>
                  </div>
                </div>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between text-sm mb-2">
                <span className="text-gray-600 font-medium">Processing progress</span>
                <span className="text-gray-900 font-semibold">{processingPercent}%</span>
              </div>
              <div className="w-full bg-gray-100 rounded-full h-3 overflow-hidden">
                <div
                  className="bg-gradient-to-r from-emerald-500 to-teal-500 h-3 rounded-full transition-all duration-500"
                  style={{ width: `${processingPercent}%` }}
                />
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-4 text-xs text-gray-600">
                <div className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-500" />
                  {stats.documents.processed} processed
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-amber-500" />
                  {stats.documents.processing} processing
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-blue-500" />
                  {stats.documents.verified} verified
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-slate-400" />
                  {stats.documents.pending} pending review
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="text-center py-12">
            <FileStack className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-600 font-medium">No documents uploaded yet</p>
            <p className="text-gray-400 text-sm mt-1 mb-4">
              Upload official content to start tracking processing status
            </p>
            <Link
              href="/admin/content"
              className="inline-flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white px-5 py-2.5 rounded-lg text-sm font-medium transition-colors"
            >
              <BookOpen className="w-4 h-4" />
              Upload Content
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
