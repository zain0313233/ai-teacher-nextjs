'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { 
  Users, 
  FileText, 
  CheckCircle, 
  Clock,
  BookOpen,
  Settings,
  FileStack,
  Loader
} from 'lucide-react';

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

export default function AdminDashboard() {
  const router = useRouter();
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const token = localStorage.getItem('accessToken');
      const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api';
      const response = await fetch(`${API_URL}/admin/stats`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        setStats(data.stats);
      }
    } catch (error) {
      console.error('Failed to fetch stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const statsCards = [
    {
      label: 'Total Users',
      value: stats?.users.total || 0,
      icon: Users,
      color: 'bg-blue-500',
      subtext: `${stats?.users.students || 0} students, ${stats?.users.teachers || 0} teachers`
    },
    {
      label: 'Total Documents',
      value: stats?.documents.total || 0,
      icon: FileText,
      color: 'bg-green-500',
      subtext: `${stats?.documents.verified || 0} verified, ${stats?.documents.pending || 0} pending`
    },
    {
      label: 'Processed',
      value: stats?.documents.processed || 0,
      icon: CheckCircle,
      color: 'bg-purple-500',
      subtext: 'Ready for use'
    },
    {
      label: 'Processing',
      value: stats?.documents.processing || 0,
      icon: Clock,
      color: 'bg-orange-500',
      subtext: 'Being processed'
    },
  ];

  const quickActions = [
    {
      title: 'Upload Official Content',
      description: 'Add verified textbooks and past papers',
      icon: BookOpen,
      href: '/admin/content',
      color: 'bg-purple-600'
    },
    {
      title: 'Manage Users',
      description: 'View and manage student and teacher accounts',
      icon: Users,
      href: '/admin/users',
      color: 'bg-blue-600'
    },
    {
      title: 'Content Verification',
      description: 'Review and approve user-submitted content',
      icon: CheckCircle,
      href: '/admin/verification',
      color: 'bg-green-600'
    },
    {
      title: 'System Settings',
      description: 'Configure boards, subjects, and system settings',
      icon: Settings,
      href: '/admin/settings',
      color: 'bg-gray-600'
    },
  ];

  return (
    <div>
      {/* Welcome Message */}
      <div className="bg-gradient-to-r from-purple-600 to-indigo-600 rounded-xl p-6 mb-8 text-white">
        <h2 className="text-2xl font-bold mb-2">Welcome, Admin! 👋</h2>
        <p className="text-purple-100">
          You have full access to manage the AI Teacher Assistant platform. Start by uploading official content or managing users.
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {loading ? (
          <div className="col-span-4 flex items-center justify-center py-12">
            <Loader className="w-8 h-8 animate-spin text-purple-600" />
          </div>
        ) : (
          statsCards.map((stat, index) => {
            const Icon = stat.icon;
            return (
              <div key={index} className="bg-white rounded-xl p-6 border border-gray-200">
                <div className="flex items-center justify-between mb-4">
                  <div className={`${stat.color} w-12 h-12 rounded-lg flex items-center justify-center`}>
                    <Icon className="w-6 h-6 text-white" />
                  </div>
                </div>
                <h3 className="text-3xl font-bold text-gray-900 mb-1">{stat.value}</h3>
                <p className="text-gray-900 text-sm font-medium mb-1">{stat.label}</p>
                <p className="text-gray-500 text-xs">{stat.subtext}</p>
              </div>
            );
          })
        )}
      </div>

      {/* Quick Actions */}
      <div className="mb-8">
        <h2 className="text-xl font-bold text-gray-900 mb-4">Quick Actions</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {quickActions.map((action, index) => {
            const Icon = action.icon;
            return (
              <button
                key={index}
                onClick={() => router.push(action.href)}
                className="bg-white rounded-xl p-6 border border-gray-200 hover:border-purple-300 hover:shadow-lg transition-all text-left"
              >
                <div className="flex items-start gap-4">
                  <div className={`${action.color} w-12 h-12 rounded-lg flex items-center justify-center flex-shrink-0`}>
                    <Icon className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-1">{action.title}</h3>
                    <p className="text-gray-600 text-sm">{action.description}</p>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Recent Activity */}
      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-gray-900">Document Processing Status</h2>
          <button
            onClick={fetchStats}
            className="text-sm text-purple-600 hover:text-purple-700 font-medium"
          >
            Refresh
          </button>
        </div>

        {loading ? (
          <div className="text-center py-12">
            <Loader className="w-8 h-8 animate-spin text-purple-600 mx-auto" />
          </div>
        ) : stats && (stats.documents.total > 0) ? (
          <div className="space-y-4">
            {/* Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                <div className="flex items-center gap-3">
                  <CheckCircle className="w-8 h-8 text-green-600" />
                  <div>
                    <p className="text-2xl font-bold text-green-900">{stats.documents.processed}</p>
                    <p className="text-sm text-green-700">Processed & Ready</p>
                  </div>
                </div>
              </div>

              <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
                <div className="flex items-center gap-3">
                  <Clock className="w-8 h-8 text-orange-600" />
                  <div>
                    <p className="text-2xl font-bold text-orange-900">{stats.documents.processing}</p>
                    <p className="text-sm text-orange-700">Currently Processing</p>
                  </div>
                </div>
              </div>

              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <div className="flex items-center gap-3">
                  <FileText className="w-8 h-8 text-blue-600" />
                  <div>
                    <p className="text-2xl font-bold text-blue-900">{stats.documents.total}</p>
                    <p className="text-sm text-blue-700">Total Documents</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Processing Info */}
            <div className="bg-gray-50 rounded-lg p-4">
              <h3 className="font-semibold text-gray-900 mb-2">Processing Information</h3>
              <ul className="space-y-2 text-sm text-gray-600">
                <li className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-green-600" />
                  <span><strong>{stats.documents.processed}</strong> documents have been processed and are ready for use</span>
                </li>
                <li className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-orange-600" />
                  <span><strong>{stats.documents.processing}</strong> documents are currently being processed (text extraction, embeddings)</span>
                </li>
                <li className="flex items-center gap-2">
                  <FileText className="w-4 h-4 text-blue-600" />
                  <span><strong>{stats.documents.verified}</strong> documents are verified as official content</span>
                </li>
                <li className="flex items-center gap-2">
                  <FileText className="w-4 h-4 text-gray-600" />
                  <span><strong>{stats.documents.pending}</strong> documents are pending verification</span>
                </li>
              </ul>
            </div>

            {/* Progress Bar */}
            <div>
              <div className="flex items-center justify-between text-sm mb-2">
                <span className="text-gray-600">Processing Progress</span>
                <span className="text-gray-900 font-medium">
                  {stats.documents.total > 0 
                    ? Math.round((stats.documents.processed / stats.documents.total) * 100)
                    : 0}%
                </span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-3">
                <div
                  className="bg-gradient-to-r from-green-500 to-green-600 h-3 rounded-full transition-all duration-500"
                  style={{
                    width: `${stats.documents.total > 0 
                      ? (stats.documents.processed / stats.documents.total) * 100
                      : 0}%`
                  }}
                />
              </div>
            </div>
          </div>
        ) : (
          <div className="text-center py-12">
            <FileStack className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500">No documents uploaded yet</p>
            <p className="text-gray-400 text-sm mt-1">Upload your first document to see processing status</p>
          </div>
        )}
      </div>
    </div>
  );
}
