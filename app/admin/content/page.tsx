'use client';

import { useState } from 'react';
import { Upload, FileText, CheckCircle, X, Loader } from 'lucide-react';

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
    board: 'punjab_board',
    documentType: 'textbook',
    language: 'english',
    isOfficial: true,
    isVerified: true,
    uploadMode: 'fullbook', // fullbook, chapter, manual
    chapterNumber: '',
    chapterName: '',
    chapterRange: '', // For multiple chapters like "1-5"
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
    'Mathematics',
    'Physics',
    'Chemistry',
    'Biology',
    'English',
    'Urdu',
    'Computer Science',
    'Islamiat',
    'Pakistan Studies',
  ];

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
      setSuccess(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!file) {
      alert('Please select a file');
      return;
    }

    setUploading(true);
    setSuccess(false);

    try {
      const formDataToSend = new FormData();
      formDataToSend.append('file', file);
      formDataToSend.append('educationSystem', formData.educationSystem);
      formDataToSend.append('level', formData.level);
      formDataToSend.append('class', formData.class);
      formDataToSend.append('subject', formData.subject);
      formDataToSend.append('year', formData.year.toString());
      formDataToSend.append('board', formData.board);
      formDataToSend.append('documentType', uploadType);
      formDataToSend.append('language', formData.language);
      formDataToSend.append('isOfficial', 'true');
      formDataToSend.append('isVerified', 'true');
      formDataToSend.append('uploadMode', formData.uploadMode);
      
      // Add chapter info if applicable
      if (formData.uploadMode === 'chapter' && formData.chapterNumber) {
        formDataToSend.append('chapterNumber', formData.chapterNumber);
        if (formData.chapterName) {
          formDataToSend.append('chapterName', formData.chapterName);
        }
      } else if (formData.uploadMode === 'manual' && formData.chapterRange) {
        formDataToSend.append('chapterName', `Chapters ${formData.chapterRange}`);
      }

      const token = localStorage.getItem('accessToken');
      const response = await fetch('http://localhost:3001/api/admin/content/upload', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
        body: formDataToSend,
      });

      if (!response.ok) {
        throw new Error('Upload failed');
      }

      setSuccess(true);
      setFile(null);
      
      // Reset form
      const fileInput = document.getElementById('file-upload') as HTMLInputElement;
      if (fileInput) fileInput.value = '';
      
      setTimeout(() => setSuccess(false), 5000);
    } catch (error) {
      console.error('Upload error:', error);
      alert('Upload failed. Please try again.');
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
        <div className="mb-6 bg-green-50 border border-green-200 rounded-lg p-4 flex items-center gap-3">
          <CheckCircle className="w-5 h-5 text-green-600" />
          <p className="text-green-800">Content uploaded successfully and marked as official!</p>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Upload Form */}
        <div className="lg:col-span-2">
          <div className="bg-white rounded-xl border border-gray-200 p-6">
            <form onSubmit={handleSubmit}>
              {/* Upload Type Selection */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-3">
                  Content Type
                </label>
                <div className="grid grid-cols-2 gap-4">
                  <button
                    type="button"
                    onClick={() => setUploadType('textbook')}
                    className={`p-4 border-2 rounded-lg transition-all ${
                      uploadType === 'textbook'
                        ? 'border-purple-600 bg-purple-50'
                        : 'border-gray-300 hover:border-gray-400'
                    }`}
                  >
                    <FileText className={`w-8 h-8 mx-auto mb-2 ${
                      uploadType === 'textbook' ? 'text-purple-600' : 'text-gray-400'
                    }`} />
                    <div className="text-center font-medium">Textbook</div>
                  </button>
                  <button
                    type="button"
                    onClick={() => setUploadType('past_paper')}
                    className={`p-4 border-2 rounded-lg transition-all ${
                      uploadType === 'past_paper'
                        ? 'border-purple-600 bg-purple-50'
                        : 'border-gray-300 hover:border-gray-400'
                    }`}
                  >
                    <FileText className={`w-8 h-8 mx-auto mb-2 ${
                      uploadType === 'past_paper' ? 'text-purple-600' : 'text-gray-400'
                    }`} />
                    <div className="text-center font-medium">Past Paper</div>
                  </button>
                </div>
              </div>

              {/* Chapter Selection - Only for Textbooks */}
              {uploadType === 'textbook' && (
                <div className="mb-6">
                  <label className="block text-sm font-medium text-gray-700 mb-3">
                    Upload Mode
                  </label>
                  <div className="grid grid-cols-3 gap-3 mb-4">
                    <button
                      type="button"
                      onClick={() => setFormData({ ...formData, uploadMode: 'fullbook', chapterNumber: '', chapterName: '', chapterRange: '' })}
                      className={`p-3 border-2 rounded-lg transition-all text-sm ${
                        formData.uploadMode === 'fullbook'
                          ? 'border-purple-600 bg-purple-50 text-purple-700'
                          : 'border-gray-300 hover:border-gray-400'
                      }`}
                    >
                      <div className="font-medium">Full Book</div>
                      <div className="text-xs text-gray-500 mt-1">Complete textbook</div>
                    </button>
                    <button
                      type="button"
                      onClick={() => setFormData({ ...formData, uploadMode: 'chapter', chapterRange: '' })}
                      className={`p-3 border-2 rounded-lg transition-all text-sm ${
                        formData.uploadMode === 'chapter'
                          ? 'border-purple-600 bg-purple-50 text-purple-700'
                          : 'border-gray-300 hover:border-gray-400'
                      }`}
                    >
                      <div className="font-medium">Single Chapter</div>
                      <div className="text-xs text-gray-500 mt-1">One chapter only</div>
                    </button>
                    <button
                      type="button"
                      onClick={() => setFormData({ ...formData, uploadMode: 'manual', chapterNumber: '', chapterName: '' })}
                      className={`p-3 border-2 rounded-lg transition-all text-sm ${
                        formData.uploadMode === 'manual'
                          ? 'border-purple-600 bg-purple-50 text-purple-700'
                          : 'border-gray-300 hover:border-gray-400'
                      }`}
                    >
                      <div className="font-medium">Multiple Chapters</div>
                      <div className="text-xs text-gray-500 mt-1">Chapter range</div>
                    </button>
                  </div>

                  {/* Single Chapter Input */}
                  {formData.uploadMode === 'chapter' && (
                    <div className="grid grid-cols-2 gap-4 p-4 bg-purple-50 rounded-lg border border-purple-200">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Chapter Number *
                        </label>
                        <input
                          type="number"
                          value={formData.chapterNumber}
                          onChange={(e) => setFormData({ ...formData, chapterNumber: e.target.value })}
                          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600 focus:border-transparent"
                          placeholder="e.g., 5"
                          min="1"
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Chapter Name (Optional)
                        </label>
                        <input
                          type="text"
                          value={formData.chapterName}
                          onChange={(e) => setFormData({ ...formData, chapterName: e.target.value })}
                          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600 focus:border-transparent"
                          placeholder="e.g., Quadratic Equations"
                        />
                      </div>
                    </div>
                  )}

                  {/* Multiple Chapters Input */}
                  {formData.uploadMode === 'manual' && (
                    <div className="p-4 bg-purple-50 rounded-lg border border-purple-200">
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Chapter Range *
                      </label>
                      <input
                        type="text"
                        value={formData.chapterRange}
                        onChange={(e) => setFormData({ ...formData, chapterRange: e.target.value })}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600 focus:border-transparent"
                        placeholder="e.g., 1-5 or 3-8"
                        required
                      />
                      <p className="text-xs text-gray-600 mt-2">
                        Specify the chapter range (e.g., "1-5" for chapters 1 through 5, or "1-10" for half book)
                      </p>
                    </div>
                  )}

                  {/* Full Book Info */}
                  {formData.uploadMode === 'fullbook' && (
                    <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
                      <p className="text-sm text-blue-800">
                        📚 You're uploading a complete textbook. The system will automatically detect and extract all chapters.
                      </p>
                    </div>
                  )}
                </div>
              )}

              {/* File Upload */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Upload File
                </label>
                <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-purple-400 transition-colors">
                  <input
                    id="file-upload"
                    type="file"
                    accept=".pdf,.jpg,.jpeg,.png"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                  <label htmlFor="file-upload" className="cursor-pointer">
                    <Upload className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                    {file ? (
                      <div className="flex items-center justify-center gap-2">
                        <FileText className="w-5 h-5 text-purple-600" />
                        <span className="text-purple-600 font-medium">{file.name}</span>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.preventDefault();
                            setFile(null);
                          }}
                          className="text-red-500 hover:text-red-700"
                        >
                          <X className="w-5 h-5" />
                        </button>
                      </div>
                    ) : (
                      <>
                        <p className="text-gray-600 mb-2">Click to upload or drag and drop</p>
                        <p className="text-sm text-gray-500">PDF, JPG, PNG (Max 50MB)</p>
                      </>
                    )}
                  </label>
                </div>
              </div>

              {/* Education System */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Education System
                  </label>
                  <select
                    value={formData.educationSystem}
                    onChange={(e) => setFormData({ ...formData, educationSystem: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600 focus:border-transparent"
                  >
                    {educationSystems.map((system) => (
                      <option key={system.value} value={system.value}>
                        {system.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Level
                  </label>
                  <select
                    value={formData.level}
                    onChange={(e) => setFormData({ ...formData, level: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600 focus:border-transparent"
                  >
                    {levels.map((level) => (
                      <option key={level.value} value={level.value}>
                        {level.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Class
                  </label>
                  <input
                    type="text"
                    value={formData.class}
                    onChange={(e) => setFormData({ ...formData, class: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600 focus:border-transparent"
                    placeholder="e.g., 10, 12, BS-3"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Subject
                  </label>
                  <select
                    value={formData.subject}
                    onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600 focus:border-transparent"
                  >
                    {subjects.map((subject) => (
                      <option key={subject} value={subject}>
                        {subject}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {uploadType === 'past_paper' && (
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Year
                  </label>
                  <input
                    type="number"
                    value={formData.year}
                    onChange={(e) => setFormData({ ...formData, year: parseInt(e.target.value) })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600 focus:border-transparent"
                    min="2000"
                    max={new Date().getFullYear()}
                  />
                </div>
              )}

              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Language
                </label>
                <select
                  value={formData.language}
                  onChange={(e) => setFormData({ ...formData, language: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600 focus:border-transparent"
                >
                  <option value="english">English</option>
                  <option value="urdu">Urdu</option>
                  <option value="mixed">Mixed</option>
                </select>
              </div>

              <button
                type="submit"
                disabled={!file || uploading}
                className="w-full bg-purple-600 text-white py-3 rounded-lg hover:bg-purple-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {uploading ? (
                  <>
                    <Loader className="w-5 h-5 animate-spin" />
                    Uploading...
                  </>
                ) : (
                  <>
                    <Upload className="w-5 h-5" />
                    Upload Official Content
                  </>
                )}
              </button>
            </form>
          </div>
        </div>

        {/* Info Panel */}
        <div className="lg:col-span-1">
          <div className="bg-purple-50 border border-purple-200 rounded-xl p-6 sticky top-24">
            <h3 className="font-semibold text-purple-900 mb-4">Official Content Guidelines</h3>
            <ul className="space-y-3 text-sm text-purple-800">
              <li className="flex items-start gap-2">
                <CheckCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
                <span>Content will be marked as <strong>Official</strong> and <strong>Verified</strong></span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
                <span>Ensure content is from official sources (PCTB, FBISE, etc.)</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
                <span>Clean PDFs without watermarks preferred</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
                <span>Content will be processed and embedded for AI search</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
                <span>All users will have read-only access to official content</span>
              </li>
            </ul>

            <div className="mt-6 pt-6 border-t border-purple-200">
              <h4 className="font-medium text-purple-900 mb-2">Supported Formats</h4>
              <div className="flex flex-wrap gap-2">
                <span className="px-3 py-1 bg-white text-purple-700 rounded-full text-xs font-medium">PDF</span>
                <span className="px-3 py-1 bg-white text-purple-700 rounded-full text-xs font-medium">JPG</span>
                <span className="px-3 py-1 bg-white text-purple-700 rounded-full text-xs font-medium">PNG</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
