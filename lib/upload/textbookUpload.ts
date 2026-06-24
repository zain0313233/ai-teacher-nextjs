import { PDFDocument } from 'pdf-lib';
import type { ChapterRange, TextbookFormData, TextbookUploadVariant } from '@/components/upload/types';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api';

export const EDUCATION_SYSTEMS = [
  { value: 'punjab_board', label: 'Punjab Board' },
  { value: 'federal_board', label: 'Federal Board' },
  { value: 'sindh_board', label: 'Sindh Board' },
  { value: 'kpk_board', label: 'KPK Board' },
  { value: 'balochistan_board', label: 'Balochistan Board' },
];

export const LEVELS = [
  { value: 'matric', label: 'Matric (9-10)' },
  { value: 'fsc', label: 'FSc (11-12)' },
  { value: 'bs', label: 'BS/Bachelor' },
  { value: 'ms', label: 'Masters' },
  { value: 'competitive', label: 'Competitive Exams' },
];

export const SUBJECTS = [
  'Mathematics', 'Physics', 'Chemistry', 'Biology', 'English',
  'Urdu', 'Computer Science', 'Islamiat', 'Pakistan Studies',
];

export const CHAPTER_COLORS = [
  'border-admin-300 bg-admin-50',
  'border-blue-300 bg-blue-50',
  'border-indigo-300 bg-indigo-50',
  'border-violet-300 bg-violet-50',
  'border-fuchsia-300 bg-fuchsia-50',
  'border-pink-300 bg-pink-50',
  'border-cyan-300 bg-cyan-50',
  'border-teal-300 bg-teal-50',
];

export const CHAPTER_COLORS_DARK = [
  'border-violet-600/50 bg-violet-900/20',
  'border-blue-600/50 bg-blue-900/20',
  'border-indigo-600/50 bg-indigo-900/20',
  'border-purple-600/50 bg-purple-900/20',
  'border-fuchsia-600/50 bg-fuchsia-900/20',
  'border-pink-600/50 bg-pink-900/20',
  'border-cyan-600/50 bg-cyan-900/20',
  'border-teal-600/50 bg-teal-900/20',
];

export async function detectPdfPageCount(pdfFile: File): Promise<number> {
  if (pdfFile.type !== 'application/pdf') return 0;
  try {
    const bytes = await pdfFile.arrayBuffer();
    const pdf = await PDFDocument.load(bytes);
    return pdf.getPageCount();
  } catch {
    return 0;
  }
}

export function buildTextbookFormData(
  variant: TextbookUploadVariant,
  file: File,
  formData: TextbookFormData,
  options?: { uploadMode?: string; chapterNumber?: string; chapterName?: string },
) {
  const fd = new FormData();
  fd.append('file', file);
  fd.append('educationSystem', formData.educationSystem);
  fd.append('level', formData.level);
  fd.append('class', formData.class);
  fd.append('subject', formData.subject);
  fd.append('documentType', 'textbook');
  fd.append('language', formData.language);
  fd.append('uploadMode', options?.uploadMode || formData.uploadMode);
  if (options?.chapterNumber) fd.append('chapterNumber', options.chapterNumber);
  if (options?.chapterName) fd.append('chapterName', options.chapterName);
  if (variant === 'admin') {
    fd.append('isOfficial', 'true');
    fd.append('isVerified', 'true');
    fd.append('board', formData.educationSystem);
    fd.append('year', String(new Date().getFullYear()));
  }
  return fd;
}

export async function uploadTextbookFormData(
  variant: TextbookUploadVariant,
  fd: FormData,
) {
  const token = localStorage.getItem('accessToken');
  const endpoint =
    variant === 'admin'
      ? `${API_URL}/admin/content/upload`
      : `${API_URL}/documents/upload`;
  const res = await fetch(endpoint, {
    method: 'POST',
    headers: token ? { Authorization: `Bearer ${token}` } : {},
    body: fd,
  });
  if (!res.ok) {
    let message = `Upload failed (HTTP ${res.status})`;
    try {
      const data = await res.json();
      message = data.message || message;
    } catch {
      // ignore
    }
    throw new Error(message);
  }
  return res.json();
}

export async function splitPdfChapter(
  srcDoc: PDFDocument,
  range: ChapterRange,
  subject: string,
): Promise<File> {
  const newDoc = await PDFDocument.create();
  const indices = Array.from(
    { length: range.toPage - range.fromPage + 1 },
    (_, k) => range.fromPage - 1 + k,
  );
  const copied = await newDoc.copyPages(srcDoc, indices);
  copied.forEach((p) => newDoc.addPage(p));
  const chapterBytes = await newDoc.save();
  const slug = range.chapterName.replace(/\s+/g, '_').replace(/[^a-zA-Z0-9_]/g, '');
  return new File(
    [chapterBytes.buffer as ArrayBuffer],
    `${subject}_Ch${range.chapterNumber}_${slug}.pdf`,
    { type: 'application/pdf' },
  );
}
