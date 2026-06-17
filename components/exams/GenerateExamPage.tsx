'use client';

import { Sparkles, Loader2, CheckCircle2, Download } from 'lucide-react';
import { useState, Suspense, useEffect, useRef } from 'react';
import { useRouter, useSearchParams, usePathname } from 'next/navigation';
import { api } from '@/lib/api';
import { toast } from 'sonner';
import { AIExamAssistant } from '@/components/AIExamAssistant';
import PatternCoveragePanel from '@/components/pattern/PatternCoveragePanel';

type ChapterOption = { number: number; name: string };

function buildTopicsFromChapters(
  chapters: ChapterOption[],
  chapterStart: string,
  chapterEnd: string,
  examType: string,
): string {
  if (!chapters.length) return '';

  if (examType === 'final') {
    return chapters
      .map((ch) => `Chapter ${ch.number}: ${ch.name}`)
      .join(', ');
  }

  const start = parseInt(chapterStart, 10);
  const end = parseInt(chapterEnd, 10);
  if (!chapterStart || !chapterEnd || Number.isNaN(start) || Number.isNaN(end)) {
    return '';
  }

  return chapters
    .filter((ch) => ch.number >= start && ch.number <= end)
    .map((ch) => `Chapter ${ch.number}: ${ch.name}`)
    .join(', ');
}

function triggerBrowserDownload(fileUrl: string, fileName: string) {
  const link = document.createElement('a');
  link.href = fileUrl;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

function GenerateExamContent() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const preselectedPattern = searchParams.get('pattern');
  const basePath = pathname.startsWith('/teacher') ? '/teacher' : '/dashboard';
  
  const [patterns, setPatterns] = useState<any[]>([]);
  const [chapters, setChapters] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingChapters, setLoadingChapters] = useState(false);
  const [generating, setGenerating] = useState(false);
  const topicsTouchedRef = useRef(false);
  
  // New: Generated exam state
  const [generatedExam, setGeneratedExam] = useState<{
    fileUrl: string;
    fileName: string;
    examId?: string;
    examData: any;
  } | null>(null);
  
  const [formData, setFormData] = useState({
    patternId: preselectedPattern || '',
    subject: '',
    class: '',
    section: '',
    examType: '',
    chapterStart: '',
    chapterEnd: '',
    includeAnswerKeyLayout: false,
    timeAllowed: '2 Hours',
    topics: '',
    usePastPaperIntelligence: true,  // NEW!
    generationMode: 'smart'  // NEW!
  });

  useEffect(() => {
    loadPatterns();
  }, []);

  useEffect(() => {
    if (formData.subject) {
      topicsTouchedRef.current = false;
      loadChapters(formData.subject);
    } else {
      setChapters([]);
    }
  }, [formData.subject]);

  // Auto-fill topics from selected chapter range (unless user edited the field)
  useEffect(() => {
    if (topicsTouchedRef.current) return;
    const autoTopics = buildTopicsFromChapters(
      chapters,
      formData.chapterStart,
      formData.chapterEnd,
      formData.examType,
    );
    if (autoTopics) {
      setFormData((prev) =>
        prev.topics === autoTopics ? prev : { ...prev, topics: autoTopics },
      );
    }
  }, [chapters, formData.chapterStart, formData.chapterEnd, formData.examType]);

  const loadPatterns = async () => {
    try {
      const response = await api.getPatterns();
      // Extract the patterns array from the response
      const patternsData = Array.isArray(response) ? response : (response.patterns || []);
      setPatterns(patternsData);
    } catch (error: any) {
      console.error('Failed to load patterns:', error);
      toast.error('Failed to load patterns');
    } finally {
      setLoading(false);
    }
  };

  const loadChapters = async (subject: string) => {
    setLoadingChapters(true);
    try {
      const data = await api.getChapters(subject);
      const chaptersList = Array.isArray(data?.chapters) ? data.chapters : [];
      const normalized = chaptersList
        .map((ch: Record<string, unknown>) => {
          const number = ch.number ?? ch.chapterNumber ?? ch.chapter_number;
          const name = ch.name ?? ch.chapterName ?? ch.chapter_name;
          if (number == null || !name) return null;
          const chapterNumber = typeof number === 'number' ? number : parseInt(String(number), 10);
          if (Number.isNaN(chapterNumber)) return null;
          return { number: chapterNumber, name: String(name) };
        })
        .filter(Boolean) as ChapterOption[];

      if (normalized.length > 0) {
        setChapters(normalized);
        const total = data.totalChapters ?? data.total_chapters ?? normalized.length;
        toast.success(`Found ${total} chapters`);
      } else {
        setChapters([]);
        toast.info('No chapters found. Please upload a textbook for this subject first.');
      }
    } catch (error: any) {
      console.error('Failed to load chapters:', error);
      setChapters([]);
      toast.error(error.message || 'Failed to load chapters');
    } finally {
      setLoadingChapters(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;

    if (name === 'topics') {
      topicsTouchedRef.current = true;
    }
    
    if (type === 'checkbox') {
      const checked = (e.target as HTMLInputElement).checked;
      setFormData(prev => ({ ...prev, [name]: checked }));
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }
  };

  const resolveTopicsForSubmit = (): string[] => {
    const manual = formData.topics.split(',').map((t) => t.trim()).filter(Boolean);
    if (manual.length > 0) return manual;
    const auto = buildTopicsFromChapters(
      chapters,
      formData.chapterStart,
      formData.chapterEnd,
      formData.examType,
    );
    return auto.split(',').map((t) => t.trim()).filter(Boolean);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validation
    if (!formData.subject || !formData.class || !formData.section || !formData.examType) {
      toast.error('Please fill all required fields');
      return;
    }

    // Validate chapter range for mid-term, quiz, practical
    const needsChapterRange = ['mid-term', 'quiz', 'practical'].includes(formData.examType);
    if (needsChapterRange && (!formData.chapterStart || !formData.chapterEnd)) {
      toast.error('Please select chapter range');
      return;
    }

    if (needsChapterRange && parseInt(formData.chapterEnd) < parseInt(formData.chapterStart)) {
      toast.error('End chapter must be after start chapter');
      return;
    }

    setGenerating(true);

    try {
      // Get pattern data if selected
      let pattern = null;
      if (formData.patternId) {
        const selectedPattern = patterns.find(p => p.id === formData.patternId);
        if (selectedPattern) {
          pattern = {
            sections: selectedPattern.sections,
            instructions: 'Read all questions carefully. Answer all questions.'
          };
        }
      }

      // Prepare request data
      const requestData = {
        subject: formData.subject,
        class: formData.class,
        section: formData.section,
        examType: formData.examType,
        chapterStart: formData.chapterStart ? parseInt(formData.chapterStart) : null,
        chapterEnd: formData.chapterEnd ? parseInt(formData.chapterEnd) : null,
        patternId: formData.patternId || null,
        pattern: pattern || {
          sections: [],
          instructions: 'Read all questions carefully.'
        },
        includeAnswerKeyLayout: formData.includeAnswerKeyLayout,
        timeAllowed: formData.timeAllowed,
        topics: resolveTopicsForSubmit(),
        usePastPaperIntelligence: formData.usePastPaperIntelligence,  // NEW!
        generationMode: formData.generationMode  // NEW!
      };

      // Call API to generate exam
      const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api';
      const response = await fetch(`${API_URL}/exams/generate-with-documents`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('accessToken')}`
        },
        body: JSON.stringify(requestData)
      });

      if (!response.ok) {
        let message = 'Failed to generate exam';
        try {
          const errBody = await response.json();
          message = errBody.message || errBody.detail || message;
        } catch {
          /* non-JSON error body */
        }
        throw new Error(message);
      }

      // Get the blob and create a URL for it
      const blob = await response.blob();

      if (blob.size < 500) {
        const text = await blob.text();
        try {
          const errBody = JSON.parse(text);
          throw new Error(errBody.message || errBody.detail || 'Generation returned an empty file');
        } catch (parseErr: any) {
          if (parseErr?.message && !parseErr.message.includes('JSON')) {
            throw parseErr;
          }
          throw new Error('Generation returned an empty or invalid file');
        }
      }

      const contentDisposition = response.headers.get('content-disposition');
      const examId = response.headers.get('x-exam-id') || undefined;
      
      // Extract filename from header, or build a descriptive one from form data
      const buildFallbackName = () => {
        const subj = (formData.subject || 'Exam').replace(/\s+/g, '_');
        const cls = formData.class ? `_Class${formData.class}` : '';
        const typeMap: Record<string, string> = { 'quiz': 'Quiz', 'mid-term': 'Mid_Term', 'final': 'Final_Exam', 'practical': 'Practical' };
        const typ = typeMap[formData.examType] || (formData.examType || 'Exam').replace(/[\s-]+/g, '_');
        return `${subj}${cls}_${typ}.docx`;
      };

      let filename = buildFallbackName();
      if (contentDisposition) {
        const match = contentDisposition.match(/filename="?([^"]+)"?/);
        if (match) filename = match[1];
      }

      // Create a URL for the blob
      const fileUrl = window.URL.createObjectURL(blob);

      // Store the generated exam data
      setGeneratedExam({
        fileUrl,
        fileName: filename,
        examId,
        examData: requestData,
      });

      triggerBrowserDownload(fileUrl, filename);
      toast.success('Exam generated! Download started — scroll up to see details.');
      
      window.scrollTo({ top: 0, behavior: 'smooth' });

    } catch (error: any) {
      console.error('Failed to generate exam:', error);
      toast.error(error.message || 'Failed to generate exam');
    } finally {
      setGenerating(false);
    }
  };

  const showChapterRange = ['mid-term', 'quiz', 'practical'].includes(formData.examType);
  const filteredEndChapters: any[] = chapters.filter((ch: any) => ch.number > parseInt(formData.chapterStart || '0'));
  const showPatternCoverage =
    formData.usePastPaperIntelligence &&
    formData.subject &&
    formData.chapterStart &&
    formData.chapterEnd;
  const pastPapersHref = `${basePath}/past-papers`;

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8 relative">
      {generating && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
          <div className="exam-generating-modal rounded-2xl shadow-2xl p-8 max-w-md mx-4 text-center border border-gray-200 bg-white">
            <Loader2 className="w-12 h-12 animate-spin text-blue-600 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">Generating your exam…</h3>
            <p className="text-gray-600 text-sm">
              AI is writing questions from your textbook. This can take 2–5 minutes — please keep this tab open.
            </p>
          </div>
        </div>
      )}

      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Generate Exam</h1>
        <p className="text-gray-600">Create a custom exam paper based on your teaching materials</p>
      </div>

      {generatedExam && (
        <div id="exam-results" className="exam-results-panel rounded-xl shadow-lg border-2 border-green-500/40 p-6 sm:p-8">
          <div className="flex flex-col sm:flex-row sm:items-center gap-4 mb-6">
            <div className="w-14 h-14 bg-green-500/20 rounded-full flex items-center justify-center shrink-0">
              <CheckCircle2 className="w-8 h-8 text-green-500" />
            </div>
            <div className="flex-1">
              <h2 className="text-2xl font-bold text-gray-900">Exam ready!</h2>
              <p className="text-gray-600 mt-1">
                <span className="font-medium text-gray-900">{generatedExam.fileName}</span>
                {generatedExam.examId && (
                  <span className="text-gray-500 text-sm ml-2">· saved to history</span>
                )}
              </p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <a
              href={generatedExam.fileUrl}
              download={generatedExam.fileName}
              className="flex-1 inline-flex items-center justify-center gap-2 bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors font-medium"
            >
              <Download className="w-5 h-5" />
              Download Exam (DOCX)
            </a>
            <button
              type="button"
              onClick={() => router.push(`${basePath}/history`)}
              className="px-6 py-3 border-2 border-blue-600 text-blue-600 rounded-lg hover:bg-blue-50 transition-colors font-medium"
            >
              View in History
            </button>
            <button
              type="button"
              onClick={() => setGeneratedExam(null)}
              className="px-6 py-3 border-2 border-gray-300 text-gray-700 rounded-lg hover:border-gray-400 transition-colors"
            >
              Dismiss
            </button>
          </div>
        </div>
      )}

      {/* Form */}
      <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-sm border border-gray-200 p-8">
        <div className="space-y-6">
          {/* Basic Information */}
          <div>
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Basic Information</h2>
            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <label htmlFor="patternId" className="block text-sm font-medium text-gray-700 mb-2">
                  Select Paper Pattern
                </label>
                <select
                  id="patternId"
                  name="patternId"
                  value={formData.patternId}
                  onChange={handleChange}
                  className="w-full px-4 py-3 bg-gray-50 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent"
                >
                  <option value="">None (Custom Configuration)</option>
                  {patterns.map(pattern => (
                    <option key={pattern.id} value={pattern.id}>
                      {pattern.name} ({pattern.totalMarks} marks)
                    </option>
                  ))}
                </select>
                <p className="mt-2 text-sm text-gray-500">
                  Optional: Use a saved pattern or configure manually
                </p>
              </div>

              <div>
                <label htmlFor="subject" className="block text-sm font-medium text-gray-700 mb-2">
                  Subject *
                </label>
                <select
                  id="subject"
                  name="subject"
                  value={formData.subject}
                  onChange={handleChange}
                  className="w-full px-4 py-3 bg-gray-50 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent"
                  required
                >
                  <option value="">Select Subject</option>
                  <option value="Mathematics">Mathematics</option>
                  <option value="Physics">Physics</option>
                  <option value="Chemistry">Chemistry</option>
                  <option value="Biology">Biology</option>
                  <option value="English">English</option>
                </select>
              </div>

              <div>
                <label htmlFor="class" className="block text-sm font-medium text-gray-700 mb-2">
                  Class/Grade *
                </label>
                <input
                  id="class"
                  name="class"
                  type="text"
                  value={formData.class}
                  onChange={handleChange}
                  placeholder="e.g., Grade 10"
                  className="w-full px-4 py-3 bg-gray-50 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent"
                  required
                />
              </div>

              <div>
                <label htmlFor="section" className="block text-sm font-medium text-gray-700 mb-2">
                  Section *
                </label>
                <input
                  id="section"
                  name="section"
                  type="text"
                  value={formData.section}
                  onChange={handleChange}
                  placeholder="e.g., A"
                  className="w-full px-4 py-3 bg-gray-50 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent"
                  required
                />
              </div>

              <div>
                <label htmlFor="examType" className="block text-sm font-medium text-gray-700 mb-2">
                  Exam Type *
                </label>
                <select
                  id="examType"
                  name="examType"
                  value={formData.examType}
                  onChange={handleChange}
                  className="w-full px-4 py-3 bg-gray-50 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent"
                  required
                >
                  <option value="">Select Type</option>
                  <option value="mid-term">Mid-Term Exam</option>
                  <option value="quiz">Quiz</option>
                  <option value="practical">Practical</option>
                  <option value="final">Final Exam</option>
                </select>
              </div>

              <div>
                <label htmlFor="timeAllowed" className="block text-sm font-medium text-gray-700 mb-2">
                  Time Allowed *
                </label>
                <input
                  id="timeAllowed"
                  name="timeAllowed"
                  type="text"
                  value={formData.timeAllowed}
                  onChange={handleChange}
                  placeholder="e.g., 2 Hours"
                  className="w-full px-4 py-3 bg-gray-50 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent"
                  required
                />
              </div>
            </div>
          </div>

          {/* Chapter Information */}
          {formData.subject && (
            <div className="border-t border-gray-200 pt-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Chapter Information</h2>
              
              {loadingChapters ? (
                <div className="flex items-center gap-2 text-gray-600">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Loading chapters...</span>
                </div>
              ) : chapters.length > 0 ? (
                <div className="space-y-4">
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                    <p className="text-sm text-blue-800">
                      <span className="font-semibold">Total Chapters:</span> {chapters.length}
                    </p>
                  </div>

                  {showChapterRange && (
                    <div className="grid md:grid-cols-2 gap-6">
                      <div>
                        <label htmlFor="chapterStart" className="block text-sm font-medium text-gray-700 mb-2">
                          Start Chapter *
                        </label>
                        <select
                          id="chapterStart"
                          name="chapterStart"
                          value={formData.chapterStart}
                          onChange={handleChange}
                          className="w-full px-4 py-3 bg-gray-50 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent"
                          required={showChapterRange}
                        >
                          <option value="">Select Start Chapter</option>
                          {chapters.map(ch => (
                            <option key={ch.number} value={ch.number}>
                              Chapter {ch.number}: {ch.name}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label htmlFor="chapterEnd" className="block text-sm font-medium text-gray-700 mb-2">
                          End Chapter *
                        </label>
                        <select
                          id="chapterEnd"
                          name="chapterEnd"
                          value={formData.chapterEnd}
                          onChange={handleChange}
                          className="w-full px-4 py-3 bg-gray-50 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent"
                          required={showChapterRange}
                          disabled={!formData.chapterStart}
                        >
                          <option value="">Select End Chapter</option>
                          {filteredEndChapters.map(ch => (
                            <option key={ch.number} value={ch.number}>
                              Chapter {ch.number}: {ch.name}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                  )}

                  {formData.examType === 'final' && (
                    <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                      <p className="text-sm text-green-800">
                        Final exam will automatically include questions from all {chapters.length} chapters
                      </p>
                    </div>
                  )}
                </div>
              ) : (
                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                  <p className="text-sm text-yellow-800">
                    No chapters found for this subject. Please upload a textbook first.
                  </p>
                </div>
              )}
            </div>
          )}

          {/* Topics */}
          <div className="border-t border-gray-200 pt-6">
            <label htmlFor="topics" className="block text-sm font-medium text-gray-700 mb-2">
              Topics to Cover
            </label>
            <textarea
              id="topics"
              name="topics"
              value={formData.topics}
              onChange={handleChange}
              rows={3}
              className="w-full px-4 py-3 bg-gray-50 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent"
              placeholder="Auto-filled from your chapter selection. Edit to add extra topics."
            ></textarea>
            <p className="mt-2 text-sm text-gray-500">
              Filled automatically from chapter names when you pick a range (or all chapters for final exams). You can add more topics separated by commas.
            </p>
          </div>

          {/* Past Paper Intelligence */}
          <div className="border-t border-gray-200 pt-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-yellow-500" />
              Past Paper Intelligence
            </h2>
            
            <div className="bg-gradient-to-r from-blue-50 to-purple-50 border border-blue-200 rounded-lg p-6 mb-4">
              <div className="flex items-start gap-3">
                <div className="flex-shrink-0">
                  <svg className="w-6 h-6 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                  </svg>
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-gray-900 mb-2">AI learns from real Punjab Board patterns</h3>
                  <p className="text-sm text-gray-700 mb-3">
                    Enable this to generate exams based on analyzed past papers. The AI will prioritize frequently repeated topics and question patterns.
                  </p>
                  <div className="space-y-2 text-sm text-gray-600">
                    <div className="flex items-center gap-2">
                      <svg className="w-4 h-4 text-green-600" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                      </svg>
                      <span>Identifies high-frequency topics</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <svg className="w-4 h-4 text-green-600" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                      </svg>
                      <span>Follows real board exam patterns</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <svg className="w-4 h-4 text-green-600" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                      </svg>
                      <span>Generates relevant, exam-ready questions</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <label className="flex items-center gap-3">
                <input 
                  type="checkbox" 
                  name="usePastPaperIntelligence"
                  checked={formData.usePastPaperIntelligence ?? true}
                  onChange={handleChange}
                  className="w-5 h-5 text-blue-600 border-gray-300 rounded focus:ring-blue-500" 
                />
                <div>
                  <span className="text-gray-700 font-medium">Enable Past Paper Intelligence</span>
                  <p className="text-sm text-gray-500">Use analyzed patterns from uploaded past papers</p>
                </div>
              </label>

              {formData.usePastPaperIntelligence && (
                <div className="ml-8 space-y-3">
                  <div>
                    <label htmlFor="generationMode" className="block text-sm font-medium text-gray-700 mb-2">
                      Generation Mode
                    </label>
                    <select
                      id="generationMode"
                      name="generationMode"
                      value={formData.generationMode || 'smart'}
                      onChange={handleChange}
                      className="w-full px-4 py-3 bg-gray-50 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent"
                    >
                      <option value="normal">Normal - Balanced mix of textbook and patterns</option>
                      <option value="smart">Smart - Prioritize important patterns</option>
                      <option value="prediction">Prediction - Only high-frequency topics (Exam Prep Mode)</option>
                    </select>
                    <p className="mt-2 text-sm text-gray-500">
                      {formData.generationMode === 'prediction' && '🔥 Best for exam preparation - focuses on most likely topics'}
                      {formData.generationMode === 'smart' && '⚡ Recommended - balances coverage with priority'}
                      {formData.generationMode === 'normal' && '📚 Standard - includes all topics with pattern guidance'}
                    </p>
                  </div>
                  {showPatternCoverage && (
                    <PatternCoveragePanel
                      subject={formData.subject}
                      chapterStart={parseInt(formData.chapterStart, 10)}
                      chapterEnd={parseInt(formData.chapterEnd, 10)}
                      mode={formData.generationMode || 'smart'}
                      pastPapersHref={pastPapersHref}
                    />
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Additional Options */}
          <div className="border-t border-gray-200 pt-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Additional Options</h2>
            <div className="space-y-3">
              <label className="flex items-center gap-3">
                <input 
                  type="checkbox" 
                  name="includeAnswerKeyLayout"
                  checked={formData.includeAnswerKeyLayout}
                  onChange={handleChange}
                  className="w-5 h-5 text-blue-600 border-gray-300 rounded focus:ring-blue-500" 
                />
                <div>
                  <span className="text-gray-700 font-medium">Include Answer Key Layout</span>
                  <p className="text-sm text-gray-500">Add blank space for students to write answers</p>
                </div>
              </label>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-4 pt-6 border-t border-gray-200">
            <button
              type="submit"
              disabled={generating}
              className="flex-1 bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {generating ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Generating Exam...
                </>
              ) : (
                <>
                  <Sparkles className="w-5 h-5" />
                  Generate Exam
                </>
              )}
            </button>
            <button
              type="button"
              onClick={() => router.push(basePath)}
              className="px-6 py-3 border-2 border-gray-300 text-gray-700 rounded-lg hover:border-gray-400 transition-colors"
            >
              Cancel
            </button>
          </div>
        </div>
      </form>


      {/* AI Exam Assistant */}
      <AIExamAssistant
        formHints={{
          subject: formData.subject || undefined,
          class: formData.class || undefined,
          examType: formData.examType || undefined,
          patternId: formData.patternId || undefined,
          section: formData.section || undefined,
          chapterStart: formData.chapterStart
            ? parseInt(formData.chapterStart, 10)
            : undefined,
          chapterEnd: formData.chapterEnd
            ? parseInt(formData.chapterEnd, 10)
            : undefined,
          topics: resolveTopicsForSubmit(),
        }}
        onExamGenerated={(examData: any) => {
          // Handle exam generated via chat (files are base64 encoded)
          if (examData.files && examData.files.length > 0) {
            const file = examData.files[0];
            // Decode base64 to binary
            const binaryStr = atob(file.data);
            const bytes = new Uint8Array(binaryStr.length);
            for (let i = 0; i < binaryStr.length; i++) {
              bytes[i] = binaryStr.charCodeAt(i);
            }
            const blob = new Blob([bytes], { 
              type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' 
            });
            const fileUrl = window.URL.createObjectURL(blob);
            
            setGeneratedExam({
              fileUrl,
              fileName: file.filename,
              examData: examData.exam_preview,
            });

            triggerBrowserDownload(fileUrl, file.filename);
            toast.success('Exam generated! Download started.');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }
        }}
      />
    </div>
  );
}


export default function GenerateExam() {
  return (
    <Suspense fallback={<div className="text-center py-8">Loading...</div>}>
      <GenerateExamContent />
    </Suspense>
  );
}
