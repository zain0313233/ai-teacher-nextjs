import Link from 'next/link';
import { FileText, BookCheck, TrendingUp, Clock, Layout } from 'lucide-react';

export default function Dashboard() {
  const stats = [
    {
      label: 'Total Documents',
      value: '24',
      icon: FileText,
      color: 'bg-blue-500',
      change: '+3 this week'
    },
    {
      label: 'Exams Generated',
      value: '48',
      icon: BookCheck,
      color: 'bg-green-500',
      change: '+12 this month'
    },
    {
      label: 'Success Rate',
      value: '94%',
      icon: TrendingUp,
      color: 'bg-purple-500',
      change: '+2% from last month'
    },
    {
      label: 'Time Saved',
      value: '32h',
      icon: Clock,
      color: 'bg-orange-500',
      change: 'This month'
    }
  ];

  const recentActivity = [
    {
      id: 1,
      title: 'Mathematics Mid-Term Exam',
      subject: 'Mathematics',
      class: 'Grade 10',
      date: '2026-03-10',
      time: '2:30 PM'
    },
    {
      id: 2,
      title: 'Physics Chapter 5 Test',
      subject: 'Physics',
      class: 'Grade 11',
      date: '2026-03-09',
      time: '11:15 AM'
    },
    {
      id: 3,
      title: 'Chemistry Final Exam',
      subject: 'Chemistry',
      class: 'Grade 12',
      date: '2026-03-08',
      time: '4:45 PM'
    }
  ];

  const recentDocuments = [
    { id: 1, name: 'Chapter 5 - Thermodynamics.pdf', subject: 'Physics', uploadedAt: '2 days ago' },
    { id: 2, name: 'Algebra Model Paper 2025.docx', subject: 'Mathematics', uploadedAt: '3 days ago' },
    { id: 3, name: 'Organic Chemistry Notes.pdf', subject: 'Chemistry', uploadedAt: '5 days ago' }
  ];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Dashboard</h1>
        <p className="text-gray-600">Welcome back! Here's what's happening with your exams.</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <div key={stat.label} className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
              <div className="flex items-center justify-between mb-4">
                <div className={`w-12 h-12 ${stat.color} rounded-lg flex items-center justify-center`}>
                  <Icon className="w-6 h-6 text-white" />
                </div>
              </div>
              <p className="text-gray-600 text-sm mb-1">{stat.label}</p>
              <p className="text-3xl font-bold text-gray-900 mb-2">{stat.value}</p>
              <p className="text-xs text-gray-500">{stat.change}</p>
            </div>
          );
        })}
      </div>

      {/* Quick Actions */}
      <div className="grid lg:grid-cols-2 gap-6">
        <div className="bg-gradient-to-r from-blue-600 to-blue-700 rounded-xl p-8 text-white">
          <h2 className="text-2xl font-bold mb-2">Ready to create a new exam?</h2>
          <p className="text-blue-100 mb-6">Generate a custom exam paper in just a few clicks</p>
          <Link
            href="/dashboard/generate"
            className="inline-block bg-white text-blue-600 px-6 py-3 rounded-lg hover:bg-blue-50 transition-colors"
          >
            Generate New Exam
          </Link>
        </div>

        <div className="bg-gradient-to-r from-purple-600 to-purple-700 rounded-xl p-8 text-white">
          <div className="flex items-center gap-3 mb-2">
            <Layout className="w-6 h-6" />
            <h2 className="text-2xl font-bold">Paper Patterns</h2>
          </div>
          <p className="text-purple-100 mb-6">Create reusable exam templates for faster generation</p>
          <Link
            href="/dashboard/patterns"
            className="inline-block bg-white text-purple-600 px-6 py-3 rounded-lg hover:bg-purple-50 transition-colors"
          >
            Manage Patterns
          </Link>
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-8">
        {/* Recent Activity */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200">
          <div className="p-6 border-b border-gray-200">
            <h2 className="text-xl font-semibold text-gray-900">Recent Activity</h2>
          </div>
          <div className="p-6">
            <div className="space-y-4">
              {recentActivity.map((activity) => (
                <div key={activity.id} className="flex items-start gap-4 pb-4 border-b border-gray-100 last:border-0">
                  <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center flex-shrink-0">
                    <BookCheck className="w-5 h-5 text-blue-600" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-gray-900">{activity.title}</p>
                    <p className="text-sm text-gray-600">
                      {activity.subject} • {activity.class}
                    </p>
                    <p className="text-xs text-gray-500 mt-1">
                      {activity.date} at {activity.time}
                    </p>
                  </div>
                </div>
              ))}
            </div>
            <Link
              href="/dashboard/history"
              className="block mt-6 text-center text-blue-600 hover:text-blue-700 font-medium"
            >
              View All History →
            </Link>
          </div>
        </div>

        {/* Recent Documents */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200">
          <div className="p-6 border-b border-gray-200">
            <h2 className="text-xl font-semibold text-gray-900">Recent Documents</h2>
          </div>
          <div className="p-6">
            <div className="space-y-4">
              {recentDocuments.map((doc) => (
                <div key={doc.id} className="flex items-start gap-4 pb-4 border-b border-gray-100 last:border-0">
                  <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center flex-shrink-0">
                    <FileText className="w-5 h-5 text-gray-600" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-gray-900 truncate">{doc.name}</p>
                    <p className="text-sm text-gray-600">{doc.subject}</p>
                    <p className="text-xs text-gray-500 mt-1">{doc.uploadedAt}</p>
                  </div>
                </div>
              ))}
            </div>
            <Link
              href="/dashboard/documents"
              className="block mt-6 text-center text-blue-600 hover:text-blue-700 font-medium"
            >
              View All Documents →
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
