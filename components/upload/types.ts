export interface ChapterRange {
  id: number;
  chapterNumber: number;
  chapterName: string;
  fromPage: number;
  toPage: number;
}

export interface SelectMode {
  chapterId: number;
  setting: 'from' | 'to';
}

export type UploadStatus = 'pending' | 'splitting' | 'uploading' | 'done' | 'error';

export interface SplitProgress {
  id: number;
  chapterNumber: number;
  chapterName: string;
  status: UploadStatus;
  error?: string;
}

export interface TextbookFormData {
  educationSystem: string;
  level: string;
  class: string;
  subject: string;
  language: string;
  uploadMode: 'fullbook' | 'chapter' | 'manual';
  chapterNumber: string;
  chapterName: string;
}

export type TextbookUploadVariant = 'admin' | 'student';
