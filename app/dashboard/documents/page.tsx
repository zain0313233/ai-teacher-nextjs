'use client';

import { Upload, FileText, Search, Trash2, Download, Eye, Loader2, X, CheckCircle, BookOpen, BookCopy, Star, AlertTriangle, FolderUp } from 'lucide-react';
import { useState, useEffect } from 'react';
import { api } from '@/lib/api';
import { toast } from 'sonner';

interface Document {
  id: string;
  fileName: string;
  fileType: string;
  fileUrl: string;
  fileSize: number;
  uploadDate: string;
  processed: boolean;
}

interface UploadProgress {
  fileName: string;
  progress: number;
  status: 'uploading' | 'processing' | 'complete' | 'error';
  error?: string;
}

export default function Documents() {
  const [dragActive, setDragActive] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [documents, setDocuments] = useState<Document[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploadQueue, setUploadQueue] = useState<UploadProgress[]>([]);
  const [selectedSubject, setSelectedSubject] = useState('');
  
  // New: Upload mode
  const [uploadMode, setUploadMode] = useState<'chapter' | 'fullbook'>('chapter');
  const [chapterNumber, setChapterNumber] = useState('');
  const [chapterName, setChapterName] = useState('');
  
  // New: Education level and class
  const [level, setLevel] = useState('matric');
  const [classValue, setClassValue] = useState('10');

  // Load documents on mount
  useEffect(() => {
    // Check if user is authenticated
    const token = localStorage.getItem('accessToken');
    if (!token) {
      toast.error('Please login to view documents');
      window.location.href = '/login';
      return;
    }
    
    loadDocuments();
    
    // Poll for processing status every 5 seconds
    const interval = setInterval(() => {
      checkProcessingStatus();
    }, 5000);
    
    return () => clearInterval(interval);
  }, []);

  const checkProcessingStatus = async () => {
    // Check if any documents are still processing
    const processingDocs = documents.filter(doc => !doc.processed);
    if (processingDocs.length > 0) {
      loadDocuments(); // Refresh to get updated status
    }
  };

  const loadDocuments = async () => {
    try {
      setLoading(true);
      const response = await api.getDocuments();
      // Extract documents array from response
      const docs = Array.isArray(response) ? response : (response.documents || response.data || []);
      setDocuments(docs);
    } catch (error: any) {
      if (error.message.includes('401') || error.message.includes('Unauthorized')) {
        toast.error('Session expired. Please login again.');
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
        window.location.href = '/login';
      } else {
        toast.error(error.message || 'Failed to load documents');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    const files = Array.from(e.dataTransfer.files);
    await uploadFiles(files);
  };

  const handleFileInput = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const files = Array.from(e.target.files);
      await uploadFiles(files);
    }
  };

  const uploadFiles = async (files: File[]) => {
    // Validate level and class
    if (!level) {
      toast.error('Please select education level');
      return;
    }
    
    if (['matric', 'fsc'].includes(level) && !classValue) {
      toast.error(`Please select class for ${level}`);
      return;
    }
    
    // Validate chapter mode requirements
    if (uploadMode === 'chapter') {
      if (!selectedSubject) {
        toast.error('Please select a subject for chapter upload');
        return;
      }
      if (!chapterNumber) {
        toast.error('Please enter chapter number');
        return;
      }
      if (!chapterName) {
        toast.error('Please enter chapter name');
        return;
      }
      if (files.length > 1) {
        toast.error('Please upload one chapter at a time');
        return;
      }
    }

    for (const file of files) {
      // Validate file type
      if (!file.type.includes('pdf') && !file.type.includes('document')) {
        toast.error(`${file.name}: Only PDF and DOCX files are supported`);
        continue;
      }

      // Validate file size (100MB)
      if (file.size > 100 * 1024 * 1024) {
        toast.error(`${file.name}: File size must be less than 100MB`);
        continue;
      }

      // Add to upload queue
      const uploadItem: UploadProgress = {
        fileName: file.name,
        progress: 0,
        status: 'uploading',
      };
      
      setUploadQueue(prev => [...prev, uploadItem]);

      try {
        // Upload with progress tracking
        await uploadFileWithProgress(file, (progress) => {
          setUploadQueue(prev => 
            prev.map(item => 
              item.fileName === file.name 
                ? { ...item, progress, status: progress === 100 ? 'processing' : 'uploading' }
                : item
            )
          );
        });

        // Mark as complete
        setUploadQueue(prev => 
          prev.map(item => 
            item.fileName === file.name 
              ? { ...item, progress: 100, status: 'complete' }
              : item
          )
        );

        // Remove from queue after 3 seconds
        setTimeout(() => {
          setUploadQueue(prev => prev.filter(item => item.fileName !== file.name));
        }, 3000);

        toast.success(`${file.name} uploaded successfully`);
      } catch (error: any) {
        setUploadQueue(prev => 
          prev.map(item => 
            item.fileName === file.name 
              ? { ...item, status: 'error', error: error.message }
              : item
          )
        );
        toast.error(`${file.name}: ${error.message || 'Upload failed'}`);
        
        // Remove from queue after 5 seconds
        setTimeout(() => {
          setUploadQueue(prev => prev.filter(item => item.fileName !== file.name));
        }, 5000);
      }
    }

    loadDocuments(); // Reload documents list
  };

  const uploadFileWithProgress = (file: File, onProgress: (progress: number) => void): Promise<void> => {
    return new Promise((resolve, reject) => {
      const xhr = new XMLHttpRequest();
      const formData = new FormData();
      formData.append('file', file);
      
      // Add level and class
      formData.append('level', level);
      if (classValue) {
        formData.append('class', classValue);
      }

      // Add chapter metadata if in chapter mode
      if (uploadMode === 'chapter') {
        formData.append('uploadMode', 'chapter');
        formData.append('subject', selectedSubject);
        formData.append('chapterNumber', chapterNumber);
        formData.append('chapterName', chapterName);
      } else {
        formData.append('uploadMode', 'fullbook');
        if (selectedSubject) {
          formData.append('subject', selectedSubject);
        }
      }

      // Track upload progress
      xhr.upload.addEventListener('progress', (e) => {
        if (e.lengthComputable) {
          const percentComplete = Math.round((e.loaded / e.total) * 100);
          onProgress(percentComplete);
        }
      });

      // Handle completion
      xhr.addEventListener('load', () => {
        if (xhr.status >= 200 && xhr.status < 300) {
          // Reset chapter fields after successful upload
          if (uploadMode === 'chapter') {
            setChapterNumber('');
            setChapterName('');
          }
          resolve();
        } else {
          try {
            const error = JSON.parse(xhr.responseText);
            reject(new Error(error.message || 'Upload failed'));
          } catch {
            reject(new Error('Upload failed'));
          }
        }
      });

      // Handle errors
      xhr.addEventListener('error', () => {
        reject(new Error('Network error'));
      });

      xhr.addEventListener('abort', () => {
        reject(new Error('Upload cancelled'));
      });

      // Send request
      const token = localStorage.getItem('accessToken');
      const url = `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api'}/documents/upload`;
      xhr.open('POST', url);
      xhr.setRequestHeader('Authorization', `Bearer ${token}`);
      xhr.send(formData);
    });
  };

  const handleDelete = async (id: string, fileName: string) => {
    if (!confirm(`Are you sure you want to delete "${fileName}"?`)) {
      return;
    }

    try {
      await api.deleteDocument(id);
      toast.success('Document deleted successfully');
      loadDocuments();
    } catch (error: any) {
      toast.error(error.message || 'Failed to delete document');
    }
  };

  const handleDownload = (url: string, fileName: string) => {
    window.open(url, '_blank');
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  };

  const formatDate = (dateString: string): string => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const getFileExtension = (fileName: string): string => {
    return fileName.split('.').pop()?.toUpperCase() || 'FILE';
  };

  const removeFromQueue = (fileName: string) => {
    setUploadQueue(prev => prev.filter(item => item.fileName !== fileName));
  };

  const filteredDocuments = documents.filter(doc => {
    const matchesSearch = doc.fileName.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesSubject = !selectedSubject || doc.fileName.toLowerCase().includes(selectedSubject.toLowerCase());
    return matchesSearch && matchesSubject;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center">
            <FolderUp className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Documents</h1>
            <p className="text-sm text-gray-500">Upload and manage your teaching materials</p>
          </div>
        </div>
        <span className="text-sm text-gray-500 bg-gray-100 px-3 py-1.5 rounded-lg font-medium">
          {documents.length} file{documents.length !== 1 ? 's' : ''}
        </span>
      </div>

      {/* Upload Progress Queue */}
      {uploadQueue.length > 0 && (
        <div className="space-y-2">
          {uploadQueue.map((item, index) => (
            <div key={index} className="bg-white rounded-xl p-4 border border-gray-200 shadow-sm">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-3 flex-1 min-w-0">
                  <div className={`w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0 ${
                    item.status === 'complete' ? 'bg-emerald-100' :
                    item.status === 'error' ? 'bg-red-100' :
                    'bg-blue-100'
                  }`}>
                    {item.status === 'complete' ? (
                      <CheckCircle className="w-4 h-4 text-emerald-600" />
                    ) : item.status === 'error' ? (
                      <X className="w-4 h-4 text-red-600" />
                    ) : (
                      <Loader2 className="w-4 h-4 text-blue-600 animate-spin" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 truncate">{item.fileName}</p>
                    <p className="text-xs text-gray-500">
                      {item.status === 'uploading' && `Uploading... ${item.progress}%`}
                      {item.status === 'processing' && 'Processing document...'}
                      {item.status === 'complete' && 'Upload complete'}
                      {item.status === 'error' && (item.error || 'Upload failed')}
                    </p>
                  </div>
                </div>
                <button onClick={() => removeFromQueue(item.fileName)} className="p-1 text-gray-400 hover:text-gray-600">
                  <X className="w-4 h-4" />
                </button>
              </div>
              {(item.status === 'uploading' || item.status === 'processing') && (
                <div className="w-full bg-gray-100 rounded-full h-1.5 overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${
                      item.status === 'processing' ? 'bg-amber-500 animate-pulse' : 'bg-blue-600'
                    }`}
                    style={{ width: `${item.progress}%` }}
                  />
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Upload Configuration Card */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100 bg-gray-50/50">
          <h2 className="text-sm font-semibold text-gray-700 uppercase tracking-wider">Upload Configuration</h2>
        </div>

        <div className="p-6 space-y-6">
          {/* Upload Mode Cards */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">Upload Mode</label>
            <div className="grid sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setUploadMode('chapter')}
                className={`relative flex items-start gap-3 p-4 rounded-xl border-2 transition-all text-left ${
                  uploadMode === 'chapter'
                    ? 'border-blue-600 bg-blue-50/50 ring-1 ring-blue-600/20'
                    : 'border-gray-200 hover:border-gray-300 bg-white'
                }`}
              >
                <div className={`w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 ${
                  uploadMode === 'chapter' ? 'bg-blue-600' : 'bg-gray-100'
                }`}>
                  <BookOpen className={`w-5 h-5 ${uploadMode === 'chapter' ? 'text-white' : 'text-gray-500'}`} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-sm text-gray-900">Chapter Upload</span>
                    <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase bg-emerald-100 text-emerald-700 px-1.5 py-0.5 rounded">
                      <Star className="w-2.5 h-2.5" /> Best
                    </span>
                  </div>
                  <p className="text-xs text-gray-500 mt-0.5">Fast, accurate, chapter-by-chapter</p>
                </div>
                {uploadMode === 'chapter' && (
                  <div className="absolute top-3 right-3 w-5 h-5 bg-blue-600 rounded-full flex items-center justify-center">
                    <CheckCircle className="w-3.5 h-3.5 text-white" />
                  </div>
                )}
              </button>

              <button
                type="button"
                onClick={() => setUploadMode('fullbook')}
                className={`relative flex items-start gap-3 p-4 rounded-xl border-2 transition-all text-left ${
                  uploadMode === 'fullbook'
                    ? 'border-blue-600 bg-blue-50/50 ring-1 ring-blue-600/20'
                    : 'border-gray-200 hover:border-gray-300 bg-white'
                }`}
              >
                <div className={`w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 ${
                  uploadMode === 'fullbook' ? 'bg-blue-600' : 'bg-gray-100'
                }`}>
                  <BookCopy className={`w-5 h-5 ${uploadMode === 'fullbook' ? 'text-white' : 'text-gray-500'}`} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-sm text-gray-900">Full Book Upload</span>
                    <span className="text-[10px] font-bold uppercase bg-amber-100 text-amber-700 px-1.5 py-0.5 rounded">Slower</span>
                  </div>
                  <p className="text-xs text-gray-500 mt-0.5">Upload entire textbook at once</p>
                </div>
                {uploadMode === 'fullbook' && (
                  <div className="absolute top-3 right-3 w-5 h-5 bg-blue-600 rounded-full flex items-center justify-center">
                    <CheckCircle className="w-3.5 h-3.5 text-white" />
                  </div>
                )}
              </button>
            </div>
          </div>

          {/* Form Fields Grid */}
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {/* Subject */}
            <div>
              <label htmlFor="uploadSubject" className="block text-sm font-medium text-gray-700 mb-1.5">
                Subject {uploadMode === 'chapter' && <span className="text-red-500">*</span>}
              </label>
              <select
                id="uploadSubject"
                value={selectedSubject}
                onChange={(e) => setSelectedSubject(e.target.value)}
                className="w-full px-3 py-2.5 bg-gray-50 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent transition-colors"
                required={uploadMode === 'chapter'}
              >
                <option value="">Select Subject</option>
                <option value="Mathematics">Mathematics</option>
                <option value="Physics">Physics</option>
                <option value="Chemistry">Chemistry</option>
                <option value="Biology">Biology</option>
                <option value="English">English</option>
              </select>
            </div>

            {/* Education Level */}
            <div>
              <label htmlFor="level" className="block text-sm font-medium text-gray-700 mb-1.5">
                Education Level <span className="text-red-500">*</span>
              </label>
              <select
                id="level"
                value={level}
                onChange={(e) => {
                  setLevel(e.target.value);
                  if (e.target.value === 'matric') setClassValue('10');
                  else if (e.target.value === 'fsc') setClassValue('11');
                  else if (e.target.value === 'bs') setClassValue('BS-1');
                  else setClassValue('');
                }}
                className="w-full px-3 py-2.5 bg-gray-50 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent transition-colors"
                required
              >
                <option value="matric">Matric (9-10)</option>
                <option value="fsc">FSc/FA/ICS (11-12)</option>
                <option value="bs">Bachelor&apos;s (BS/BA/BBA)</option>
                <option value="ms">Master&apos;s (MS/MA/MBA)</option>
                <option value="phd">PhD</option>
                <option value="competitive">Competitive Exams</option>
              </select>
            </div>

            {/* Class */}
            {['matric', 'fsc', 'bs'].includes(level) && (
              <div>
                <label htmlFor="class" className="block text-sm font-medium text-gray-700 mb-1.5">
                  Class {['matric', 'fsc'].includes(level) && <span className="text-red-500">*</span>}
                </label>
                <select
                  id="class"
                  value={classValue}
                  onChange={(e) => setClassValue(e.target.value)}
                  className="w-full px-3 py-2.5 bg-gray-50 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent transition-colors"
                  required={['matric', 'fsc'].includes(level)}
                >
                  {level === 'matric' && (
                    <>
                      <option value="9">9th Class</option>
                      <option value="10">10th Class</option>
                    </>
                  )}
                  {level === 'fsc' && (
                    <>
                      <option value="11">11th Class (Part 1)</option>
                      <option value="12">12th Class (Part 2)</option>
                    </>
                  )}
                  {level === 'bs' && (
                    <>
                      <option value="BS-1">Semester 1</option>
                      <option value="BS-2">Semester 2</option>
                      <option value="BS-3">Semester 3</option>
                      <option value="BS-4">Semester 4</option>
                      <option value="BS-5">Semester 5</option>
                      <option value="BS-6">Semester 6</option>
                      <option value="BS-7">Semester 7</option>
                      <option value="BS-8">Semester 8</option>
                    </>
                  )}
                </select>
              </div>
            )}
          </div>

          {/* Chapter Fields */}
          {uploadMode === 'chapter' && (
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="chapterNumber" className="block text-sm font-medium text-gray-700 mb-1.5">
                  Chapter Number <span className="text-red-500">*</span>
                </label>
                <input
                  type="number"
                  id="chapterNumber"
                  value={chapterNumber}
                  onChange={(e) => setChapterNumber(e.target.value)}
                  placeholder="e.g., 1"
                  min="1"
                  className="w-full px-3 py-2.5 bg-gray-50 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent transition-colors"
                  required
                />
              </div>
              <div>
                <label htmlFor="chapterName" className="block text-sm font-medium text-gray-700 mb-1.5">
                  Chapter Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  id="chapterName"
                  value={chapterName}
                  onChange={(e) => setChapterName(e.target.value)}
                  placeholder="e.g., Quadratic Equations"
                  className="w-full px-3 py-2.5 bg-gray-50 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent transition-colors"
                  required
                />
              </div>
            </div>
          )}

          {/* Info Banner */}
          {uploadMode === 'chapter' ? (
            <div className="flex items-start gap-3 bg-blue-50 border border-blue-200 rounded-lg p-3">
              <CheckCircle className="w-4 h-4 text-blue-600 mt-0.5 flex-shrink-0" />
              <p className="text-xs text-blue-700">
                <strong>Chapter Upload Benefits:</strong> Faster processing (10-30 sec), 100% accurate metadata, better exam generation quality
              </p>
            </div>
          ) : (
            <div className="flex items-start gap-3 bg-amber-50 border border-amber-200 rounded-lg p-3">
              <AlertTriangle className="w-4 h-4 text-amber-600 mt-0.5 flex-shrink-0" />
              <p className="text-xs text-amber-700">
                <strong>Note:</strong> Full book processing may take 5-10 minutes. Chapter detection accuracy depends on book format.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Upload Dropzone */}
      <div
        className={`bg-white rounded-xl border-2 border-dashed transition-all ${
          dragActive ? 'border-blue-500 bg-blue-50/50 scale-[1.01]' : 'border-gray-300 hover:border-gray-400'
        } ${uploadQueue.length > 0 ? 'opacity-50 pointer-events-none' : ''}`}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
      >
        <div className="text-center py-10 px-6">
          <div className={`w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-4 transition-colors ${
            dragActive ? 'bg-blue-100' : 'bg-gray-100'
          }`}>
            <Upload className={`w-6 h-6 ${dragActive ? 'text-blue-600' : 'text-gray-400'}`} />
          </div>
          <h3 className="text-base font-semibold text-gray-900 mb-1">
            {dragActive ? 'Drop files here' : 'Upload Documents'}
          </h3>
          <p className="text-sm text-gray-500 mb-4">
            Drag and drop your files here, or click to browse
          </p>
          <label className="inline-block">
            <input
              type="file"
              multiple
              accept=".pdf,.docx,.doc"
              className="hidden"
              onChange={handleFileInput}
              disabled={uploadQueue.length > 0}
            />
            <span className="inline-flex items-center gap-2 bg-blue-600 text-white px-5 py-2.5 rounded-lg hover:bg-blue-700 transition-colors cursor-pointer text-sm font-medium shadow-sm">
              <Upload className="w-4 h-4" />
              Select Files
            </span>
          </label>
          <p className="text-xs text-gray-400 mt-3">
            PDF, DOCX up to 100MB
          </p>
        </div>
      </div>

      {/* Documents List */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <h2 className="text-base font-semibold text-gray-900">
            Uploaded Documents
            <span className="ml-2 text-xs font-medium bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">
              {filteredDocuments.length}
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
                className="w-full pl-8 pr-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent"
              />
            </div>
          </div>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-16">
            <div className="text-center">
              <Loader2 className="w-8 h-8 text-blue-600 animate-spin mx-auto mb-3" />
              <p className="text-sm text-gray-500">Loading documents...</p>
            </div>
          </div>
        ) : filteredDocuments.length === 0 ? (
          <div className="text-center py-16">
            <div className="w-14 h-14 bg-gray-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <FileText className="w-6 h-6 text-gray-400" />
            </div>
            <p className="font-medium text-gray-700">No documents found</p>
            <p className="text-sm text-gray-500 mt-1">Upload your first document to get started</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-100">
            {filteredDocuments.map((doc) => (
              <div key={doc.id} className="flex items-center gap-4 px-6 py-4 hover:bg-gray-50/50 transition-colors">
                <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center flex-shrink-0">
                  <FileText className="w-5 h-5 text-blue-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900 truncate">{doc.fileName}</p>
                  <div className="flex items-center gap-3 mt-0.5">
                    <span className="text-xs text-gray-400">{getFileExtension(doc.fileName)}</span>
                    <span className="text-xs text-gray-300">|</span>
                    <span className="text-xs text-gray-400">{formatFileSize(doc.fileSize)}</span>
                    <span className="text-xs text-gray-300">|</span>
                    <span className="text-xs text-gray-400">{formatDate(doc.uploadDate)}</span>
                  </div>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  {doc.processed ? (
                    <span className="inline-flex items-center gap-1 text-xs font-medium bg-emerald-50 text-emerald-700 px-2.5 py-1 rounded-full">
                      <CheckCircle className="w-3 h-3" /> Processed
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-xs font-medium bg-amber-50 text-amber-700 px-2.5 py-1 rounded-full">
                      <Loader2 className="w-3 h-3 animate-spin" /> Processing
                    </span>
                  )}
                  <button
                    onClick={() => handleDownload(doc.fileUrl, doc.fileName)}
                    className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                    title="Download"
                  >
                    <Download className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDelete(doc.id, doc.fileName)}
                    className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                    title="Delete"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
