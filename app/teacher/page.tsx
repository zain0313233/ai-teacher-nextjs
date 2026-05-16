'use client';

import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { FileText, Sparkles, History, TrendingUp, BookOpen, FileStack } from 'lucide-react';
import Link from 'next/link';

export default function TeacherDashboard() {
  const [stats, setStats] = useState({
    totalDocuments: 0,
    totalExams: 0,
    totalPatterns: 0,
    totalPastPapers: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    try {
      // Load user stats
      const [documents, exams, patterns, pastPapers] = await Promise.all([
        api.getDocuments().catch(() => ({ documents: [] })),
        api.getExamHistory().catch(() => ({ exams: [] })),
        api.getPatterns().catch(() => ({ patterns: [] })),
        api.getPastPapers().catch(() => ({ pastPapers: [] })),
      ]);

      setStats({
        totalDocuments: documents.documents?.length || 0,
        totalExams: exams.exams?.length || 0,
        totalPatterns: patterns.patterns?.length || 0,
        totalPastPapers: pastPapers.pastPapers?.length || 0,
      });
    } catch (error) {
      console.error('Error loading stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const statCards = [
    {
      title: 'Documents',
      value: stats.totalDocuments,
      icon: FileText,
      color: 'bg-blue-500',
      link: '/teacher/documents',
    },
    {
      title: 'Past Papers',
      value: stats.totalPastPapers,
      icon: FileStack,
      color: 'bg-purple-500',
      link: '/teacher/past-papers',
    },
    {
      title: 'Paper Patterns',
      value: stats.totalPatterns,
      icon: TrendingUp,
      color: 'bg-green-500',
      link: '/teacher/patterns',
    },
    {
      title: 'Generated Exams',
      value: stats.totalExams,
      icon: Sparkles,
      color: 'bg-orange-500',
      link: '/teacher/history',
    },
  ];

  const quickActions = [
    {
      title: 'Upload Document',
      description: 'Upload textbooks and study materials',
      icon: FileText,
      link: '/teacher/documents',
      color: 'bg-blue-50 text-blue-600 hover:bg-blue-100',
    },
    {
      title: 'Upload Past Paper',
      description: 'Upload and analyze past examination papers',
      icon: FileStack,
      link: '/teacher/past-papers',
      color: 'bg-purple-50 text-purple-600 hover:bg-purple-100',
    },
    {
      title: 'Analyze Patterns',
      description: 'View paper pattern analysis and trends',
      icon: TrendingUp,
      link: '/teacher/paper-patterns',
      color: 'bg-green-50 text-green-600 hover:bg-green-100',
    },
    {
      title: 'Generate Exam',
      description: 'Create custom exam papers with AI',
      icon: Sparkles,
      link: '/teacher/generate',
      color: 'bg-orange-50 text-orange-600 hover:bg-orange-100',
    },
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Teacher Dashboard</h1>
        <p className="text-gray-600 mt-2">
          Welcome back! Manage your teaching materials and generate exams.
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((stat) => {
          const Icon = stat.icon;
          return (
            <Link
              key={stat.title}
              href={stat.link}
              className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">{stat.title}</p>
                  <p className="text-3xl font-bold text-gray-900 mt-2">{stat.value}</p>
                </div>
                <div className={`${stat.color} p-3 rounded-lg`}>
                  <Icon className="w-6 h-6 text-white" />
                </div>
              </div>
            </Link>
          );
        })}
      </div>

      {/* Quick Actions */}
      <div>
        <h2 className="text-xl font-semibold text-gray-900 mb-4">Quick Actions</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {quickActions.map((action) => {
            const Icon = action.icon;
            return (
              <Link
                key={action.title}
                href={action.link}
                className={`${action.color} rounded-lg p-6 transition-colors`}
              >
                <Icon className="w-8 h-8 mb-3" />
                <h3 className="font-semibold mb-1">{action.title}</h3>
                <p className="text-sm opacity-80">{action.description}</p>
              </Link>
            );
          })}
        </div>
      </div>

      {/* Recent Activity */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">Getting Started</h2>
        <div className="space-y-4">
          <div className="flex items-start gap-4">
            <div className="w-8 h-8 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center flex-shrink-0">
              1
            </div>
            <div>
              <h3 className="font-medium text-gray-900">Upload Your Materials</h3>
              <p className="text-sm text-gray-600">
                Start by uploading textbooks, notes, and past papers to build your content library.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-4">
            <div className="w-8 h-8 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center flex-shrink-0">
              2
            </div>
            <div>
              <h3 className="font-medium text-gray-900">Analyze Paper Patterns</h3>
              <p className="text-sm text-gray-600">
                Review past paper patterns to understand question trends and important topics.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-4">
            <div className="w-8 h-8 bg-blue-100 text-blue-600 rounded-full flex-shrink-0 flex items-center justify-center">
              3
            </div>
            <div>
              <h3 className="font-medium text-gray-900">Generate Custom Exams</h3>
              <p className="text-sm text-gray-600">
                Use AI to create custom exam papers based on your uploaded content and patterns.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
