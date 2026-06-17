'use client';

import { useEffect, useState } from 'react';
import { FileText, Loader2, Search, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { api } from '@/lib/api';
import TextbookUploadPanel from '@/components/upload/TextbookUploadPanel';

interface Document {
  id: string;
  fileName: string;
  fileType: string;
  fileSize: number;
  uploadDate: string;
  processed: boolean;
  subject?: string;
  chapterNumber?: number;
  chapterName?: string;
  documentType?: string;
}

export default function DocumentsLibraryPage() {
  const [documents, setDocuments] = useState<Document[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [subject, setSubject] = useState('Physics');

  const loadDocuments = async () => {
    try {
      setLoading(true);
      const response = await api.getDocuments();
      const docs = Array.isArray(response) ? response : (response.documents || response.data || []);
      setDocuments(docs);
    } catch (error: any) {
      toast.error(error.message || 'Failed to load documents');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDocuments();
    const interval = setInterval(() => {
      if (documents.some((d) => !d.processed)) loadDocuments();
    }, 8000);
    return () => clearInterval(interval);
  }, []);

  const filtered = documents.filter((d) =>
    d.fileName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (d.subject || '').toLowerCase().includes(searchQuery.toLowerCase()),
  );

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this document?')) return;
    try {
      await api.deleteDocument(id);
      toast.success('Document deleted');
      loadDocuments();
    } catch (error: any) {
      toast.error(error.message || 'Delete failed');
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Documents</h1>
        <p className="text-sm text-gray-400 mt-1">Upload textbooks with chapter splitting and manage your library</p>
      </div>

      <TextbookUploadPanel
        variant="student"
        subject={subject}
        onSubjectChange={setSubject}
        onSuccess={loadDocuments}
      />

      <div className="bg-gray-800/50 border border-gray-700/50 rounded-xl p-5">
        <div className="flex items-center gap-2 mb-4 bg-gray-900 border border-gray-700 rounded-lg px-3">
          <Search className="w-4 h-4 text-gray-500" />
          <input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search documents..."
            className="flex-1 bg-transparent text-white py-2.5 text-sm outline-none"
          />
        </div>

        {loading ? (
          <div className="flex justify-center py-10">
            <Loader2 className="w-8 h-8 animate-spin text-violet-500" />
          </div>
        ) : filtered.length === 0 ? (
          <p className="text-sm text-gray-500 text-center py-8">No documents found</p>
        ) : (
          <ul className="space-y-2">
            {filtered.map((doc) => (
              <li
                key={doc.id}
                className="flex items-center justify-between gap-3 p-3 rounded-lg border border-gray-700/50 bg-gray-900/30"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <FileText className="w-5 h-5 text-violet-400 shrink-0" />
                  <div className="min-w-0">
                    <p className="text-sm text-white truncate">{doc.fileName}</p>
                    <p className="text-xs text-gray-500">
                      {doc.subject || '—'}
                      {doc.chapterNumber ? ` · Ch ${doc.chapterNumber}${doc.chapterName ? `: ${doc.chapterName}` : ''}` : ''}
                      {doc.documentType ? ` · ${doc.documentType}` : ''}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span className={`text-xs px-2 py-0.5 rounded-full ${doc.processed ? 'bg-emerald-900/50 text-emerald-400' : 'bg-amber-900/50 text-amber-400'}`}>
                    {doc.processed ? 'Ready' : 'Processing'}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleDelete(doc.id)}
                    className="p-1.5 text-red-400 hover:text-red-300 rounded-lg"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
