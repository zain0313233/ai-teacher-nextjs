'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

interface PastPaper {
  id: string;
  subject: string;
  year: number;
  class: string;
  board: string;
  examType: string;
  fileName: string;
  processed: boolean;
  createdAt: string;
}

export default function PastPapersPage() {
  const router = useRouter();
  const [pastPapers, setPastPapers] = useState<PastPaper[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState('');

  // Form state
  const [file, setFile] = useState<File | null>(null);
  const [subject, setSubject] = useState('');
  const [isMultiYear, setIsMultiYear] = useState(false);
  const [singleYear, setSingleYear] = useState(new Date().getFullYear());
  const [yearRange, setYearRange] = useState({
    from: 2012,
    to: new Date().getFullYear(),
  });
  const [className, setClassName] = useState('');
  const [board, setBoard] = useState('Punjab Board');
  const [examType, setExamType] = useState('final');

  useEffect(() => {
    fetchPastPapers();
  }, []);

  const fetchPastPapers = async () => {
    try {
      const token = localStorage.getItem('accessToken');
      const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api';
      const response = await fetch(`${API_URL}/past-papers`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();
      if (data.success) {
        setPastPapers(data.pastPapers);
      }
    } catch (error) {
      console.error('Error fetching past papers:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
    }
  };

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!file) {
      alert('Please select a file (PDF or image)');
      return;
    }

    if (!subject || !className) {
      alert('Please fill all required fields');
      return;
    }

    setUploading(true);
    setUploadProgress('Uploading file...');

    try {
      const token = localStorage.getItem('accessToken');
      const formData = new FormData();
      formData.append('file', file);
      formData.append('subject', subject);
      formData.append('class', className);
      formData.append('board', board);
      formData.append('examType', examType);
      formData.append('isMultiYear', isMultiYear.toString());
      
      if (isMultiYear) {
        formData.append('yearFrom', yearRange.from.toString());
        formData.append('yearTo', yearRange.to.toString());
      } else {
        formData.append('year', singleYear.toString());
      }

      const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api';
      const response = await fetch(`${API_URL}/past-papers/upload`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      });

      const data = await response.json();

      if (data.success) {
        setUploadProgress('Processing past paper... This may take a few minutes.');
        
        // Reset form
        setFile(null);
        setSubject('');
        setClassName('');
        setIsMultiYear(false);
        
        // Refresh list
        setTimeout(() => {
          fetchPastPapers();
          setUploadProgress('');
          setUploading(false);
        }, 3000);
      } else {
        alert('Upload failed: ' + (data.message || 'Unknown error'));
        setUploading(false);
        setUploadProgress('');
      }
    } catch (error) {
      console.error('Error uploading:', error);
      alert('Upload failed. Please try again.');
      setUploading(false);
      setUploadProgress('');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this past paper?')) {
      return;
    }

    try {
      const token = localStorage.getItem('accessToken');
      const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api';
      const response = await fetch(`${API_URL}/past-papers/${id}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();
      if (data.success) {
        fetchPastPapers();
      }
    } catch (error) {
      console.error('Error deleting:', error);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading past papers...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Past Papers</h1>
        <p className="text-gray-600">
          Upload past papers to train AI on Punjab Board exam patterns
        </p>
      </div>

      {/* Upload Form */}
      <div className="bg-white rounded-lg shadow-md p-6 mb-8">
        <h2 className="text-xl font-semibold mb-4">Upload Past Paper</h2>
        
        <form onSubmit={handleUpload} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Subject *
              </label>
              <input
                type="text"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="e.g., Mathematics"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Class *
              </label>
              <input
                type="text"
                value={className}
                onChange={(e) => setClassName(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="e.g., 10"
                required
              />
            </div>

            <div className="md:col-span-2">
              <label className="flex items-center space-x-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isMultiYear}
                  onChange={(e) => setIsMultiYear(e.target.checked)}
                  className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                />
                <span className="text-sm font-medium text-gray-700">
                  This file contains papers from multiple years (e.g., 2012-2020)
                </span>
              </label>
            </div>

            {isMultiYear ? (
              <>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Year From *
                  </label>
                  <input
                    type="number"
                    value={yearRange.from}
                    onChange={(e) => setYearRange({ ...yearRange, from: parseInt(e.target.value) })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    min="2000"
                    max={yearRange.to}
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Year To *
                  </label>
                  <input
                    type="number"
                    value={yearRange.to}
                    onChange={(e) => setYearRange({ ...yearRange, to: parseInt(e.target.value) })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    min={yearRange.from}
                    max={new Date().getFullYear()}
                    required
                  />
                </div>
              </>
            ) : (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Year *
                </label>
                <input
                  type="number"
                  value={singleYear}
                  onChange={(e) => setSingleYear(parseInt(e.target.value))}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  min="2000"
                  max={new Date().getFullYear()}
                  required
                />
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Board
              </label>
              <input
                type="text"
                value={board}
                onChange={(e) => setBoard(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Exam Type
              </label>
              <select
                value={examType}
                onChange={(e) => setExamType(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="final">Final Exam</option>
                <option value="mid-term">Mid-term</option>
                <option value="quiz">Quiz</option>
              </select>
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                File (PDF or Images) *
              </label>
              <input
                type="file"
                accept=".pdf,image/*"
                onChange={handleFileChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
              />
              <p className="mt-1 text-xs text-gray-500">
                Supported formats: PDF, JPG, PNG. For multiple images, upload as a single PDF.
              </p>
            </div>
          </div>

          <button
            type="submit"
            disabled={uploading}
            className="w-full bg-blue-600 text-white py-3 px-6 rounded-lg hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors font-medium"
          >
            {uploading ? 'Uploading...' : 'Upload Past Paper'}
          </button>

          {uploadProgress && (
            <div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
              <p className="text-blue-800 text-sm">{uploadProgress}</p>
            </div>
          )}
        </form>
      </div>

      {/* Past Papers List */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-xl font-semibold mb-4">Uploaded Past Papers</h2>

        {pastPapers.length === 0 ? (
          <div className="text-center py-12">
            <svg
              className="mx-auto h-12 w-12 text-gray-400"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
              />
            </svg>
            <p className="mt-4 text-gray-600">No past papers uploaded yet</p>
            <p className="text-sm text-gray-500 mt-2">
              Upload past papers to enable intelligent exam generation
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Subject
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Year
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Class
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Type
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {pastPapers.map((paper) => (
                  <tr key={paper.id}>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">
                        {paper.subject}
                      </div>
                      <div className="text-sm text-gray-500">{paper.fileName}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {paper.year}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {paper.class}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {paper.examType}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {paper.processed ? (
                        <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800">
                          Processed
                        </span>
                      ) : (
                        <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-yellow-100 text-yellow-800">
                          Processing...
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <button
                        onClick={() => handleDelete(paper.id)}
                        className="text-red-600 hover:text-red-900"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Info Box */}
      <div className="mt-8 bg-blue-50 border border-blue-200 rounded-lg p-6">
        <h3 className="text-lg font-semibold text-blue-900 mb-2">
          📚 Upload Guidelines
        </h3>
        <div className="space-y-3 text-sm text-blue-800">
          <div>
            <strong>Single Year Papers:</strong>
            <ul className="ml-4 mt-1 space-y-1">
              <li>• Upload individual PDF or image files</li>
              <li>• Specify the exact year (e.g., 2023)</li>
              <li>• Best for scanned paper images or single-year PDFs</li>
            </ul>
          </div>
          <div>
            <strong>Multi-Year Papers:</strong>
            <ul className="ml-4 mt-1 space-y-1">
              <li>• Check "multiple years" checkbox</li>
              <li>• Specify year range (e.g., 2012-2020)</li>
              <li>• AI will automatically detect and separate papers by year</li>
              <li>• Perfect for compiled past paper books</li>
            </ul>
          </div>
          <div className="pt-2 border-t border-blue-300">
            <strong>🔥 How AI Analyzes Papers:</strong>
            <ul className="ml-4 mt-1 space-y-1">
              <li>✓ Extracts questions, concepts, and methods</li>
              <li>✓ Identifies patterns and frequently repeated topics</li>
              <li>✓ Calculates priority scores based on frequency</li>
              <li>✓ Generates exams matching Punjab Board patterns</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
