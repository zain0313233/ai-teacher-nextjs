'use client';

import { useState } from 'react';
import {
  Upload, FileText, CheckCircle, Loader, BookMarked,
} from 'lucide-react';
import TextbookUploadPanel from '@/components/upload/TextbookUploadPanel';
import {
  buildTextbookFormData,
  EDUCATION_SYSTEMS,
  LEVELS,
  SUBJECTS,
  uploadTextbookFormData,
} from '@/lib/upload/textbookUpload';

export default function AdminContentUpload() {
  const [uploadType, setUploadType] = useState<'textbook' | 'past_paper'>('textbook');
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [success, setSuccess] = useState(false);

  const [formData, setFormData] = useState({
    educationSystem: 'punjab_board',
    level: 'matric',
    class: '10',
    subject: 'Mathematics',
    year: new Date().getFullYear(),
    language: 'english',
  });

  const handlePastPaperSubmit = async () => {
    if (!file) {
      alert('Please select a file');
      return;
    }
    setUploading(true);
    setSuccess(false);
    try {
      const fd = buildTextbookFormData('admin', file, {
        ...formData,
        uploadMode: 'fullbook',
        chapterNumber: '',
        chapterName: '',
      });
      fd.set('documentType', 'past_paper');
      fd.set('year', formData.year.toString());
      await uploadTextbookFormData('admin', fd);
      setSuccess(true);
      setFile(null);
      setTimeout(() => setSuccess(false), 6000);
    } catch (err: any) {
      alert(err.message || 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Upload Official Content</h1>
        <p className="text-gray-600">Upload verified textbooks and past papers for the platform</p>
      </div>

      {success && (
        <div className="mb-6 bg-green-50 border border-green-200 rounded-xl p-4 flex items-center gap-3">
          <CheckCircle className="w-5 h-5 text-green-600 shrink-0" />
          <p className="text-green-800 font-medium">Content uploaded successfully and marked as official!</p>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-5">
          <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6 mb-0">
            <label className="block text-sm font-semibold text-gray-700 mb-3">Content Type</label>
            <div className="grid grid-cols-2 gap-3">
              {[
                { val: 'textbook' as const, label: 'Textbook', icon: BookMarked },
                { val: 'past_paper' as const, label: 'Past Paper', icon: FileText },
              ].map(({ val, label, icon: Icon }) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => setUploadType(val)}
                  className={`p-4 border-2 rounded-xl transition-all flex flex-col items-center gap-2 ${
                    uploadType === val ? 'border-admin-600 bg-admin-50' : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <Icon className={`w-7 h-7 ${uploadType === val ? 'text-admin-600' : 'text-gray-400'}`} />
                  <span className={`font-semibold text-sm ${uploadType === val ? 'text-admin-700' : 'text-gray-600'}`}>
                    {label}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {uploadType === 'textbook' ? (
            <TextbookUploadPanel
              variant="admin"
              subject={formData.subject}
              onSubjectChange={(s) => setFormData({ ...formData, subject: s })}
            />
          ) : (
            <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6 space-y-4">
                <div className="border-2 border-dashed border-gray-300 rounded-xl p-8 text-center">
                  <input
                    id="past-paper-upload"
                    type="file"
                    accept=".pdf,.jpg,.jpeg,.png"
                    onChange={(e) => setFile(e.target.files?.[0] || null)}
                    className="hidden"
                  />
                  <label htmlFor="past-paper-upload" className="cursor-pointer block">
                    {file ? (
                      <p className="text-admin-700 font-semibold text-sm">{file.name}</p>
                    ) : (
                      <>
                        <Upload className="w-10 h-10 text-gray-400 mx-auto mb-3" />
                        <p className="text-sm text-gray-600">Click to upload past paper PDF</p>
                      </>
                    )}
                  </label>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-gray-600 mb-1.5">Subject</label>
                    <select
                      value={formData.subject}
                      onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                    >
                      {SUBJECTS.map((s) => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-600 mb-1.5">Year</label>
                    <input
                      type="number"
                      value={formData.year}
                      onChange={(e) => setFormData({ ...formData, year: parseInt(e.target.value, 10) })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                      min={2000}
                      max={new Date().getFullYear()}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-600 mb-1.5">Level</label>
                    <select
                      value={formData.level}
                      onChange={(e) => setFormData({ ...formData, level: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                    >
                      {LEVELS.map((l) => (
                        <option key={l.value} value={l.value}>{l.label}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-600 mb-1.5">Education System</label>
                    <select
                      value={formData.educationSystem}
                      onChange={(e) => setFormData({ ...formData, educationSystem: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                    >
                      {EDUCATION_SYSTEMS.map((s) => (
                        <option key={s.value} value={s.value}>{s.label}</option>
                      ))}
                    </select>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handlePastPaperSubmit}
                  disabled={!file || uploading}
                  className="w-full py-3 rounded-xl font-bold text-white flex items-center justify-center gap-2 bg-gradient-to-r from-admin-600 to-indigo-600 disabled:opacity-50"
                >
                  {uploading ? (
                    <>
                      <Loader className="w-5 h-5 animate-spin" /> Uploading…
                    </>
                  ) : (
                    <>
                      <Upload className="w-5 h-5" /> Upload Past Paper
                    </>
                  )}
                </button>
            </div>
          )}
        </div>

        <div className="lg:col-span-1">
          <div className="bg-gradient-to-br from-admin-50 to-indigo-50 border border-admin-200 rounded-2xl p-6 sticky top-24 space-y-5">
            <div>
              <h3 className="font-bold text-admin-900 mb-3">Official Content Guidelines</h3>
              <ul className="space-y-2.5 text-sm text-admin-800">
                {[
                  'Content will be marked as Official & Verified',
                  'Ensure content is from official sources (PCTB, FBISE, etc.)',
                  'Clean PDFs without watermarks preferred',
                  'Content will be processed and embedded for AI search',
                ].map((item, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <CheckCircle className="w-4 h-4 text-admin-500 shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="pt-4 border-t border-admin-200">
              <h4 className="font-semibold text-admin-900 mb-2">Supported Formats</h4>
              <div className="flex gap-2 flex-wrap">
                {['PDF', 'JPG', 'PNG'].map((f) => (
                  <span key={f} className="px-3 py-1 bg-white text-admin-700 rounded-full text-xs font-bold border border-admin-200">
                    {f}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
