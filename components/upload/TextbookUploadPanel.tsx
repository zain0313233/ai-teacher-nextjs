'use client';

import { useState, useEffect } from 'react';
import dynamic from 'next/dynamic';
import { PDFDocument } from 'pdf-lib';
import {
  Upload, FileText, CheckCircle, X, Loader, Plus, Trash2,
  BookOpen, Scissors, ChevronRight, AlertCircle, Crosshair,
} from 'lucide-react';
import type { SelectMode } from '@/components/upload/PdfPageStrip';
import type { ChapterRange, SplitProgress, TextbookFormData, UploadStatus } from '@/components/upload/types';
import {
  buildTextbookFormData,
  CHAPTER_COLORS,
  CHAPTER_COLORS_DARK,
  detectPdfPageCount,
  EDUCATION_SYSTEMS,
  LEVELS,
  splitPdfChapter,
  SUBJECTS,
  uploadTextbookFormData,
} from '@/lib/upload/textbookUpload';

const PdfPageStrip = dynamic(() => import('@/components/upload/PdfPageStrip'), { ssr: false });

export interface TextbookUploadPanelProps {
  variant: 'admin' | 'student';
  subject: string;
  onSubjectChange?: (subject: string) => void;
  lockSubject?: boolean;
  defaultLevel?: string;
  defaultClass?: string;
  defaultEducationSystem?: string;
  onSuccess?: () => void;
}

const UPLOAD_MODES = [
  { val: 'fullbook' as const, label: 'Full Book', desc: 'Auto chapter detection', icon: '📚' },
  { val: 'chapter' as const, label: 'Single Chapter', desc: 'One chapter only', icon: '📄' },
  { val: 'manual' as const, label: 'Multiple Chapters', desc: 'Split by page range', icon: '✂️' },
];

export default function TextbookUploadPanel({
  variant,
  subject,
  onSubjectChange,
  lockSubject = false,
  defaultLevel = 'matric',
  defaultClass = '10',
  defaultEducationSystem = 'punjab_board',
  onSuccess,
}: TextbookUploadPanelProps) {
  const isAdmin = variant === 'admin';
  const accent = isAdmin ? 'admin' : 'violet';

  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [pdfTotalPages, setPdfTotalPages] = useState(0);
  const [chapterRanges, setChapterRanges] = useState<ChapterRange[]>([
    { id: 1, chapterNumber: 1, chapterName: '', fromPage: 1, toPage: 20 },
  ]);
  const [splitProgress, setSplitProgress] = useState<SplitProgress[]>([]);
  const [isSplitting, setIsSplitting] = useState(false);
  const [allDone, setAllDone] = useState(false);
  const [selectMode, setSelectMode] = useState<SelectMode | null>(null);
  const [showStrip, setShowStrip] = useState(true);

  const [formData, setFormData] = useState<TextbookFormData>({
    educationSystem: defaultEducationSystem,
    level: defaultLevel,
    class: defaultClass,
    subject,
    language: 'english',
    uploadMode: 'fullbook',
    chapterNumber: '',
    chapterName: '',
  });

  useEffect(() => {
    setFormData((f) => ({ ...f, subject }));
  }, [subject]);

  const chapterColorPalette = isAdmin ? CHAPTER_COLORS : CHAPTER_COLORS_DARK;

  const cardCls = isAdmin
    ? 'bg-white rounded-2xl border border-gray-200 shadow-sm p-6'
    : 'bg-gray-800/50 border border-gray-700/50 rounded-xl p-5';
  const labelCls = isAdmin
    ? 'block text-sm font-semibold text-gray-700 mb-3'
    : 'block text-xs font-medium text-gray-400 mb-2';
  const inputCls = isAdmin
    ? 'w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-admin-500 focus:border-transparent'
    : 'w-full bg-gray-900 border border-gray-700 text-white rounded-lg px-3 py-2 text-sm';
  const modeActiveCls = isAdmin
    ? 'border-admin-600 bg-admin-50'
    : 'border-violet-500 bg-violet-900/30';
  const modeIdleCls = isAdmin
    ? 'border-gray-200 hover:border-gray-300'
    : 'border-gray-700 hover:border-gray-600';
  const btnPrimaryCls = isAdmin
    ? 'bg-gradient-to-r from-admin-600 to-indigo-600 hover:from-admin-700 hover:to-indigo-700'
    : 'bg-violet-600 hover:bg-violet-700';

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0];
    if (!selected) return;
    setFile(selected);
    setSuccess(false);
    setSplitProgress([]);
    setAllDone(false);
    if (formData.uploadMode === 'manual') {
      setPdfTotalPages(await detectPdfPageCount(selected));
    }
  };

  useEffect(() => {
    if (formData.uploadMode === 'manual' && file) {
      detectPdfPageCount(file).then(setPdfTotalPages);
    }
  }, [formData.uploadMode, file]);

  const addChapterRange = () => {
    const last = chapterRanges[chapterRanges.length - 1];
    setChapterRanges([
      ...chapterRanges,
      {
        id: Date.now(),
        chapterNumber: last.chapterNumber + 1,
        chapterName: '',
        fromPage: last.toPage + 1,
        toPage: last.toPage + 20,
      },
    ]);
  };

  const removeChapterRange = (id: number) => {
    if (chapterRanges.length === 1) return;
    setChapterRanges(chapterRanges.filter((r) => r.id !== id));
  };

  const updateRange = (id: number, field: keyof ChapterRange, value: string | number) => {
    setChapterRanges(chapterRanges.map((r) => (r.id === id ? { ...r, [field]: value } : r)));
  };

  const handleSubmit = async () => {
    if (!file) {
      alert('Please select a file');
      return;
    }
    setUploading(true);
    setSuccess(false);
    try {
      const fd = buildTextbookFormData(variant, file, formData, {
        uploadMode: formData.uploadMode,
        chapterNumber: formData.uploadMode === 'chapter' ? formData.chapterNumber : undefined,
        chapterName: formData.uploadMode === 'chapter' ? formData.chapterName : undefined,
      });
      await uploadTextbookFormData(variant, fd);
      setSuccess(true);
      setFile(null);
      onSuccess?.();
      setTimeout(() => setSuccess(false), 6000);
    } catch (err: any) {
      alert(err.message || 'Upload failed. Please try again.');
    } finally {
      setUploading(false);
    }
  };

  const handleSplitUpload = async () => {
    if (!file) {
      alert('Please upload a PDF first');
      return;
    }
    for (const r of chapterRanges) {
      if (!r.chapterName.trim()) {
        alert(`Enter a name for Chapter ${r.chapterNumber}`);
        return;
      }
      if (r.fromPage > r.toPage) {
        alert(`Chapter ${r.chapterNumber}: "From Page" must be ≤ "To Page"`);
        return;
      }
      if (pdfTotalPages > 0 && r.toPage > pdfTotalPages) {
        alert(`Chapter ${r.chapterNumber}: Page ${r.toPage} exceeds total pages (${pdfTotalPages})`);
        return;
      }
    }
    setIsSplitting(true);
    setAllDone(false);
    const progress: SplitProgress[] = chapterRanges.map((r) => ({
      id: r.id,
      chapterNumber: r.chapterNumber,
      chapterName: r.chapterName,
      status: 'pending',
    }));
    setSplitProgress([...progress]);

    try {
      const srcBytes = await file.arrayBuffer();
      const srcDoc = await PDFDocument.load(srcBytes);

      for (let i = 0; i < chapterRanges.length; i++) {
        const range = chapterRanges[i];
        progress[i].status = 'splitting';
        setSplitProgress([...progress]);
        try {
          const chapterFile = await splitPdfChapter(srcDoc, range, formData.subject);
          progress[i].status = 'uploading';
          setSplitProgress([...progress]);
          const fd = buildTextbookFormData(variant, chapterFile, formData, {
            uploadMode: 'chapter',
            chapterNumber: range.chapterNumber.toString(),
            chapterName: range.chapterName,
          });
          await uploadTextbookFormData(variant, fd);
          progress[i].status = 'done';
        } catch (err) {
          progress[i].status = 'error';
          progress[i].error = err instanceof Error ? err.message : 'Failed';
        }
        setSplitProgress([...progress]);
      }
      setAllDone(progress.every((p) => p.status === 'done'));
      if (progress.every((p) => p.status === 'done')) {
        onSuccess?.();
      }
    } catch (err) {
      console.error('Split error:', err);
    } finally {
      setIsSplitting(false);
    }
  };

  const handlePageClick = (page: number) => {
    if (!selectMode) return;
    setChapterRanges((prev) =>
      prev.map((r) => {
        if (r.id !== selectMode.chapterId) return r;
        if (selectMode.setting === 'from') {
          return { ...r, fromPage: page, toPage: Math.max(r.toPage, page) };
        }
        return { ...r, toPage: Math.max(r.fromPage, page) };
      }),
    );
    if (selectMode.setting === 'from') {
      setSelectMode({ ...selectMode, setting: 'to' });
    } else {
      setSelectMode(null);
    }
  };

  const StatusIcon = ({ status }: { status: UploadStatus }) => {
    if (status === 'pending') return <div className="w-5 h-5 rounded-full border-2 border-gray-300 bg-white" />;
    if (status === 'splitting') return <Scissors className="w-5 h-5 text-blue-500 animate-pulse" />;
    if (status === 'uploading') return <Loader className={`w-5 h-5 text-${accent}-500 animate-spin`} />;
    if (status === 'done') return <CheckCircle className="w-5 h-5 text-green-500" />;
    return <AlertCircle className="w-5 h-5 text-red-500" />;
  };

  const totalPagesCovered = chapterRanges.reduce((s, r) => s + (r.toPage - r.fromPage + 1), 0);
  const fileInputId = `textbook-file-${variant}`;

  return (
    <div className="space-y-5">
      {success && (
        <div className={`rounded-xl p-4 flex items-center gap-3 ${isAdmin ? 'bg-green-50 border border-green-200' : 'bg-emerald-900/30 border border-emerald-700/50'}`}>
          <CheckCircle className={`w-5 h-5 shrink-0 ${isAdmin ? 'text-green-600' : 'text-emerald-400'}`} />
          <p className={`font-medium text-sm ${isAdmin ? 'text-green-800' : 'text-emerald-200'}`}>
            Textbook uploaded — processing started.
          </p>
        </div>
      )}
      {allDone && (
        <div className={`rounded-xl p-4 flex items-center gap-3 ${isAdmin ? 'bg-green-50 border border-green-200' : 'bg-emerald-900/30 border border-emerald-700/50'}`}>
          <CheckCircle className={`w-5 h-5 shrink-0 ${isAdmin ? 'text-green-600' : 'text-emerald-400'}`} />
          <p className={`font-medium text-sm ${isAdmin ? 'text-green-800' : 'text-emerald-200'}`}>
            All {chapterRanges.length} chapters uploaded! Each is being processed independently.
          </p>
        </div>
      )}

      <div className={cardCls}>
        <div className="mb-6">
          <label className={labelCls}>Upload Mode</label>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {UPLOAD_MODES.map((mode) => (
              <button
                key={mode.val}
                type="button"
                onClick={() =>
                  setFormData({ ...formData, uploadMode: mode.val, chapterNumber: '', chapterName: '' })
                }
                className={`p-3 border-2 rounded-xl transition-all text-left ${
                  formData.uploadMode === mode.val ? modeActiveCls : modeIdleCls
                }`}
              >
                <div className="text-lg mb-1">{mode.icon}</div>
                <div className={`font-semibold text-sm ${isAdmin ? 'text-gray-700' : 'text-white'}`}>
                  {mode.label}
                </div>
                <div className={`text-xs mt-0.5 ${isAdmin ? 'text-gray-400' : 'text-gray-500'}`}>
                  {mode.desc}
                </div>
              </button>
            ))}
          </div>

          {formData.uploadMode === 'chapter' && (
            <div className={`grid grid-cols-2 gap-4 mt-4 p-4 rounded-xl border ${isAdmin ? 'bg-admin-50 border-admin-200' : 'bg-gray-900/50 border-gray-700'}`}>
              <div>
                <label className={`block text-xs font-semibold mb-1.5 ${isAdmin ? 'text-gray-600' : 'text-gray-400'}`}>
                  Chapter Number *
                </label>
                <input
                  type="number"
                  value={formData.chapterNumber}
                  onChange={(e) => setFormData({ ...formData, chapterNumber: e.target.value })}
                  className={inputCls}
                  placeholder="e.g., 3"
                  min={1}
                />
              </div>
              <div>
                <label className={`block text-xs font-semibold mb-1.5 ${isAdmin ? 'text-gray-600' : 'text-gray-400'}`}>
                  Chapter Name *
                </label>
                <input
                  type="text"
                  value={formData.chapterName}
                  onChange={(e) => setFormData({ ...formData, chapterName: e.target.value })}
                  className={inputCls}
                  placeholder="e.g., Force and Motion"
                />
              </div>
            </div>
          )}

          {formData.uploadMode === 'fullbook' && (
            <div className={`mt-4 p-4 rounded-xl border flex items-start gap-3 ${isAdmin ? 'bg-blue-50 border-blue-200' : 'bg-blue-900/20 border-blue-700/40'}`}>
              <BookOpen className={`w-5 h-5 shrink-0 mt-0.5 ${isAdmin ? 'text-blue-500' : 'text-blue-400'}`} />
              <p className={`text-sm ${isAdmin ? 'text-blue-800' : 'text-blue-200'}`}>
                Upload the complete textbook PDF. The system will automatically extract and index chapters.
              </p>
            </div>
          )}

          {formData.uploadMode === 'manual' && (
            <div className={`mt-4 p-4 rounded-xl border flex items-start gap-3 ${isAdmin ? 'bg-admin-50 border-admin-200' : 'bg-violet-900/20 border-violet-700/40'}`}>
              <Scissors className={`w-5 h-5 shrink-0 mt-0.5 ${isAdmin ? 'text-admin-500' : 'text-violet-400'}`} />
              <p className={`text-sm ${isAdmin ? 'text-admin-800' : 'text-violet-200'}`}>
                Upload the full book PDF, define page ranges per chapter, then click{' '}
                <strong>Split & Upload</strong>. Chapters are split in your browser and uploaded separately.
              </p>
            </div>
          )}
        </div>

        <div className="mb-6">
          <label className={labelCls}>Upload File</label>
          <div
            className={`border-2 border-dashed rounded-xl p-6 text-center transition-all ${
              file
                ? isAdmin
                  ? 'border-admin-400 bg-admin-50/50'
                  : 'border-violet-500/50 bg-violet-900/10'
                : isAdmin
                  ? 'border-gray-300 hover:border-admin-400'
                  : 'border-gray-700 hover:border-violet-500/50'
            }`}
          >
            <input
              id={fileInputId}
              type="file"
              accept=".pdf,.jpg,.jpeg,.png"
              onChange={handleFileChange}
              className="hidden"
            />
            <label htmlFor={fileInputId} className="cursor-pointer block">
              {file ? (
                <div>
                  <FileText className={`w-10 h-10 mx-auto mb-3 ${isAdmin ? 'text-admin-500' : 'text-violet-400'}`} />
                  <div className="flex items-center justify-center gap-2 mb-1">
                    <span className={`font-semibold text-sm ${isAdmin ? 'text-admin-700' : 'text-white'}`}>
                      {file.name}
                    </span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.preventDefault();
                        setFile(null);
                        setPdfTotalPages(0);
                        setSplitProgress([]);
                        setAllDone(false);
                      }}
                      className="text-red-400 hover:text-red-600"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                  <p className="text-xs text-gray-500">{(file.size / 1024 / 1024).toFixed(1)} MB</p>
                  {pdfTotalPages > 0 && (
                    <span className={`mt-2 inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1 rounded-full ${isAdmin ? 'bg-admin-100 text-admin-700' : 'bg-violet-900/50 text-violet-300'}`}>
                      <BookOpen className="w-3.5 h-3.5" />
                      {pdfTotalPages} pages detected
                    </span>
                  )}
                </div>
              ) : (
                <>
                  <Upload className="w-10 h-10 text-gray-400 mx-auto mb-3" />
                  <p className={`text-sm font-medium mb-1 ${isAdmin ? 'text-gray-600' : 'text-gray-300'}`}>
                    Click to upload or drag and drop
                  </p>
                  <p className="text-xs text-gray-500">PDF recommended (Max 50MB)</p>
                </>
              )}
            </label>
          </div>
        </div>

        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className={`block text-xs font-semibold mb-1.5 ${isAdmin ? 'text-gray-600' : 'text-gray-400'}`}>
                Education System
              </label>
              <select
                value={formData.educationSystem}
                onChange={(e) => setFormData({ ...formData, educationSystem: e.target.value })}
                className={inputCls}
              >
                {EDUCATION_SYSTEMS.map((s) => (
                  <option key={s.value} value={s.value}>{s.label}</option>
                ))}
              </select>
            </div>
            <div>
              <label className={`block text-xs font-semibold mb-1.5 ${isAdmin ? 'text-gray-600' : 'text-gray-400'}`}>
                Level
              </label>
              <select
                value={formData.level}
                onChange={(e) => setFormData({ ...formData, level: e.target.value })}
                className={inputCls}
              >
                {LEVELS.map((l) => (
                  <option key={l.value} value={l.value}>{l.label}</option>
                ))}
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className={`block text-xs font-semibold mb-1.5 ${isAdmin ? 'text-gray-600' : 'text-gray-400'}`}>
                Class
              </label>
              <input
                type="text"
                value={formData.class}
                onChange={(e) => setFormData({ ...formData, class: e.target.value })}
                className={inputCls}
                placeholder="e.g., 10"
              />
            </div>
            <div>
              <label className={`block text-xs font-semibold mb-1.5 ${isAdmin ? 'text-gray-600' : 'text-gray-400'}`}>
                Subject
              </label>
              {lockSubject ? (
                <div className={`${inputCls} opacity-80`}>{formData.subject}</div>
              ) : onSubjectChange ? (
                <select
                  value={formData.subject}
                  onChange={(e) => {
                    setFormData({ ...formData, subject: e.target.value });
                    onSubjectChange(e.target.value);
                  }}
                  className={inputCls}
                >
                  {SUBJECTS.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              ) : (
                <input
                  type="text"
                  value={formData.subject}
                  onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                  className={inputCls}
                />
              )}
            </div>
          </div>
        </div>

        {formData.uploadMode !== 'manual' && (
          <button
            type="button"
            onClick={handleSubmit}
            disabled={!file || uploading}
            className={`mt-6 w-full py-3 rounded-xl font-bold text-white flex items-center justify-center gap-2 transition-all disabled:opacity-50 disabled:cursor-not-allowed ${btnPrimaryCls}`}
          >
            {uploading ? (
              <>
                <Loader className="w-5 h-5 animate-spin" /> Uploading…
              </>
            ) : (
              <>
                <Upload className="w-5 h-5" /> Upload Textbook
              </>
            )}
          </button>
        )}
      </div>

      {formData.uploadMode === 'manual' && (
        <div className={cardCls}>
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${isAdmin ? 'bg-gradient-to-br from-admin-500 to-indigo-600' : 'bg-violet-600'}`}>
                <Scissors className="w-5 h-5 text-white" />
              </div>
              <div>
                <h2 className={`text-lg font-bold ${isAdmin ? 'text-gray-900' : 'text-white'}`}>Chapter Splitter</h2>
                <p className={`text-sm ${isAdmin ? 'text-gray-500' : 'text-gray-400'}`}>
                  {pdfTotalPages > 0
                    ? `${pdfTotalPages} pages · Define chapter boundaries`
                    : 'Upload a PDF above to detect page count'}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={addChapterRange}
              disabled={isSplitting}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold disabled:opacity-40 ${isAdmin ? 'bg-admin-100 text-admin-700 hover:bg-admin-200' : 'bg-violet-900/50 text-violet-300 hover:bg-violet-900/70'}`}
            >
              <Plus className="w-4 h-4" /> Add Chapter
            </button>
          </div>

          {file && pdfTotalPages > 0 && (
            <div className="mb-5">
              <div className="flex items-center justify-between mb-2">
                <span className={`text-xs font-semibold uppercase tracking-wide ${isAdmin ? 'text-gray-600' : 'text-gray-400'}`}>
                  Page Preview
                </span>
                <button
                  type="button"
                  onClick={() => setShowStrip((s) => !s)}
                  className={`text-xs font-medium ${isAdmin ? 'text-admin-600 hover:text-admin-800' : 'text-violet-400 hover:text-violet-300'}`}
                >
                  {showStrip ? 'Hide preview' : 'Show preview'}
                </button>
              </div>
              {showStrip && (
                <PdfPageStrip
                  file={file}
                  totalPages={pdfTotalPages}
                  chapterRanges={chapterRanges}
                  selectMode={selectMode}
                  onPageClick={handlePageClick}
                  onCancelSelect={() => setSelectMode(null)}
                />
              )}
              <div className="mt-2 flex gap-1 items-center">
                <div className="flex-1 h-2 bg-gray-200 rounded-full overflow-hidden flex">
                  {chapterRanges.map((r, idx) => (
                    <div
                      key={r.id}
                      style={{
                        width: `${Math.min(((r.toPage - r.fromPage + 1) / pdfTotalPages) * 100, 100)}%`,
                      }}
                      className={`h-full ${['bg-violet-400', 'bg-blue-400', 'bg-indigo-400', 'bg-purple-400'][idx % 4]}`}
                      title={`Ch${r.chapterNumber}`}
                    />
                  ))}
                </div>
                <span className="text-[10px] text-gray-400 whitespace-nowrap">
                  {totalPagesCovered}/{pdfTotalPages} pgs
                </span>
              </div>
            </div>
          )}

          <div className="space-y-3 mb-5">
            {chapterRanges.map((range, idx) => {
              const colorClass = chapterColorPalette[idx % chapterColorPalette.length];
              const prog = splitProgress.find((p) => p.id === range.id);
              const rangeInputCls = isAdmin
                ? 'px-2 py-1.5 bg-white border border-gray-200 rounded-lg text-sm text-center focus:ring-2 focus:ring-admin-400 shadow-sm disabled:opacity-60'
                : 'px-2 py-1.5 bg-gray-900 border border-gray-700 rounded-lg text-sm text-center text-white disabled:opacity-60';
              return (
                <div
                  key={range.id}
                  className={`border-2 rounded-xl p-4 transition-all ${colorClass} ${prog?.status === 'done' ? 'opacity-80' : ''}`}
                >
                  <div className="flex items-center gap-3 flex-wrap">
                    <div className={`shrink-0 w-9 h-9 rounded-lg border flex items-center justify-center font-bold text-sm ${isAdmin ? 'bg-white border-gray-200 text-gray-700' : 'bg-gray-800 border-gray-600 text-white'}`}>
                      {range.chapterNumber}
                    </div>
                    <div className="flex-1 min-w-[140px]">
                      <input
                        type="text"
                        value={range.chapterName}
                        onChange={(e) => updateRange(range.id, 'chapterName', e.target.value)}
                        disabled={isSplitting}
                        placeholder={`Chapter ${range.chapterNumber} name…`}
                        className={`w-full px-3 py-1.5 rounded-lg text-sm font-medium disabled:opacity-60 ${isAdmin ? 'bg-white border border-gray-200' : 'bg-gray-900 border border-gray-700 text-white'}`}
                      />
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="text-xs font-semibold text-gray-500 uppercase">Pages</span>
                      <input
                        type="number"
                        value={range.fromPage}
                        onChange={(e) => updateRange(range.id, 'fromPage', Math.max(1, parseInt(e.target.value, 10) || 1))}
                        disabled={isSplitting}
                        min={1}
                        max={pdfTotalPages || 9999}
                        className={`w-16 ${rangeInputCls}`}
                      />
                      <ChevronRight className="w-4 h-4 text-gray-400 shrink-0" />
                      <input
                        type="number"
                        value={range.toPage}
                        onChange={(e) =>
                          updateRange(range.id, 'toPage', Math.max(range.fromPage, parseInt(e.target.value, 10) || 1))
                        }
                        disabled={isSplitting}
                        min={range.fromPage}
                        max={pdfTotalPages || 9999}
                        className={`w-16 ${rangeInputCls}`}
                      />
                    </div>
                    {!prog && pdfTotalPages > 0 && showStrip && !isSplitting && (
                      <div className="flex gap-1 shrink-0">
                        {(['from', 'to'] as const).map((setting) => (
                          <button
                            key={setting}
                            type="button"
                            onClick={() =>
                              setSelectMode(
                                selectMode?.chapterId === range.id && selectMode.setting === setting
                                  ? null
                                  : { chapterId: range.id, setting },
                              )
                            }
                            className={`px-2 py-1 rounded-lg text-[10px] font-bold flex items-center gap-1 ${
                              selectMode?.chapterId === range.id && selectMode.setting === setting
                                ? 'bg-amber-400 text-white'
                                : isAdmin
                                  ? 'bg-white border border-gray-200 text-gray-500'
                                  : 'bg-gray-800 border border-gray-600 text-gray-400'
                            }`}
                          >
                            <Crosshair className="w-3 h-3" /> {setting === 'from' ? 'S' : 'E'}
                          </button>
                        ))}
                      </div>
                    )}
                    {prog ? (
                      <div className="flex items-center gap-1.5 shrink-0 min-w-[90px]">
                        <StatusIcon status={prog.status} />
                        <span className="text-xs font-semibold text-gray-500">{prog.status}</span>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => removeChapterRange(range.id)}
                        disabled={chapterRanges.length === 1 || isSplitting}
                        className="p-1.5 text-red-400 hover:text-red-600 rounded-lg disabled:opacity-30 shrink-0"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          <button
            type="button"
            onClick={handleSplitUpload}
            disabled={!file || isSplitting || chapterRanges.some((r) => !r.chapterName.trim())}
            className={`w-full py-3.5 rounded-xl font-bold text-white flex items-center justify-center gap-2.5 disabled:opacity-50 disabled:cursor-not-allowed ${btnPrimaryCls}`}
          >
            {isSplitting ? (
              <>
                <Loader className="w-5 h-5 animate-spin" /> Processing chapters…
              </>
            ) : (
              <>
                <Scissors className="w-5 h-5" /> Split & Upload {chapterRanges.length} Chapter
                {chapterRanges.length !== 1 ? 's' : ''}
              </>
            )}
          </button>
        </div>
      )}
    </div>
  );
}
