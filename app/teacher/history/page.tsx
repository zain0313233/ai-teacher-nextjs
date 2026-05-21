'use client';

import {
  Search, Download, Calendar, Loader2, ClipboardList, BookOpen,
  CalendarDays, FileDown, Clock, Hash, ChevronDown, Trash2, AlertTriangle,
} from 'lucide-react';
import { useState, useEffect } from 'react';
import { api } from '@/lib/api';
import { toast } from 'sonner';
import Link from 'next/link';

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

function DeleteConfirmModal({
  exam,
  onConfirm,
  onCancel,
  loading,
}: {
  exam: Exam;
  onConfirm: () => void;
  onCancel: () => void;
  loading: boolean;
}) {
  const title = `${exam.subject} ${exam.examType.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join('-')} Exam`;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6 animate-in fade-in zoom-in-95 duration-200">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-full bg-red-100 flex items-center justify-center flex-shrink-0">
            <AlertTriangle className="w-5 h-5 text-red-600" />
          </div>
          <div>
            <h3 className="text-base font-semibold text-gray-900">Delete Exam</h3>
            <p className="text-sm text-gray-500">This action cannot be undone</p>
          </div>
        </div>
        <p className="text-sm text-gray-700 mb-6 bg-gray-50 rounded-lg px-4 py-3 border border-gray-100">
          Are you sure you want to delete <strong>{title}</strong>?
          {exam.fileUrls.length > 0 && (
            <span className="block mt-1 text-red-600 text-xs">
              ⚠ {exam.fileUrls.length} file{exam.fileUrls.length > 1 ? 's' : ''} will also be removed.
            </span>
          )}
        </p>
        <div className="flex gap-3">
          <button
            onClick={onCancel}
            disabled={loading}
            className="flex-1 px-4 py-2.5 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-xl transition-colors disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            disabled={loading}
            className="flex-1 px-4 py-2.5 text-sm font-medium text-white bg-red-600 hover:bg-red-700 rounded-xl transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
            {loading ? 'Deleting...' : 'Delete'}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function TeacherExamHistory() {
  const [searchQuery, setSearchQuery] = useState('');
  const [exams, setExams] = useState<Exam[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterType, setFilterType] = useState('');
  const [expandedExam, setExpandedExam] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Exam | null>(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => { loadExams(); }, []);

  const loadExams = async () => {
    try {
      setLoading(true);
      const response = await api.getExams();
      const examsData = Array.isArray(response) ? response : (response.exams || response.data || []);
      setExams(examsData);
    } catch (error: any) {
      toast.error(error.message || 'Failed to load exams');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      setDeleting(true);
      await api.deleteExam(deleteTarget.id);
      setExams(prev => prev.filter(e => e.id !== deleteTarget.id));
      toast.success('Exam deleted successfully');
      setDeleteTarget(null);
    } catch (error: any) {
      toast.error(error.message || 'Failed to delete exam');
    } finally {
      setDeleting(false);
    }
  };

  const handleDownload = (fileUrl: string, examTitle: string) => {
    const link = document.createElement('a');
    link.href = fileUrl;
    link.download = examTitle.replace(/\s+/g, '_') + '.docx';
    link.target = '_blank';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success('Download started');
  };

  const getExamTitle = (exam: Exam) => {
    const type = exam.examType.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join('-');
    return `${exam.subject} ${type} Exam`;
  };

  const formatDate = (d: string) =>
    new Date(d).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
  const formatTime = (d: string) =>
    new Date(d).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });

  const filteredExams = exams.filter(exam => {
    const matchesSearch =
      exam.subject.toLowerCase().includes(searchQuery.toLowerCase()) ||
      exam.class.toLowerCase().includes(searchQuery.toLowerCase()) ||
      exam.examType.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesSearch && (!filterType || exam.examType === filterType);
  });

  const uniqueTypes = [...new Set(exams.map(e => e.examType))];
  const thisWeekCount = exams.filter(e => new Date(e.createdAt) >= new Date(Date.now() - 7 * 86400000)).length;

  const subjectColor = (subject: string) => {
    const map: Record<string, { bg: string; text: string; dot: string }> = {
      Mathematics: { bg: 'bg-blue-50', text: 'text-blue-700', dot: 'bg-blue-500' },
      Physics: { bg: 'bg-violet-50', text: 'text-violet-700', dot: 'bg-violet-500' },
      Chemistry: { bg: 'bg-emerald-50', text: 'text-emerald-700', dot: 'bg-emerald-500' },
      Biology: { bg: 'bg-rose-50', text: 'text-rose-700', dot: 'bg-rose-500' },
      English: { bg: 'bg-amber-50', text: 'text-amber-700', dot: 'bg-amber-500' },
    };
    return map[subject] || { bg: 'bg-gray-50', text: 'text-gray-700', dot: 'bg-gray-400' };
  };

  return (
    <>
      {deleteTarget && (
        <DeleteConfirmModal
          exam={deleteTarget}
          onConfirm={handleDelete}
          onCancel={() => setDeleteTarget(null)}
          loading={deleting}
        />
      )}

      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center">
              <ClipboardList className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Exam History</h1>
              <p className="text-sm text-gray-500">View and manage all your generated exams</p>
            </div>
          </div>
          <span className="text-sm text-gray-500 bg-gray-100 px-3 py-1.5 rounded-lg font-medium">
            {exams.length} exam{exams.length !== 1 ? 's' : ''}
          </span>
        </div>

        {/* Stat Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: 'Total Exams', value: exams.length, icon: ClipboardList, iconBg: 'bg-blue-500' },
            { label: 'Subjects', value: new Set(exams.map(e => e.subject)).size, icon: BookOpen, iconBg: 'bg-emerald-500' },
            { label: 'This Week', value: thisWeekCount, icon: CalendarDays, iconBg: 'bg-amber-500' },
            { label: 'Files Generated', value: exams.reduce((s, e) => s + (e.fileUrls?.length || 0), 0), icon: FileDown, iconBg: 'bg-purple-500' },
          ].map((stat) => {
            const Icon = stat.icon;
            return (
              <div key={stat.label} className="bg-white rounded-xl border border-gray-200 p-5">
                <div className={`${stat.iconBg} w-10 h-10 rounded-xl flex items-center justify-center mb-3`}>
                  <Icon className="w-5 h-5 text-white" />
                </div>
                <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
                <p className="text-sm text-gray-500 mt-0.5">{stat.label}</p>
              </div>
            );
          })}
        </div>

        {/* Exam List */}
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
          {/* Search & Filter */}
          <div className="px-6 py-4 border-b border-gray-100 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <h2 className="text-base font-semibold text-gray-900">
              All Exams
              <span className="ml-2 text-xs font-medium bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">
                {filteredExams.length}
              </span>
            </h2>
            <div className="flex items-center gap-3 w-full sm:w-auto">
              <div className="relative flex-1 sm:w-56">
                <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-8 pr-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                />
              </div>
              {uniqueTypes.length > 1 && (
                <select
                  value={filterType}
                  onChange={(e) => setFilterType(e.target.value)}
                  className="px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  <option value="">All Types</option>
                  {uniqueTypes.map(t => (
                    <option key={t} value={t}>{t.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join('-')}</option>
                  ))}
                </select>
              )}
            </div>
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-16">
              <div className="text-center">
                <Loader2 className="w-8 h-8 text-indigo-600 animate-spin mx-auto mb-3" />
                <p className="text-sm text-gray-500">Loading exams...</p>
              </div>
            </div>
          ) : filteredExams.length === 0 ? (
            <div className="text-center py-16">
              <div className="w-14 h-14 bg-gray-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <ClipboardList className="w-6 h-6 text-gray-400" />
              </div>
              <p className="font-medium text-gray-700">No exams found</p>
              <p className="text-sm text-gray-500 mt-1 mb-4">Generate your first exam to see it here</p>
              <Link
                href="/teacher/generate"
                className="inline-flex items-center gap-2 text-sm font-medium text-indigo-600 hover:text-indigo-700"
              >
                Generate Exam →
              </Link>
            </div>
          ) : (
            <div className="divide-y divide-gray-100">
              {filteredExams.map((exam) => {
                const sc = subjectColor(exam.subject);
                const isExpanded = expandedExam === exam.id;
                const hasFiles = exam.fileUrls?.length > 0;

                return (
                  <div key={exam.id} className="hover:bg-gray-50/50 transition-colors group">
                    <div className="flex items-center gap-4 px-6 py-4">
                      {/* Subject Color Bar */}
                      <div
                        className={`w-1 h-12 rounded-full ${sc.dot} flex-shrink-0 cursor-pointer`}
                        onClick={() => setExpandedExam(isExpanded ? null : exam.id)}
                      />

                      {/* Main Info — clickable to expand */}
                      <div
                        className="flex-1 min-w-0 cursor-pointer"
                        onClick={() => setExpandedExam(isExpanded ? null : exam.id)}
                      >
                        <p className="text-sm font-semibold text-gray-900 truncate">{getExamTitle(exam)}</p>
                        <div className="flex items-center gap-2 mt-1 flex-wrap">
                          <span className={`inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded-full ${sc.bg} ${sc.text}`}>
                            <span className={`w-1.5 h-1.5 rounded-full ${sc.dot}`} />
                            {exam.subject}
                          </span>
                          <span className="text-xs text-gray-400">Class {exam.class}</span>
                          {exam.section && <><span className="text-xs text-gray-300">|</span><span className="text-xs text-gray-400">Sec. {exam.section}</span></>}
                          {exam.chapterStart && exam.chapterEnd && <><span className="text-xs text-gray-300">|</span><span className="text-xs text-gray-400">Ch. {exam.chapterStart}-{exam.chapterEnd}</span></>}
                        </div>
                      </div>

                      {/* Compact Stats */}
                      <div className="hidden sm:flex items-center gap-2 flex-shrink-0">
                        <div className="flex items-center gap-1.5 bg-gray-50 px-2.5 py-1.5 rounded-lg">
                          <Hash className="w-3 h-3 text-gray-400" />
                          <span className="text-xs font-semibold text-gray-700">{exam.topics?.length || 0}</span>
                          <span className="text-[10px] text-gray-400">topics</span>
                        </div>
                        <span className="text-[11px] font-medium text-indigo-600 bg-indigo-50 px-2 py-1 rounded-full capitalize">
                          {exam.examType.split('-').join(' ')}
                        </span>
                        <div className="hidden md:flex items-center gap-1.5 text-xs text-gray-400">
                          <Clock className="w-3 h-3" />
                          {formatDate(exam.createdAt)}
                        </div>
                      </div>

                      {/* Action Buttons */}
                      <div className="flex items-center gap-1.5 flex-shrink-0">
                        {/* Download Button */}
                        {hasFiles ? (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              exam.fileUrls.forEach(url => handleDownload(url, getExamTitle(exam)));
                            }}
                            title="Download exam"
                            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-blue-700 bg-blue-50 hover:bg-blue-100 border border-blue-200 rounded-lg transition-colors"
                          >
                            <Download className="w-3.5 h-3.5" />
                            <span className="hidden sm:inline">Download</span>
                          </button>
                        ) : (
                          <span
                            title="No file stored"
                            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-gray-400 bg-gray-50 border border-gray-200 rounded-lg cursor-not-allowed"
                          >
                            <Download className="w-3.5 h-3.5" />
                            <span className="hidden sm:inline">No File</span>
                          </span>
                        )}

                        {/* Delete Button */}
                        <button
                          onClick={(e) => { e.stopPropagation(); setDeleteTarget(exam); }}
                          title="Delete exam"
                          className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-red-600 bg-red-50 hover:bg-red-100 border border-red-200 rounded-lg transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span className="hidden sm:inline">Delete</span>
                        </button>

                        {/* Expand Toggle */}
                        <button
                          onClick={() => setExpandedExam(isExpanded ? null : exam.id)}
                          className="p-1.5 hover:bg-gray-100 rounded-lg transition-colors"
                        >
                          <ChevronDown className={`w-4 h-4 text-gray-400 transition-transform ${isExpanded ? 'rotate-180' : ''}`} />
                        </button>
                      </div>
                    </div>

                    {/* Expanded Panel */}
                    {isExpanded && (
                      <div className="px-6 pb-5 ml-[2.85rem] border-l-2 border-gray-100">
                        <div className="flex items-center gap-1.5 text-xs text-gray-500 mb-3">
                          <Calendar className="w-3 h-3" />
                          {formatDate(exam.createdAt)} at {formatTime(exam.createdAt)}
                        </div>

                        {exam.topics?.length > 0 && (
                          <div className="mb-4">
                            <p className="text-xs font-semibold text-gray-600 mb-1.5">Topics</p>
                            <div className="flex flex-wrap gap-1.5">
                              {exam.topics.map((t, i) => (
                                <span key={i} className="text-[11px] bg-gray-100 text-gray-600 px-2 py-0.5 rounded">
                                  {t}
                                </span>
                              ))}
                            </div>
                          </div>
                        )}

                        {hasFiles ? (
                          <div>
                            <p className="text-xs font-semibold text-gray-600 mb-1.5">Files</p>
                            <div className="flex flex-wrap gap-2">
                              {exam.fileUrls.map((fileUrl, index) => (
                                <button
                                  key={index}
                                  onClick={() => handleDownload(fileUrl, `${getExamTitle(exam)}_${index + 1}`)}
                                  className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-600 hover:text-blue-700 bg-blue-50 hover:bg-blue-100 px-3 py-1.5 rounded-lg transition-colors border border-blue-200"
                                >
                                  <FileDown className="w-3 h-3" />
                                  {exam.fileUrls.length > 1 ? `File #${index + 1}` : 'Download Exam'}
                                </button>
                              ))}
                            </div>
                          </div>
                        ) : (
                          <p className="text-xs text-gray-400 italic">
                            No downloadable file stored for this exam.
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </>
  );
}
