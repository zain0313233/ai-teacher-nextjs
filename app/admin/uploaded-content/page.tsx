'use client';

import {
  Search, Download, Trash2, Library, FileText, BookOpen, CheckCircle2,
  Clock, AlertTriangle, Loader2, ChevronDown, Filter, BookMarked,
  Hash, Calendar, User, RefreshCw, X,
} from 'lucide-react';
import { useState, useEffect, useCallback } from 'react';
import { api } from '@/lib/api';
import { toast } from 'sonner';
import Link from 'next/link';

interface Chapter {
  id: string;
  chapterNumber: number;
  chapterName: string;
}

interface Document {
  id: string;
  fileName: string;
  fileType: string;
  fileUrl: string;
  fileSize: number;
  subject: string | null;
  level: string | null;
  class: string | null;
  educationSystem: string | null;
  documentType: string | null;
  board: string | null;
  chapterNumber: number | null;
  chapterName: string | null;
  uploadMode: string | null;
  isOfficial: boolean;
  verified: boolean;
  processed: boolean;
  uploadDate: string;
  chapters: Chapter[];
  user: { id: string; name: string; email: string };
}

function DeleteModal({
  doc,
  onConfirm,
  onCancel,
  loading,
}: {
  doc: Document;
  onConfirm: () => void;
  onCancel: () => void;
  loading: boolean;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-11 h-11 rounded-full bg-red-100 flex items-center justify-center flex-shrink-0">
            <AlertTriangle className="w-5 h-5 text-red-600" />
          </div>
          <div>
            <h3 className="text-base font-semibold text-gray-900">Delete Official Content</h3>
            <p className="text-sm text-gray-500">This will permanently remove the file and all indexed data</p>
          </div>
        </div>

        <div className="bg-red-50 border border-red-100 rounded-xl px-4 py-3 mb-6">
          <p className="text-sm font-medium text-gray-800 truncate">{doc.fileName}</p>
          <p className="text-xs text-gray-500 mt-0.5">
            {doc.subject} {doc.class ? `· Class ${doc.class}` : ''} {doc.board ? `· ${doc.board}` : ''}
          </p>
          {doc.chapters.length > 0 && (
            <p className="text-xs text-red-600 mt-1">
              ⚠ {doc.chapters.length} chapter{doc.chapters.length > 1 ? 's' : ''} will also be deleted
            </p>
          )}
        </div>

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
            className="flex-1 px-4 py-2.5 text-sm font-medium text-white bg-red-600 hover:bg-red-700 rounded-xl flex items-center justify-center gap-2 transition-colors disabled:opacity-50"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
            {loading ? 'Deleting...' : 'Delete Permanently'}
          </button>
        </div>
      </div>
    </div>
  );
}

const SUBJECTS = ['Mathematics', 'Physics', 'Chemistry', 'Biology', 'English', 'Urdu', 'Computer Science', 'Islamiat', 'Pakistan Studies'];
const DOC_TYPES = ['textbook', 'past_paper', 'notes', 'exercise'];

function formatBytes(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function formatDate(d: string) {
  return new Date(d).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
}

function StatusBadge({ processed }: { processed: boolean }) {
  return processed ? (
    <span className="inline-flex items-center gap-1 text-[11px] font-medium bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded-full">
      <CheckCircle2 className="w-3 h-3" /> Processed
    </span>
  ) : (
    <span className="inline-flex items-center gap-1 text-[11px] font-medium bg-amber-50 text-amber-700 px-2 py-0.5 rounded-full">
      <Clock className="w-3 h-3" /> Processing
    </span>
  );
}

const SUBJECT_COLORS: Record<string, string> = {
  Mathematics: 'bg-blue-100 text-blue-700',
  Physics: 'bg-violet-100 text-violet-700',
  Chemistry: 'bg-emerald-100 text-emerald-700',
  Biology: 'bg-rose-100 text-rose-700',
  English: 'bg-amber-100 text-amber-700',
  Urdu: 'bg-orange-100 text-orange-700',
  'Computer Science': 'bg-cyan-100 text-cyan-700',
  Islamiat: 'bg-teal-100 text-teal-700',
  'Pakistan Studies': 'bg-lime-100 text-lime-700',
};

export default function UploadedContentPage() {
  const [documents, setDocuments] = useState<Document[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterSubject, setFilterSubject] = useState('');
  const [filterType, setFilterType] = useState('');
  const [expandedDoc, setExpandedDoc] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Document | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [reprocessingId, setReprocessingId] = useState<string | null>(null);

  const loadContent = useCallback(async () => {
    try {
      setLoading(true);
      const res = await api.getAdminContent({
        subject: filterSubject || undefined,
        documentType: filterType || undefined,
        search: searchQuery || undefined,
      });
      const docs = res.documents || res.data || [];
      setDocuments(docs);
    } catch (err: any) {
      toast.error(err.message || 'Failed to load content');
    } finally {
      setLoading(false);
    }
  }, [filterSubject, filterType, searchQuery]);

  useEffect(() => {
    const t = setTimeout(() => loadContent(), 300);
    return () => clearTimeout(t);
  }, [loadContent]);

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      setDeleting(true);
      await api.deleteAdminContent(deleteTarget.id);
      setDocuments(prev => prev.filter(d => d.id !== deleteTarget.id));
      toast.success('Content deleted successfully');
      setDeleteTarget(null);
    } catch (err: any) {
      toast.error(err.message || 'Failed to delete');
    } finally {
      setDeleting(false);
    }
  };

  const handleReprocess = async (doc: Document) => {
    if (
      !confirm(
        `Reprocess "${doc.fileName}"?\n\nUses the same file in storage (no re-upload). Old Pinecone vectors are cleared, then text + figures are indexed again with current settings (e.g. class level).`,
      )
    ) {
      return;
    }
    try {
      setReprocessingId(doc.id);
      await api.reprocessAdminContent(doc.id);
      setDocuments(prev =>
        prev.map(d => (d.id === doc.id ? { ...d, processed: false } : d)),
      );
      toast.success('Reprocessing started — refresh in a few minutes when AI engine finishes');
    } catch (err: any) {
      toast.error(err.message || 'Reprocess failed');
    } finally {
      setReprocessingId(null);
    }
  };

  const handleDownload = (doc: Document) => {
    const link = document.createElement('a');
    link.href = doc.fileUrl;
    link.download = doc.fileName;
    link.target = '_blank';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success('Download started');
  };

  const clearFilters = () => {
    setSearchQuery('');
    setFilterSubject('');
    setFilterType('');
  };

  const hasFilters = searchQuery || filterSubject || filterType;

  // Stats
  const totalProcessed = documents.filter(d => d.processed).length;
  const subjects = new Set(documents.map(d => d.subject).filter(Boolean)).size;
  const totalSize = documents.reduce((s, d) => s + (d.fileSize || 0), 0);

  return (
    <>
      {deleteTarget && (
        <DeleteModal
          doc={deleteTarget}
          onConfirm={handleDelete}
          onCancel={() => setDeleteTarget(null)}
          loading={deleting}
        />
      )}

      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-admin-600 rounded-xl flex items-center justify-center">
              <Library className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Uploaded Content</h1>
              <p className="text-sm text-gray-500">Manage all officially uploaded textbooks and documents</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={loadContent}
              className="flex items-center gap-1.5 px-3 py-2 text-sm text-gray-600 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
            >
              <RefreshCw className="w-4 h-4" />
              Refresh
            </button>
            <Link
              href="/admin/content"
              className="flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-white bg-admin-600 hover:bg-admin-700 rounded-lg transition-colors"
            >
              + Upload New
            </Link>
          </div>
        </div>

        {/* Stat Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: 'Total Documents', value: documents.length, icon: FileText, color: 'bg-admin-500' },
            { label: 'Subjects', value: subjects, icon: BookOpen, color: 'bg-blue-500' },
            { label: 'Processed', value: totalProcessed, icon: CheckCircle2, color: 'bg-emerald-500' },
            { label: 'Total Size', value: formatBytes(totalSize), icon: Hash, color: 'bg-amber-500' },
          ].map(stat => {
            const Icon = stat.icon;
            return (
              <div key={stat.label} className="bg-white rounded-xl border border-gray-200 p-5">
                <div className={`${stat.color} w-10 h-10 rounded-xl flex items-center justify-center mb-3`}>
                  <Icon className="w-5 h-5 text-white" />
                </div>
                <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
                <p className="text-sm text-gray-500 mt-0.5">{stat.label}</p>
              </div>
            );
          })}
        </div>

        {/* Content Table */}
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
          {/* Filter Bar */}
          <div className="px-6 py-4 border-b border-gray-100 flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
            <h2 className="text-base font-semibold text-gray-900 flex-shrink-0">
              All Content
              <span className="ml-2 text-xs font-medium bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">
                {documents.length}
              </span>
            </h2>
            <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
              {/* Search */}
              <div className="relative flex-1 min-w-40 sm:w-52">
                <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search files..."
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  className="w-full pl-8 pr-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-admin-500"
                />
              </div>
              {/* Subject Filter */}
              <select
                value={filterSubject}
                onChange={e => setFilterSubject(e.target.value)}
                className="px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-admin-500"
              >
                <option value="">All Subjects</option>
                {SUBJECTS.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
              {/* Type Filter */}
              <select
                value={filterType}
                onChange={e => setFilterType(e.target.value)}
                className="px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-admin-500"
              >
                <option value="">All Types</option>
                {DOC_TYPES.map(t => (
                  <option key={t} value={t}>{t.replace('_', ' ').replace(/\b\w/g, c => c.toUpperCase())}</option>
                ))}
              </select>
              {/* Clear Filters */}
              {hasFilters && (
                <button
                  onClick={clearFilters}
                  className="flex items-center gap-1 px-2.5 py-2 text-xs text-gray-500 hover:text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
                >
                  <X className="w-3.5 h-3.5" /> Clear
                </button>
              )}
            </div>
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-20">
              <div className="text-center">
                <Loader2 className="w-8 h-8 text-admin-600 animate-spin mx-auto mb-3" />
                <p className="text-sm text-gray-500">Loading content...</p>
              </div>
            </div>
          ) : documents.length === 0 ? (
            <div className="text-center py-20">
              <div className="w-14 h-14 bg-gray-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <Library className="w-6 h-6 text-gray-400" />
              </div>
              <p className="font-medium text-gray-700">
                {hasFilters ? 'No content matches your filters' : 'No official content uploaded yet'}
              </p>
              <p className="text-sm text-gray-500 mt-1 mb-4">
                {hasFilters ? 'Try adjusting your search or filters' : 'Start by uploading textbooks or past papers'}
              </p>
              {hasFilters ? (
                <button onClick={clearFilters} className="text-sm text-admin-600 hover:text-admin-700 font-medium">
                  Clear filters
                </button>
              ) : (
                <Link href="/admin/content" className="text-sm text-admin-600 hover:text-admin-700 font-medium">
                  Upload Content →
                </Link>
              )}
            </div>
          ) : (
            <div className="divide-y divide-gray-100">
              {documents.map(doc => {
                const isExpanded = expandedDoc === doc.id;
                const subjectColor = SUBJECT_COLORS[doc.subject || ''] || 'bg-gray-100 text-gray-700';

                return (
                  <div key={doc.id} className="hover:bg-gray-50/60 transition-colors">
                    <div className="flex items-center gap-4 px-6 py-4">
                      {/* File Icon */}
                      <div className="w-9 h-9 bg-admin-50 border border-admin-100 rounded-lg flex items-center justify-center flex-shrink-0">
                        <FileText className="w-4 h-4 text-admin-600" />
                      </div>

                      {/* Info — click to expand */}
                      <div
                        className="flex-1 min-w-0 cursor-pointer"
                        onClick={() => setExpandedDoc(isExpanded ? null : doc.id)}
                      >
                        <p className="text-sm font-semibold text-gray-900 truncate">{doc.fileName}</p>
                        <div className="flex items-center gap-2 mt-1 flex-wrap">
                          {doc.subject && (
                            <span className={`text-[11px] font-medium px-2 py-0.5 rounded-full ${subjectColor}`}>
                              {doc.subject}
                            </span>
                          )}
                          {doc.class && <span className="text-xs text-gray-400">Class {doc.class}</span>}
                          {doc.board && <><span className="text-xs text-gray-300">·</span><span className="text-xs text-gray-400">{doc.board}</span></>}
                          {doc.chapterNumber && <><span className="text-xs text-gray-300">·</span><span className="text-xs text-gray-400">Ch. {doc.chapterNumber}</span></>}
                          <StatusBadge processed={doc.processed} />
                        </div>
                      </div>

                      {/* Meta */}
                      <div className="hidden lg:flex items-center gap-3 flex-shrink-0 text-xs text-gray-400">
                        <span>{formatBytes(doc.fileSize || 0)}</span>
                        <span className="text-gray-200">|</span>
                        <span>{formatDate(doc.uploadDate)}</span>
                        {doc.chapters.length > 0 && (
                          <>
                            <span className="text-gray-200">|</span>
                            <span className="flex items-center gap-1">
                              <BookMarked className="w-3 h-3" />
                              {doc.chapters.length} ch
                            </span>
                          </>
                        )}
                      </div>

                      {/* Action Buttons */}
                      <div className="flex items-center gap-1.5 flex-shrink-0">
                        <button
                          onClick={e => { e.stopPropagation(); handleReprocess(doc); }}
                          disabled={reprocessingId === doc.id}
                          title="Re-index from Supabase file (fixes metadata, no re-upload)"
                          className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-admin-700 bg-admin-50 hover:bg-admin-100 border border-admin-200 rounded-lg transition-colors disabled:opacity-50"
                        >
                          {reprocessingId === doc.id ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <RefreshCw className="w-3.5 h-3.5" />
                          )}
                          <span className="hidden sm:inline">Reprocess</span>
                        </button>
                        <button
                          onClick={e => { e.stopPropagation(); handleDownload(doc); }}
                          title="Download file"
                          className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-blue-700 bg-blue-50 hover:bg-blue-100 border border-blue-200 rounded-lg transition-colors"
                        >
                          <Download className="w-3.5 h-3.5" />
                          <span className="hidden sm:inline">Download</span>
                        </button>
                        <button
                          onClick={e => { e.stopPropagation(); setDeleteTarget(doc); }}
                          title="Delete content"
                          className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-red-600 bg-red-50 hover:bg-red-100 border border-red-200 rounded-lg transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span className="hidden sm:inline">Delete</span>
                        </button>
                        <button
                          onClick={() => setExpandedDoc(isExpanded ? null : doc.id)}
                          className="p-1.5 hover:bg-gray-100 rounded-lg transition-colors"
                        >
                          <ChevronDown className={`w-4 h-4 text-gray-400 transition-transform ${isExpanded ? 'rotate-180' : ''}`} />
                        </button>
                      </div>
                    </div>

                    {/* Expanded Details */}
                    {isExpanded && (
                      <div className="px-6 pb-5 ml-[3.25rem] border-l-2 border-admin-100">
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4 text-sm">
                          <div>
                            <p className="text-xs font-medium text-gray-500 mb-0.5">Document Type</p>
                            <p className="text-gray-800 capitalize">{doc.documentType?.replace('_', ' ') || '—'}</p>
                          </div>
                          <div>
                            <p className="text-xs font-medium text-gray-500 mb-0.5">Education System</p>
                            <p className="text-gray-800 capitalize">{doc.educationSystem?.replace('_', ' ') || '—'}</p>
                          </div>
                          <div>
                            <p className="text-xs font-medium text-gray-500 mb-0.5">Upload Mode</p>
                            <p className="text-gray-800 capitalize">{doc.uploadMode || '—'}</p>
                          </div>
                          <div>
                            <p className="text-xs font-medium text-gray-500 mb-0.5">Uploaded By</p>
                            <p className="text-gray-800 truncate">{doc.user?.name || 'Admin'}</p>
                          </div>
                          <div>
                            <p className="text-xs font-medium text-gray-500 mb-0.5">File Size</p>
                            <p className="text-gray-800">{formatBytes(doc.fileSize || 0)}</p>
                          </div>
                          <div>
                            <p className="text-xs font-medium text-gray-500 mb-0.5">Upload Date</p>
                            <p className="text-gray-800">{formatDate(doc.uploadDate)}</p>
                          </div>
                          {doc.chapterName && (
                            <div>
                              <p className="text-xs font-medium text-gray-500 mb-0.5">Chapter</p>
                              <p className="text-gray-800">{doc.chapterName}</p>
                            </div>
                          )}
                        </div>

                        {doc.chapters.length > 0 && (
                          <div>
                            <p className="text-xs font-semibold text-gray-600 mb-2">
                              Chapters Indexed ({doc.chapters.length})
                            </p>
                            <div className="flex flex-wrap gap-1.5">
                              {doc.chapters.map(ch => (
                                <span
                                  key={ch.id}
                                  className="text-[11px] bg-admin-50 text-admin-700 border border-admin-100 px-2 py-0.5 rounded-full"
                                >
                                  Ch {ch.chapterNumber}: {ch.chapterName}
                                </span>
                              ))}
                            </div>
                          </div>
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
