'use client';

import { Search, Download, Eye, Calendar, Filter, Loader2 } from 'lucide-react';
import { useState, useEffect } from 'react';
import { api } from '@/lib/api';
import { toast } from 'sonner';

interface Exam {
  id: string;
  subject: string;
  class: string;
  section: string;
  examType: string;
  chapterStart: number | null;
  chapterEnd: number | null;
  topics: string[];
  fileUrls: string[];
  createdAt: string;
}

export default function ExamHistory() {
  const [searchQuery, setSearchQuery] = useState('');
  const [exams, setExams] = useState<Exam[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadExams();
  }, []);

  const loadExams = async () => {
    try {
      setLoading(true);
      const response = await api.getExams();
      // Extract exams array from response
      const examsData = Array.isArray(response) ? response : (response.exams || response.data || []);
      setExams(examsData);
    } catch (error: any) {
      toast.error(error.message || 'Failed to load exams');
    } finally {
      setLoading(false);
    }
  };

  const filteredExams = exams.filter(exam =>
    exam.subject.toLowerCase().includes(searchQuery.toLowerCase()) ||
    exam.class.toLowerCase().includes(searchQuery.toLowerCase()) ||
    exam.examType.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getExamTitle = (exam: Exam) => {
    const type = exam.examType.charAt(0).toUpperCase() + exam.examType.slice(1);
    return `${exam.subject} ${type} Exam`;
  };

  const handleDownload = (fileUrl: string) => {
    window.open(fileUrl, '_blank');
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Exam History</h1>
        <p className="text-gray-600">View and manage all your generated exams</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
          <p className="text-gray-600 text-sm mb-1">Total Exams</p>
          <p className="text-3xl font-bold text-gray-900">{exams.length}</p>
        </div>
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
          <p className="text-gray-600 text-sm mb-1">Subjects</p>
          <p className="text-3xl font-bold text-blue-600">{new Set(exams.map(e => e.subject)).size}</p>
        </div>
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
          <p className="text-gray-600 text-sm mb-1">This Week</p>
          <p className="text-3xl font-bold text-green-600">
            {exams.filter(e => {
              const examDate = new Date(e.createdAt);
              const weekAgo = new Date();
              weekAgo.setDate(weekAgo.getDate() - 7);
              return examDate >= weekAgo;
            }).length}
          </p>
        </div>
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
          <p className="text-gray-600 text-sm mb-1">Files Generated</p>
          <p className="text-3xl font-bold text-purple-600">{exams.reduce((sum, e) => sum + e.fileUrls.length, 0)}</p>
        </div>
      </div>

      {/* Search and Filter */}
      <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search exams..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent"
            />
          </div>
          <button className="flex items-center justify-center gap-2 px-6 py-3 border-2 border-gray-300 text-gray-700 rounded-lg hover:border-gray-400 transition-colors">
            <Filter className="w-5 h-5" />
            <span>Filter</span>
          </button>
          <button className="flex items-center justify-center gap-2 px-6 py-3 border-2 border-gray-300 text-gray-700 rounded-lg hover:border-gray-400 transition-colors">
            <Calendar className="w-5 h-5" />
            <span>Date Range</span>
          </button>
        </div>
      </div>

      {/* Exams List */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200">
        <div className="p-6 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-900">
            All Exams ({filteredExams.length})
          </h2>
        </div>
        
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
          </div>
        ) : filteredExams.length === 0 ? (
          <div className="text-center py-12">
            <Calendar className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600">No exams found</p>
            <p className="text-sm text-gray-500 mt-2">Generate your first exam to see it here</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-200">
            {filteredExams.map((exam) => (
              <div key={exam.id} className="p-6 hover:bg-gray-50 transition-colors">
                <div className="flex flex-col lg:flex-row lg:items-center gap-4">
                  {/* Exam Info */}
                  <div className="flex-1">
                    <h3 className="font-semibold text-gray-900 mb-2">{getExamTitle(exam)}</h3>
                    <div className="flex flex-wrap gap-4 text-sm text-gray-600">
                      <div className="flex items-center gap-2">
                        <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full">
                          {exam.subject}
                        </span>
                      </div>
                      <div className="flex items-center gap-1">
                        <span className="font-medium">Class:</span> {exam.class}
                      </div>
                      <div className="flex items-center gap-1">
                        <span className="font-medium">Section:</span> {exam.section}
                      </div>
                      <div className="flex items-center gap-1">
                        <Calendar className="w-4 h-4" />
                        {formatDate(exam.createdAt)} at {formatTime(exam.createdAt)}
                      </div>
                    </div>
                    {exam.chapterStart && exam.chapterEnd && (
                      <div className="mt-2 text-sm text-gray-600">
                        <span className="font-medium">Chapters:</span> {exam.chapterStart} - {exam.chapterEnd}
                      </div>
                    )}
                  </div>

                  {/* File Stats */}
                  <div className="flex gap-6 text-sm">
                    <div className="text-center">
                      <p className="text-gray-600">Files</p>
                      <p className="font-semibold text-gray-900">{exam.fileUrls.length}</p>
                    </div>
                    <div className="text-center">
                      <p className="text-gray-600">Topics</p>
                      <p className="font-semibold text-gray-900">{exam.topics.length}</p>
                    </div>
                    <div className="text-center border-l border-gray-300 pl-6">
                      <p className="text-gray-600">Type</p>
                      <p className="font-semibold text-blue-600 capitalize">{exam.examType}</p>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex gap-2">
                    {exam.fileUrls.map((fileUrl, index) => (
                      <button
                        key={index}
                        onClick={() => handleDownload(fileUrl)}
                        className="p-2 text-gray-600 hover:text-green-600 hover:bg-green-50 rounded-lg transition-colors"
                        title={`Download file ${index + 1}`}
                      >
                        <Download className="w-5 h-5" />
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
