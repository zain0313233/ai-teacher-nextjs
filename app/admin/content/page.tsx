'use client';

import { useState, useEffect } from 'react';
import dynamic from 'next/dynamic';
import { PDFDocument } from 'pdf-lib';
import {
  Upload, FileText, CheckCircle, X, Loader, Plus, Trash2,
  BookOpen, Scissors, ChevronRight, AlertCircle, BookMarked, Crosshair,
} from 'lucide-react';
import type { SelectMode } from './PdfPageStrip';

const PdfPageStrip = dynamic(() => import('./PdfPageStrip'), { ssr: false });

interface ChapterRange {
  id: number;
  chapterNumber: number;
  chapterName: string;
  fromPage: number;
  toPage: number;
}

type UploadStatus = 'pending' | 'splitting' | 'uploading' | 'done' | 'error';

interface SplitProgress {
  id: number;
  chapterNumber: number;
  chapterName: string;
  status: UploadStatus;
  error?: string;
}

export default function AdminContentUpload() {
  const [uploadType, setUploadType] = useState<'textbook' | 'past_paper'>('textbook');
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [pdfTotalPages, setPdfTotalPages] = useState<number>(0);
  const [chapterRanges, setChapterRanges] = useState<ChapterRange[]>([
    { id: 1, chapterNumber: 1, chapterName: '', fromPage: 1, toPage: 20 },
  ]);
  const [splitProgress, setSplitProgress] = useState<SplitProgress[]>([]);
  const [isSplitting, setIsSplitting] = useState(false);
  const [allDone, setAllDone] = useState(false);
  const [selectMode, setSelectMode] = useState<SelectMode | null>(null);
  const [showStrip, setShowStrip] = useState(true);

  const [formData, setFormData] = useState({
    educationSystem: 'punjab_board',
    level: 'matric',
    class: '10',
    subject: 'Mathematics',
    year: new Date().getFullYear(),
    board: 'punjab_board',
    language: 'english',
    uploadMode: 'fullbook',
    chapterNumber: '',
    chapterName: '',
  });

  const educationSystems = [
    { value: 'punjab_board', label: 'Punjab Board' },
    { value: 'federal_board', label: 'Federal Board' },
    { value: 'sindh_board', label: 'Sindh Board' },
    { value: 'kpk_board', label: 'KPK Board' },
    { value: 'balochistan_board', label: 'Balochistan Board' },
  ];

  const levels = [
    { value: 'matric', label: 'Matric (9-10)' },
    { value: 'fsc', label: 'FSc (11-12)' },
    { value: 'bs', label: 'BS/Bachelor' },
    { value: 'ms', label: 'Masters' },
    { value: 'competitive', label: 'Competitive Exams' },
  ];

  const subjects = [
    'Mathematics', 'Physics', 'Chemistry', 'Biology', 'English',
    'Urdu', 'Computer Science', 'Islamiat', 'Pakistan Studies',
  ];

  const CHAPTER_COLORS = [
    'border-purple-300 bg-purple-50',
    'border-blue-300 bg-blue-50',
    'border-indigo-300 bg-indigo-50',
    'border-violet-300 bg-violet-50',
    'border-fuchsia-300 bg-fuchsia-50',
    'border-pink-300 bg-pink-50',
    'border-cyan-300 bg-cyan-50',
    'border-teal-300 bg-teal-50',
  ];

  const detectPageCount = async (pdfFile: File) => {
    if (pdfFile.type !== 'application/pdf') return;
    try {
      const bytes = await pdfFile.arrayBuffer();
      const pdf = await PDFDocument.load(bytes);
      setPdfTotalPages(pdf.getPageCount());
    } catch {
      setPdfTotalPages(0);
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0];
    if (!selected) return;
    setFile(selected);
    setSuccess(false);
    setSplitProgress([]);
    setAllDone(false);
    if (formData.uploadMode === 'manual') {
      await detectPageCount(selected);
    }
  };

  useEffect(() => {
    if (formData.uploadMode === 'manual' && file) {
      detectPageCount(file);
    }
  }, [formData.uploadMode]);

  const addChapterRange = () => {
    const last = chapterRanges[chapterRanges.length - 1];
    setChapterRanges([...chapterRanges, {
      id: Date.now(),
      chapterNumber: last.chapterNumber + 1,
      chapterName: '',
      fromPage: last.toPage + 1,
      toPage: last.toPage + 20,
    }]);
  };

  const removeChapterRange = (id: number) => {
    if (chapterRanges.length === 1) return;
    setChapterRanges(chapterRanges.filter(r => r.id !== id));
  };

  const updateRange = (id: number, field: keyof ChapterRange, value: string | number) => {
    setChapterRanges(chapterRanges.map(r => r.id === id ? { ...r, [field]: value } : r));
  };

  const buildFormPayload = (fileToSend: File, overrideMode?: string, chapterNum?: string, chapterNm?: string) => {
    const fd = new FormData();
    fd.append('file', fileToSend);
    fd.append('educationSystem', formData.educationSystem);
    fd.append('level', formData.level);
    fd.append('class', formData.class);
    fd.append('subject', formData.subject);
    fd.append('year', formData.year.toString());
    fd.append('board', formData.board);
    fd.append('documentType', uploadType);
    fd.append('language', formData.language);
    fd.append('isOfficial', 'true');
    fd.append('isVerified', 'true');
    fd.append('uploadMode', overrideMode || formData.uploadMode);
    if (chapterNum) fd.append('chapterNumber', chapterNum);
    if (chapterNm) fd.append('chapterName', chapterNm);
    return fd;
  };

  const uploadToBackend = async (fd: FormData) => {
    const token = localStorage.getItem('accessToken');
    const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api';
    const res = await fetch(`${API_URL}/admin/content/upload`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      body: fd,
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
  };

  const handleSubmit = async () => {
    if (!file) { alert('Please select a file'); return; }
    setUploading(true);
    setSuccess(false);
    try {
      const fd = buildFormPayload(
        file,
        formData.uploadMode,
        formData.uploadMode === 'chapter' ? formData.chapterNumber : undefined,
        formData.uploadMode === 'chapter' ? formData.chapterName : undefined,
      );
      await uploadToBackend(fd);
      setSuccess(true);
      setFile(null);
      const input = document.getElementById('file-upload') as HTMLInputElement;
      if (input) input.value = '';
      setTimeout(() => setSuccess(false), 6000);
    } catch (err) {
      console.error(err);
      alert('Upload failed. Please try again.');
    } finally {
      setUploading(false);
    }
  };

  const handleSplitUpload = async () => {
    if (!file) { alert('Please upload a PDF first'); return; }
    for (const r of chapterRanges) {
      if (!r.chapterName.trim()) { alert(`Enter a name for Chapter ${r.chapterNumber}`); return; }
      if (r.fromPage > r.toPage) { alert(`Chapter ${r.chapterNumber}: "From Page" must be ≤ "To Page"`); return; }
      if (pdfTotalPages > 0 && r.toPage > pdfTotalPages) {
        alert(`Chapter ${r.chapterNumber}: Page ${r.toPage} exceeds total pages (${pdfTotalPages})`); return;
      }
    }
    setIsSplitting(true);
    setAllDone(false);
    const progress: SplitProgress[] = chapterRanges.map(r => ({
      id: r.id, chapterNumber: r.chapterNumber, chapterName: r.chapterName, status: 'pending',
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
          const newDoc = await PDFDocument.create();
          const indices = Array.from(
            { length: range.toPage - range.fromPage + 1 },
            (_, k) => range.fromPage - 1 + k,
          );
          const copied = await newDoc.copyPages(srcDoc, indices);
          copied.forEach(p => newDoc.addPage(p));
          const chapterBytes = await newDoc.save();

          const slug = range.chapterName.replace(/\s+/g, '_').replace(/[^a-zA-Z0-9_]/g, '');
          const chapterFile = new File(
            [chapterBytes.buffer as ArrayBuffer],
            `${formData.subject}_Ch${range.chapterNumber}_${slug}.pdf`,
            { type: 'application/pdf' },
          );

          progress[i].status = 'uploading';
          setSplitProgress([...progress]);

          const fd = buildFormPayload(
            chapterFile, 'chapter',
            range.chapterNumber.toString(),
            range.chapterName,
          );
          await uploadToBackend(fd);
          progress[i].status = 'done';
        } catch (err) {
          progress[i].status = 'error';
          progress[i].error = err instanceof Error ? err.message : 'Failed';
        }
        setSplitProgress([...progress]);
      }
    } catch (err) {
      console.error('Split error:', err);
    }

    setIsSplitting(false);
    setAllDone(progress.every(p => p.status === 'done'));
  };

  const handlePageClick = (page: number) => {
    if (!selectMode) return;
    setChapterRanges(prev =>
      prev.map(r => {
        if (r.id !== selectMode.chapterId) return r;
        if (selectMode.setting === 'from') return { ...r, fromPage: page, toPage: Math.max(r.toPage, page) };
        return { ...r, toPage: Math.max(r.fromPage, page) };
      })
    );
    if (selectMode.setting === 'from') {
      setSelectMode({ ...selectMode, setting: 'to' });
    } else {
      setSelectMode(null);
    }
  };

  const StatusIcon = ({ status }: { status: UploadStatus }) => {
    if (status === 'pending')   return <div className="w-5 h-5 rounded-full border-2 border-gray-300 bg-white" />;
    if (status === 'splitting') return <Scissors className="w-5 h-5 text-blue-500 animate-pulse" />;
    if (status === 'uploading') return <Loader className="w-5 h-5 text-purple-500 animate-spin" />;
    if (status === 'done')      return <CheckCircle className="w-5 h-5 text-green-500" />;
    return <AlertCircle className="w-5 h-5 text-red-500" />;
  };

  const statusLabel: Record<UploadStatus, string> = {
    pending: 'Waiting', splitting: 'Splitting…', uploading: 'Uploading…', done: 'Done ✓', error: 'Failed',
  };
  const statusColor: Record<UploadStatus, string> = {
    pending: 'text-gray-400', splitting: 'text-blue-600', uploading: 'text-purple-600',
    done: 'text-green-600', error: 'text-red-600',
  };

  const totalPagesCovered = chapterRanges.reduce((s, r) => s + (r.toPage - r.fromPage + 1), 0);

  return (
    <div>
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Upload Official Content</h1>
        <p className="text-gray-600">Upload verified textbooks and past papers for the platform</p>
      </div>

      {/* Success banners */}
      {success && (
        <div className="mb-6 bg-green-50 border border-green-200 rounded-xl p-4 flex items-center gap-3">
          <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0" />
          <p className="text-green-800 font-medium">Content uploaded successfully and marked as official!</p>
        </div>
      )}
      {allDone && (
        <div className="mb-6 bg-green-50 border border-green-200 rounded-xl p-4 flex items-center gap-3">
          <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0" />
          <p className="text-green-800 font-medium">
            All {chapterRanges.length} chapters uploaded! Each is being processed and vectorized independently.
          </p>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* ───── Left: Main Form ───── */}
        <div className="lg:col-span-2 space-y-5">

          {/* Card 1: Basic Settings */}
          <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6">
            {/* Content Type */}
            <div className="mb-6">
              <label className="block text-sm font-semibold text-gray-700 mb-3">Content Type</label>
              <div className="grid grid-cols-2 gap-3">
                {[
                  { val: 'textbook' as const, label: 'Textbook', icon: BookMarked },
                  { val: 'past_paper' as const, label: 'Past Paper', icon: FileText },
                ].map(({ val, label, icon: Icon }) => (
                  <button key={val} type="button" onClick={() => setUploadType(val)}
                    className={`p-4 border-2 rounded-xl transition-all flex flex-col items-center gap-2 ${
                      uploadType === val ? 'border-purple-600 bg-purple-50' : 'border-gray-200 hover:border-gray-300'
                    }`}>
                    <Icon className={`w-7 h-7 ${uploadType === val ? 'text-purple-600' : 'text-gray-400'}`} />
                    <span className={`font-semibold text-sm ${uploadType === val ? 'text-purple-700' : 'text-gray-600'}`}>{label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Upload Mode */}
            {uploadType === 'textbook' && (
              <div className="mb-6">
                <label className="block text-sm font-semibold text-gray-700 mb-3">Upload Mode</label>
                <div className="grid grid-cols-3 gap-3">
                  {[
                    { val: 'fullbook', label: 'Full Book', desc: 'Auto chapter detection', icon: '📚' },
                    { val: 'chapter', label: 'Single Chapter', desc: 'One chapter only', icon: '📄' },
                    { val: 'manual', label: 'Multiple Chapters', desc: 'Split by page range', icon: '✂️' },
                  ].map(mode => (
                    <button key={mode.val} type="button"
                      onClick={() => setFormData({ ...formData, uploadMode: mode.val, chapterNumber: '', chapterName: '' })}
                      className={`p-3 border-2 rounded-xl transition-all text-left ${
                        formData.uploadMode === mode.val
                          ? 'border-purple-600 bg-purple-50'
                          : 'border-gray-200 hover:border-gray-300'
                      }`}>
                      <div className="text-lg mb-1">{mode.icon}</div>
                      <div className={`font-semibold text-sm ${formData.uploadMode === mode.val ? 'text-purple-700' : 'text-gray-700'}`}>{mode.label}</div>
                      <div className={`text-xs mt-0.5 ${formData.uploadMode === mode.val ? 'text-purple-500' : 'text-gray-400'}`}>{mode.desc}</div>
                    </button>
                  ))}
                </div>

                {/* Single chapter extra fields */}
                {formData.uploadMode === 'chapter' && (
                  <div className="grid grid-cols-2 gap-4 mt-4 p-4 bg-purple-50 rounded-xl border border-purple-200">
                    <div>
                      <label className="block text-xs font-semibold text-gray-600 mb-1.5">Chapter Number *</label>
                      <input type="number" value={formData.chapterNumber}
                        onChange={e => setFormData({ ...formData, chapterNumber: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                        placeholder="e.g., 3" min="1" />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-gray-600 mb-1.5">Chapter Name</label>
                      <input type="text" value={formData.chapterName}
                        onChange={e => setFormData({ ...formData, chapterName: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                        placeholder="e.g., Force and Motion" />
                    </div>
                  </div>
                )}

                {/* Full book info */}
                {formData.uploadMode === 'fullbook' && (
                  <div className="mt-4 p-4 bg-blue-50 rounded-xl border border-blue-200 flex items-start gap-3">
                    <BookOpen className="w-5 h-5 text-blue-500 flex-shrink-0 mt-0.5" />
                    <p className="text-sm text-blue-800">
                      Upload the complete textbook PDF. The system will automatically extract and index all chapters.
                    </p>
                  </div>
                )}

                {/* Multiple chapters info */}
                {formData.uploadMode === 'manual' && (
                  <div className="mt-4 p-4 bg-gradient-to-r from-purple-50 to-indigo-50 rounded-xl border border-purple-200 flex items-start gap-3">
                    <Scissors className="w-5 h-5 text-purple-500 flex-shrink-0 mt-0.5" />
                    <p className="text-sm text-purple-800">
                      Upload the full book PDF, define page ranges per chapter below, then click <strong>Split & Upload</strong>.
                      Each chapter will be split in your browser and uploaded as a separate, perfectly indexed document.
                    </p>
                  </div>
                )}
              </div>
            )}

            {/* File upload drop zone */}
            <div className="mb-6">
              <label className="block text-sm font-semibold text-gray-700 mb-2">Upload File</label>
              <div className={`border-2 border-dashed rounded-xl p-8 text-center transition-all ${
                file ? 'border-purple-400 bg-purple-50/50' : 'border-gray-300 hover:border-purple-400 hover:bg-purple-50/30'
              }`}>
                <input id="file-upload" type="file" accept=".pdf,.jpg,.jpeg,.png" onChange={handleFileChange} className="hidden" />
                <label htmlFor="file-upload" className="cursor-pointer block">
                  {file ? (
                    <div>
                      <FileText className="w-10 h-10 text-purple-500 mx-auto mb-3" />
                      <div className="flex items-center justify-center gap-2 mb-1">
                        <span className="text-purple-700 font-semibold text-sm">{file.name}</span>
                        <button type="button"
                          onClick={e => { e.preventDefault(); setFile(null); setPdfTotalPages(0); setSplitProgress([]); setAllDone(false); }}
                          className="text-red-400 hover:text-red-600 ml-1">
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                      <p className="text-xs text-gray-500">{(file.size / 1024 / 1024).toFixed(1)} MB</p>
                      {pdfTotalPages > 0 && (
                        <span className="mt-2 inline-flex items-center gap-1.5 bg-purple-100 text-purple-700 text-xs font-semibold px-3 py-1 rounded-full">
                          <BookOpen className="w-3.5 h-3.5" />
                          {pdfTotalPages} pages detected
                        </span>
                      )}
                    </div>
                  ) : (
                    <>
                      <Upload className="w-10 h-10 text-gray-400 mx-auto mb-3" />
                      <p className="text-sm font-medium text-gray-600 mb-1">Click to upload or drag and drop</p>
                      <p className="text-xs text-gray-400">PDF, JPG, PNG (Max 50MB)</p>
                    </>
                  )}
                </label>
              </div>
            </div>

            {/* Metadata grid */}
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1.5">Education System</label>
                  <select value={formData.educationSystem}
                    onChange={e => setFormData({ ...formData, educationSystem: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-purple-500 focus:border-transparent">
                    {educationSystems.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1.5">Level</label>
                  <select value={formData.level}
                    onChange={e => setFormData({ ...formData, level: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-purple-500 focus:border-transparent">
                    {levels.map(l => <option key={l.value} value={l.value}>{l.label}</option>)}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1.5">Class</label>
                  <input type="text" value={formData.class}
                    onChange={e => setFormData({ ...formData, class: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                    placeholder="e.g., 10, 12" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1.5">Subject</label>
                  <select value={formData.subject}
                    onChange={e => setFormData({ ...formData, subject: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-purple-500 focus:border-transparent">
                    {subjects.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
              </div>
              {uploadType === 'past_paper' && (
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1.5">Year</label>
                  <input type="number" value={formData.year}
                    onChange={e => setFormData({ ...formData, year: parseInt(e.target.value) })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                    min="2000" max={new Date().getFullYear()} />
                </div>
              )}
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1.5">Language</label>
                <select value={formData.language}
                  onChange={e => setFormData({ ...formData, language: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-purple-500 focus:border-transparent">
                  <option value="english">English</option>
                  <option value="urdu">Urdu</option>
                  <option value="mixed">Mixed (English + Urdu)</option>
                </select>
              </div>
            </div>

            {/* Upload button for single/fullbook */}
            {formData.uploadMode !== 'manual' && (
              <button type="button" onClick={handleSubmit} disabled={!file || uploading}
                className="mt-6 w-full py-3 rounded-xl font-bold text-white flex items-center justify-center gap-2 transition-all shadow-md
                  bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700
                  disabled:opacity-50 disabled:cursor-not-allowed">
                {uploading
                  ? <><Loader className="w-5 h-5 animate-spin" /> Uploading…</>
                  : <><Upload className="w-5 h-5" /> Upload Official Content</>}
              </button>
            )}
          </div>

          {/* ───── Card 2: Chapter Splitter (Multiple Chapters mode) ───── */}
          {formData.uploadMode === 'manual' && uploadType === 'textbook' && (
            <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6">

              {/* Splitter header */}
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-purple-500 to-indigo-600 flex items-center justify-center shadow-md">
                    <Scissors className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <h2 className="text-lg font-bold text-gray-900">Chapter Splitter</h2>
                    <p className="text-sm text-gray-500">
                      {pdfTotalPages > 0
                        ? `${pdfTotalPages} pages · Define chapter boundaries below`
                        : 'Upload a PDF above to detect page count'}
                    </p>
                  </div>
                </div>
                <button type="button" onClick={addChapterRange} disabled={isSplitting}
                  className="flex items-center gap-1.5 px-4 py-2 bg-purple-100 text-purple-700 rounded-xl hover:bg-purple-200 transition-colors text-sm font-semibold disabled:opacity-40">
                  <Plus className="w-4 h-4" /> Add Chapter
                </button>
              </div>

              {/* PDF Page Thumbnail Strip */}
              {file && pdfTotalPages > 0 && (
                <div className="mb-5">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-semibold text-gray-600 uppercase tracking-wide">
                      Page Preview
                    </span>
                    <button
                      type="button"
                      onClick={() => setShowStrip(s => !s)}
                      className="text-xs text-purple-600 hover:text-purple-800 font-medium"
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
                  {/* Compact coverage bar always visible */}
                  <div className="mt-2 flex gap-1 items-center">
                    <div className="flex-1 h-2 bg-gray-200 rounded-full overflow-hidden flex">
                      {chapterRanges.map((r, idx) => (
                        <div key={r.id}
                          style={{ width: `${Math.min(((r.toPage - r.fromPage + 1) / pdfTotalPages) * 100, 100)}%` }}
                          className={`h-full ${[
                            'bg-purple-400','bg-blue-400','bg-indigo-400','bg-violet-400',
                            'bg-fuchsia-400','bg-pink-400','bg-cyan-400','bg-teal-400',
                          ][idx % 8]}`}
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

              {/* Chapter range cards */}
              <div className="space-y-3 mb-5">
                {chapterRanges.map((range, idx) => {
                  const colorClass = CHAPTER_COLORS[idx % CHAPTER_COLORS.length];
                  const prog = splitProgress.find(p => p.id === range.id);
                  return (
                    <div key={range.id} className={`border-2 rounded-xl p-4 transition-all ${colorClass} ${prog?.status === 'done' ? 'opacity-80' : ''}`}>
                      <div className="flex items-center gap-3 flex-wrap">

                        {/* Chapter number badge */}
                        <div className="flex-shrink-0 w-9 h-9 rounded-lg bg-white border border-gray-200 shadow-sm flex items-center justify-center font-bold text-gray-700 text-sm">
                          {range.chapterNumber}
                        </div>

                        {/* Chapter name */}
                        <div className="flex-1 min-w-[140px]">
                          <input type="text" value={range.chapterName}
                            onChange={e => updateRange(range.id, 'chapterName', e.target.value)}
                            disabled={isSplitting}
                            placeholder={`Chapter ${range.chapterNumber} name…`}
                            className="w-full px-3 py-1.5 bg-white border border-gray-200 rounded-lg text-sm font-medium focus:ring-2 focus:ring-purple-400 focus:border-transparent disabled:opacity-60 shadow-sm" />
                        </div>

                        {/* Page range */}
                        <div className="flex items-center gap-2 flex-shrink-0">
                          <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Pages</span>
                          <input type="number" value={range.fromPage}
                            onChange={e => updateRange(range.id, 'fromPage', Math.max(1, parseInt(e.target.value) || 1))}
                            disabled={isSplitting} min={1} max={pdfTotalPages || 9999}
                            className="w-16 px-2 py-1.5 bg-white border border-gray-200 rounded-lg text-sm text-center focus:ring-2 focus:ring-purple-400 shadow-sm disabled:opacity-60" />
                          <ChevronRight className="w-4 h-4 text-gray-400 flex-shrink-0" />
                          <input type="number" value={range.toPage}
                            onChange={e => updateRange(range.id, 'toPage', Math.max(range.fromPage, parseInt(e.target.value) || 1))}
                            disabled={isSplitting} min={range.fromPage} max={pdfTotalPages || 9999}
                            className="w-16 px-2 py-1.5 bg-white border border-gray-200 rounded-lg text-sm text-center focus:ring-2 focus:ring-purple-400 shadow-sm disabled:opacity-60" />
                          <span className="text-xs text-gray-400 w-14 text-center">
                            {range.toPage - range.fromPage + 1} pgs
                          </span>
                        </div>

                        {/* Ch# override */}
                        <div className="flex items-center gap-1.5 flex-shrink-0">
                          <span className="text-xs text-gray-500">Ch#</span>
                          <input type="number" value={range.chapterNumber}
                            onChange={e => updateRange(range.id, 'chapterNumber', parseInt(e.target.value) || 1)}
                            disabled={isSplitting} min={1}
                            className="w-14 px-2 py-1.5 bg-white border border-gray-200 rounded-lg text-sm text-center focus:ring-2 focus:ring-purple-400 shadow-sm disabled:opacity-60" />
                        </div>

                        {/* Set page buttons (only when strip is visible and not uploading) */}
                        {!prog && pdfTotalPages > 0 && showStrip && !isSplitting && (
                          <div className="flex gap-1 flex-shrink-0">
                            <button
                              type="button"
                              onClick={() => setSelectMode(
                                selectMode?.chapterId === range.id && selectMode.setting === 'from'
                                  ? null
                                  : { chapterId: range.id, setting: 'from' }
                              )}
                              title="Click pages in the preview to set start page"
                              className={`px-2 py-1 rounded-lg text-[10px] font-bold flex items-center gap-1 transition-colors ${
                                selectMode?.chapterId === range.id && selectMode.setting === 'from'
                                  ? 'bg-amber-400 text-white'
                                  : 'bg-white border border-gray-200 text-gray-500 hover:border-purple-400 hover:text-purple-600'
                              }`}
                            >
                              <Crosshair className="w-3 h-3" /> S
                            </button>
                            <button
                              type="button"
                              onClick={() => setSelectMode(
                                selectMode?.chapterId === range.id && selectMode.setting === 'to'
                                  ? null
                                  : { chapterId: range.id, setting: 'to' }
                              )}
                              title="Click pages in the preview to set end page"
                              className={`px-2 py-1 rounded-lg text-[10px] font-bold flex items-center gap-1 transition-colors ${
                                selectMode?.chapterId === range.id && selectMode.setting === 'to'
                                  ? 'bg-amber-400 text-white'
                                  : 'bg-white border border-gray-200 text-gray-500 hover:border-purple-400 hover:text-purple-600'
                              }`}
                            >
                              <Crosshair className="w-3 h-3" /> E
                            </button>
                          </div>
                        )}

                        {/* Status or delete */}
                        {prog ? (
                          <div className="flex items-center gap-1.5 flex-shrink-0 min-w-[90px]">
                            <StatusIcon status={prog.status} />
                            <span className={`text-xs font-semibold ${statusColor[prog.status]}`}>
                              {statusLabel[prog.status]}
                            </span>
                          </div>
                        ) : (
                          <button type="button" onClick={() => removeChapterRange(range.id)}
                            disabled={chapterRanges.length === 1 || isSplitting}
                            className="p-1.5 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors disabled:opacity-30 flex-shrink-0">
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Summary row */}
              <div className="mb-5 px-4 py-3 bg-gray-50 rounded-xl border border-gray-100 flex items-center justify-between text-sm">
                <span className="text-gray-600">
                  <strong className="text-gray-900">{chapterRanges.length}</strong> chapters
                </span>
                <span className="text-gray-600">
                  <strong className="text-gray-900">{totalPagesCovered}</strong> pages total
                  {pdfTotalPages > 0 && <span className="text-gray-400 ml-1">of {pdfTotalPages}</span>}
                </span>
                {pdfTotalPages > 0 && totalPagesCovered < pdfTotalPages && (
                  <span className="text-amber-600 font-medium text-xs flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5" />
                    {pdfTotalPages - totalPagesCovered} uncovered pages
                  </span>
                )}
                {pdfTotalPages > 0 && totalPagesCovered >= pdfTotalPages && (
                  <span className="text-green-600 font-medium text-xs flex items-center gap-1">
                    <CheckCircle className="w-3.5 h-3.5" /> Full book covered
                  </span>
                )}
              </div>

              {/* Split & Upload button */}
              <button type="button" onClick={handleSplitUpload}
                disabled={!file || isSplitting || chapterRanges.some(r => !r.chapterName.trim())}
                className="w-full py-3.5 rounded-xl font-bold text-white flex items-center justify-center gap-2.5 transition-all shadow-lg
                  bg-gradient-to-r from-purple-600 via-indigo-600 to-blue-600
                  hover:from-purple-700 hover:via-indigo-700 hover:to-blue-700
                  disabled:opacity-50 disabled:cursor-not-allowed active:scale-[0.99]">
                {isSplitting
                  ? <><Loader className="w-5 h-5 animate-spin" /> Processing chapters…</>
                  : <><Scissors className="w-5 h-5" /> Split & Upload {chapterRanges.length} Chapter{chapterRanges.length !== 1 ? 's' : ''}</>}
              </button>

              {!file && (
                <p className="text-center text-xs text-gray-400 mt-3">
                  ↑ Upload a PDF file above first
                </p>
              )}
              {chapterRanges.some(r => !r.chapterName.trim()) && file && (
                <p className="text-center text-xs text-amber-500 mt-3">
                  Enter a name for every chapter to continue
                </p>
              )}
            </div>
          )}
        </div>

        {/* ───── Right: Sidebar ───── */}
        <div className="lg:col-span-1">
          <div className="bg-gradient-to-br from-purple-50 to-indigo-50 border border-purple-200 rounded-2xl p-6 sticky top-24 space-y-5">
            <div>
              <h3 className="font-bold text-purple-900 mb-3">Official Content Guidelines</h3>
              <ul className="space-y-2.5 text-sm text-purple-800">
                {[
                  'Content will be marked as Official & Verified',
                  'Ensure content is from official sources (PCTB, FBISE, etc.)',
                  'Clean PDFs without watermarks preferred',
                  'Content will be processed and embedded for AI search',
                  'All users will have read-only access to official content',
                ].map((item, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <CheckCircle className="w-4 h-4 text-purple-500 flex-shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="pt-4 border-t border-purple-200">
              <h4 className="font-semibold text-purple-900 mb-2">Supported Formats</h4>
              <div className="flex gap-2 flex-wrap">
                {['PDF', 'JPG', 'PNG'].map(f => (
                  <span key={f} className="px-3 py-1 bg-white text-purple-700 rounded-full text-xs font-bold border border-purple-200">{f}</span>
                ))}
              </div>
            </div>

            {formData.uploadMode === 'manual' && (
              <div className="pt-4 border-t border-purple-200">
                <h4 className="font-semibold text-purple-900 mb-3">How Split Upload Works</h4>
                <ol className="space-y-2.5">
                  {[
                    'Upload the full book PDF',
                    'Page count is detected automatically',
                    'Add each chapter with its page range and name',
                    'Click "Split & Upload" — chapters are split in your browser',
                    'Each chapter uploads as a separate, perfectly indexed document',
                    'Each document is processed and vectorized independently',
                  ].map((step, i) => (
                    <li key={i} className="flex items-start gap-2.5 text-xs text-purple-800">
                      <span className="flex-shrink-0 w-5 h-5 rounded-full bg-purple-200 text-purple-700 font-bold text-xs flex items-center justify-center mt-0.5">
                        {i + 1}
                      </span>
                      <span>{step}</span>
                    </li>
                  ))}
                </ol>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
