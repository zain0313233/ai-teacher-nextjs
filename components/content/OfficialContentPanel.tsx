'use client';

import { useCallback, useEffect, useState } from 'react';
import { BookOpen, Loader2, Search, Share2 } from 'lucide-react';
import { toast } from 'sonner';
import { api } from '@/lib/api';
import { BOARD_OPTIONS, CONTENT_LANGUAGES } from '@/lib/constants/boards';

type OfficialDoc = {
  id: string;
  fileName: string;
  subject?: string;
  board?: string;
  class?: string;
  level?: string;
  language?: string;
  documentType?: string;
  chapterNumber?: number;
  chapterName?: string;
  year?: number;
};

type Props = {
  variant?: 'library' | 'picker';
  classroomId?: string;
  defaultSubject?: string;
  defaultBoard?: string;
  onShared?: () => void;
};

const SUBJECTS = ['Physics', 'Chemistry', 'Biology', 'Mathematics', 'English', 'Urdu', 'Islamiat', 'Pakistan Studies'];

export default function OfficialContentPanel({
  variant = 'library',
  classroomId,
  defaultSubject = 'Physics',
  defaultBoard = '',
  onShared,
}: Props) {
  const [documents, setDocuments] = useState<OfficialDoc[]>([]);
  const [loading, setLoading] = useState(true);
  const [sharingId, setSharingId] = useState<string | null>(null);
  const [subject, setSubject] = useState(defaultSubject);
  const [board, setBoard] = useState(defaultBoard);
  const [language, setLanguage] = useState('');
  const [search, setSearch] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.getOfficialLibrary({
        subject: subject || undefined,
        board: board || undefined,
        language: language || undefined,
        search: search || undefined,
      });
      setDocuments(res.documents || []);
    } catch (e: any) {
      toast.error(e.message || 'Failed to load board content');
    } finally {
      setLoading(false);
    }
  }, [subject, board, language, search]);

  useEffect(() => {
    const timer = setTimeout(load, search ? 300 : 0);
    return () => clearTimeout(timer);
  }, [load, search]);

  const handleShare = async (doc: OfficialDoc) => {
    if (!classroomId) return;
    setSharingId(doc.id);
    try {
      await api.shareClassMaterial(classroomId, { documentId: doc.id });
      toast.success(`Shared "${doc.fileName}" to class`);
      onShared?.();
    } catch (e: any) {
      toast.error(e.message || 'Share failed');
    } finally {
      setSharingId(null);
    }
  };

  return (
    <div className="space-y-4">
      {variant === 'library' && (
        <div>
          <h2 className="text-white font-semibold flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-emerald-400" /> Board Content Library
          </h2>
          <p className="text-xs text-gray-500 mt-1">
            Official textbooks and materials uploaded by admins — ready to use in quizzes and classes.
          </p>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <select
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          className="bg-gray-900 border border-gray-700 text-white rounded-lg px-3 py-2 text-sm"
        >
          <option value="">All subjects</option>
          {SUBJECTS.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
        <select
          value={board}
          onChange={(e) => setBoard(e.target.value)}
          className="bg-gray-900 border border-gray-700 text-white rounded-lg px-3 py-2 text-sm"
        >
          <option value="">All boards</option>
          {BOARD_OPTIONS.map((b) => (
            <option key={b.value} value={b.value}>{b.label}</option>
          ))}
        </select>
        <select
          value={language}
          onChange={(e) => setLanguage(e.target.value)}
          className="bg-gray-900 border border-gray-700 text-white rounded-lg px-3 py-2 text-sm"
        >
          <option value="">All languages</option>
          {CONTENT_LANGUAGES.map((l) => (
            <option key={l.value} value={l.value}>{l.label}</option>
          ))}
        </select>
        <div className="flex items-center gap-2 bg-gray-900 border border-gray-700 rounded-lg px-3 sm:col-span-2 lg:col-span-1">
          <Search className="w-4 h-4 text-gray-500 shrink-0" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search..."
            className="flex-1 bg-transparent text-white py-2 text-sm outline-none min-w-0"
          />
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-10">
          <Loader2 className="w-7 h-7 animate-spin text-emerald-500" />
        </div>
      ) : documents.length === 0 ? (
        <p className="text-sm text-gray-500 text-center py-8">
          No official content matches your filters. Ask your admin to upload board textbooks.
        </p>
      ) : (
        <ul className="space-y-2">
          {documents.map((doc) => (
            <li
              key={doc.id}
              className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3 rounded-lg border border-gray-700/50 bg-gray-900/30"
            >
              <div className="min-w-0">
                <p className="text-sm text-white font-medium truncate">{doc.fileName}</p>
                <p className="text-xs text-gray-500 mt-0.5 flex flex-wrap gap-x-2">
                  {doc.subject && <span>{doc.subject}</span>}
                  {doc.board && <span>· {doc.board}</span>}
                  {doc.class && <span>· Class {doc.class}</span>}
                  {doc.language && <span>· {doc.language}</span>}
                  {doc.chapterNumber != null && (
                    <span>· Ch {doc.chapterNumber}{doc.chapterName ? `: ${doc.chapterName}` : ''}</span>
                  )}
                </p>
              </div>
              {variant === 'picker' && classroomId && (
                <button
                  type="button"
                  onClick={() => handleShare(doc)}
                  disabled={sharingId === doc.id}
                  className="shrink-0 inline-flex items-center justify-center gap-1.5 text-xs font-medium bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white px-3 py-2 rounded-lg"
                >
                  {sharingId === doc.id ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Share2 className="w-3.5 h-3.5" />
                  )}
                  Share to class
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
