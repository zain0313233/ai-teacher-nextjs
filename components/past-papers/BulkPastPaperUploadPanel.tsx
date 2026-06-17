'use client';

import { useState } from 'react';
import { CheckCircle2, Loader2, Upload, XCircle } from 'lucide-react';
import ExtractionMethodBadge from '@/components/pattern/ExtractionMethodBadge';

type QueueItem = {
  id: string;
  file: File;
  status: 'pending' | 'uploading' | 'done' | 'error';
  message?: string;
};

interface Props {
  subject: string;
  className: string;
  board: string;
  examType: string;
  singleYear: number;
  isMultiYear: boolean;
  yearRange: { from: number; to: number };
  onComplete: () => void;
}

export default function BulkPastPaperUploadPanel({
  subject,
  className: classGrade,
  board,
  examType,
  singleYear,
  isMultiYear,
  yearRange,
  onComplete,
}: Props) {
  const [queue, setQueue] = useState<QueueItem[]>([]);
  const [processing, setProcessing] = useState(false);

  const addFiles = (files: FileList | null) => {
    if (!files?.length) return;
    const items: QueueItem[] = Array.from(files).map((file) => ({
      id: `${file.name}-${file.size}-${Date.now()}-${Math.random()}`,
      file,
      status: 'pending',
    }));
    setQueue((prev) => [...prev, ...items]);
  };

  const removeItem = (id: string) => {
    if (processing) return;
    setQueue((prev) => prev.filter((i) => i.id !== id));
  };

  const uploadOne = async (item: QueueItem) => {
    const token = localStorage.getItem('accessToken');
    const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api';
    const formData = new FormData();
    formData.append('file', item.file);
    formData.append('subject', subject);
    formData.append('class', classGrade);
    formData.append('board', board);
    formData.append('examType', examType);
    formData.append('isMultiYear', isMultiYear.toString());
    if (isMultiYear) {
      formData.append('yearFrom', yearRange.from.toString());
      formData.append('yearTo', yearRange.to.toString());
    } else {
      formData.append('year', singleYear.toString());
    }

    const response = await fetch(`${API_URL}/past-papers/upload`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      body: formData,
    });
    const data = await response.json();
    if (!data.success) throw new Error(data.message || 'Upload failed');
    return data.message as string;
  };

  const processQueue = async () => {
    if (!subject || !classGrade) {
      alert('Set subject and class in the form above before bulk upload');
      return;
    }
    if (queue.length === 0) return;

    setProcessing(true);
    let anySuccess = false;

    for (const item of queue) {
      if (item.status === 'done') continue;
      setQueue((prev) =>
        prev.map((q) => (q.id === item.id ? { ...q, status: 'uploading' } : q)),
      );
      try {
        const message = await uploadOne(item);
        anySuccess = true;
        setQueue((prev) =>
          prev.map((q) =>
            q.id === item.id ? { ...q, status: 'done', message } : q,
          ),
        );
      } catch (err: any) {
        setQueue((prev) =>
          prev.map((q) =>
            q.id === item.id
              ? { ...q, status: 'error', message: err.message || 'Failed' }
              : q,
          ),
        );
      }
    }

    setProcessing(false);
    if (anySuccess) onComplete();
  };

  const pendingCount = queue.filter((q) => q.status === 'pending').length;
  const doneCount = queue.filter((q) => q.status === 'done').length;

  return (
    <div className="border border-dashed border-gray-300 rounded-lg p-5 bg-gray-50/50">
      <div className="flex items-center gap-2 mb-3">
        <Upload className="w-5 h-5 text-blue-600" />
        <h3 className="font-semibold text-gray-900">Bulk upload queue</h3>
      </div>
      <p className="text-sm text-gray-600 mb-4">
        Select multiple PDFs or images. Each file uploads sequentially and starts AI extraction
        automatically. Review each paper before indexing.
      </p>

      <input
        type="file"
        accept=".pdf,image/*"
        multiple
        disabled={processing}
        onChange={(e) => {
          addFiles(e.target.files);
          e.target.value = '';
        }}
        className="block w-full text-sm text-gray-600 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-blue-600 file:text-white hover:file:bg-blue-700 disabled:opacity-50"
      />

      {queue.length > 0 && (
        <div className="mt-4 space-y-2 max-h-64 overflow-y-auto">
          {queue.map((item) => (
            <div
              key={item.id}
              className="flex items-center justify-between gap-3 bg-white border border-gray-200 rounded-lg px-3 py-2"
            >
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium text-gray-900 truncate">{item.file.name}</p>
                {item.message && (
                  <p className="text-xs text-gray-500 truncate">{item.message}</p>
                )}
              </div>
              <div className="flex items-center gap-2 shrink-0">
                {item.status === 'uploading' && (
                  <Loader2 className="w-4 h-4 animate-spin text-blue-600" />
                )}
                {item.status === 'done' && (
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                )}
                {item.status === 'error' && (
                  <XCircle className="w-4 h-4 text-red-500" />
                )}
                {item.status === 'pending' && !processing && (
                  <button
                    type="button"
                    onClick={() => removeItem(item.id)}
                    className="text-xs text-gray-400 hover:text-red-500"
                  >
                    Remove
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="flex flex-wrap items-center gap-3 mt-4">
        <button
          type="button"
          onClick={processQueue}
          disabled={processing || pendingCount === 0}
          className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white px-4 py-2 rounded-lg text-sm font-medium"
        >
          {processing ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Upload className="w-4 h-4" />
          )}
          {processing
            ? 'Uploading…'
            : `Upload ${pendingCount || queue.length} file(s)`}
        </button>
        {doneCount > 0 && (
          <span className="text-sm text-emerald-700">{doneCount} uploaded — extraction started</span>
        )}
      </div>

      <p className="text-xs text-gray-500 mt-3 flex flex-wrap items-center gap-2">
        After upload, extraction uses
        <ExtractionMethodBadge method="gemini_vision" compact />
        by default. Use Review to re-run with
        <ExtractionMethodBadge method="tesseract" compact />
        if needed.
      </p>
    </div>
  );
}
