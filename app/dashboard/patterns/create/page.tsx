'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Plus, Trash2, Eye, Save, ArrowLeft, Loader2 } from 'lucide-react';
import { useState } from 'react';
import { api } from '@/lib/api';
import { toast } from 'sonner';
import PatternPreviewModal from './PatternPreviewModal';
import AIPatternAssistant from './AIPatternAssistant';

interface Section {
  id: string;
  name: string;
  questionType: string;
  numberOfQuestions: number;
  questionsToAttempt?: number; // Optional: for "attempt X out of Y"
  marksPerQuestion: number;
}

export default function CreatePattern() {
  const router = useRouter();
  const [patternName, setPatternName] = useState('');
  const [subject, setSubject] = useState('');
  const [totalMarks, setTotalMarks] = useState('100');
  const [duration, setDuration] = useState('');
  const [instructions, setInstructions] = useState('');
  const [saving, setSaving] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [sections, setSections] = useState<Section[]>([
    {
      id: '1',
      name: 'Section A',
      questionType: 'MCQ',
      numberOfQuestions: 10,
      questionsToAttempt: 10,
      marksPerQuestion: 1
    }
  ]);

  const handleAIPatternCreated = (pattern: any) => {
    // Redirect to patterns list to show the newly created pattern
    toast.success(`Pattern "${pattern.name}" created successfully!`);
    setTimeout(() => {
      router.push('/dashboard/patterns');
    }, 1000);
  };

  const addSection = () => {
    const newSection: Section = {
      id: Date.now().toString(),
      name: `Section ${String.fromCharCode(65 + sections.length)}`,
      questionType: 'MCQ',
      numberOfQuestions: 5,
      questionsToAttempt: 5,
      marksPerQuestion: 2
    };
    setSections([...sections, newSection]);
  };

  const removeSection = (id: string) => {
    setSections(sections.filter(section => section.id !== id));
  };

  const updateSection = (id: string, field: keyof Section, value: string | number) => {
    setSections(sections.map(section => {
      if (section.id === id) {
        const updatedSection = { ...section, [field]: value };
        
        // For MCQ sections, always set questionsToAttempt equal to numberOfQuestions
        if (updatedSection.questionType === 'MCQ') {
          updatedSection.questionsToAttempt = updatedSection.numberOfQuestions;
        }
        
        // If changing question type to MCQ, sync questionsToAttempt
        if (field === 'questionType' && value === 'MCQ') {
          updatedSection.questionsToAttempt = updatedSection.numberOfQuestions;
        }
        
        return updatedSection;
      }
      return section;
    }));
  };

  const calculateTotalMarks = () => {
    return sections.reduce((total, section) => {
      const questionsToCount = section.questionsToAttempt || section.numberOfQuestions;
      return total + (questionsToCount * section.marksPerQuestion);
    }, 0);
  };

  const handleSave = async () => {
    if (!patternName.trim()) {
      toast.error('Please enter a pattern name');
      return;
    }

    if (!subject) {
      toast.error('Please select a subject');
      return;
    }

    if (!duration) {
      toast.error('Please enter exam duration');
      return;
    }

    if (sections.length === 0) {
      toast.error('Please add at least one section');
      return;
    }

    try {
      setSaving(true);
      
      // Parse duration to minutes
      const durationInMinutes = parseDuration(duration);
      
      await api.createPattern({
        name: patternName,
        subject,
        totalMarks: parseInt(totalMarks),
        duration: durationInMinutes,
        sections: sections.map(s => ({
          name: s.name,
          questionType: s.questionType,
          numberOfQuestions: s.numberOfQuestions,
          questionsToAttempt: s.questionsToAttempt || s.numberOfQuestions,
          marksPerQuestion: s.marksPerQuestion,
        })),
      });

      toast.success('Pattern created successfully');
      router.push('/dashboard/patterns');
    } catch (error: any) {
      toast.error(error.message || 'Failed to create pattern');
    } finally {
      setSaving(false);
    }
  };

  const parseDuration = (duration: string): number => {
    // Parse duration like "2 Hours", "120 Minutes", "1.5 Hours"
    const lower = duration.toLowerCase();
    
    if (lower.includes('hour')) {
      const hours = parseFloat(lower.replace(/[^0-9.]/g, ''));
      return Math.round(hours * 60);
    } else if (lower.includes('min')) {
      return parseInt(lower.replace(/[^0-9]/g, ''));
    }
    
    // Default: assume minutes
    return parseInt(duration) || 120;
  };

  const handlePreview = () => {
    if (!patternName.trim()) {
      toast.error('Please enter a pattern name');
      return;
    }
    if (!subject) {
      toast.error('Please select a subject');
      return;
    }
    if (sections.length === 0) {
      toast.error('Please add at least one section');
      return;
    }
    setShowPreview(true);
  };

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      {/* Header */}
      <div>
        <Link 
          href="/dashboard/patterns"
          className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-4"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Patterns
        </Link>
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Create Paper Pattern</h1>
        <p className="text-gray-600">Design a custom exam paper template for future use</p>
      </div>

      {/* Basic Information */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8">
        <h2 className="text-xl font-semibold text-gray-900 mb-6">Basic Information</h2>
        <div className="grid md:grid-cols-2 gap-6">
          <div className="md:col-span-2">
            <label htmlFor="patternName" className="block text-sm font-medium text-gray-700 mb-2">
              Pattern Name *
            </label>
            <input
              id="patternName"
              type="text"
              value={patternName}
              onChange={(e) => setPatternName(e.target.value)}
              className="w-full px-4 py-3 bg-gray-50 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent"
              placeholder="e.g., Standard Mathematics Mid-Term Pattern"
              required
            />
          </div>

          <div>
            <label htmlFor="subject" className="block text-sm font-medium text-gray-700 mb-2">
              Subject *
            </label>
            <select
              id="subject"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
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
            <label htmlFor="totalMarks" className="block text-sm font-medium text-gray-700 mb-2">
              Total Marks *
            </label>
            <input
              id="totalMarks"
              type="number"
              value={totalMarks}
              onChange={(e) => setTotalMarks(e.target.value)}
              className="w-full px-4 py-3 bg-gray-50 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent"
              placeholder="100"
              required
            />
            <p className="mt-2 text-sm text-gray-500">
              Calculated from sections: {calculateTotalMarks()} marks
            </p>
          </div>

          <div>
            <label htmlFor="duration" className="block text-sm font-medium text-gray-700 mb-2">
              Exam Duration *
            </label>
            <input
              id="duration"
              type="text"
              value={duration}
              onChange={(e) => setDuration(e.target.value)}
              className="w-full px-4 py-3 bg-gray-50 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent"
              placeholder="e.g., 2 Hours or 120 Minutes"
              required
            />
          </div>

          <div className="md:col-span-2">
            <label htmlFor="instructions" className="block text-sm font-medium text-gray-700 mb-2">
              Instructions
            </label>
            <textarea
              id="instructions"
              value={instructions}
              onChange={(e) => setInstructions(e.target.value)}
              rows={4}
              className="w-full px-4 py-3 bg-gray-50 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent"
              placeholder="Enter exam instructions (e.g., Answer all questions, Use of calculator permitted, etc.)"
            ></textarea>
          </div>
        </div>
      </div>

      {/* Sections Builder */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-xl font-semibold text-gray-900">Sections Builder</h2>
            <p className="text-sm text-gray-600 mt-1">Add and configure exam sections</p>
          </div>
          <button
            onClick={addSection}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            <Plus className="w-4 h-4" />
            Add Section
          </button>
        </div>

        <div className="space-y-4">
          {sections.map((section, index) => (
            <div key={section.id} className="bg-gray-50 rounded-lg p-6 border border-gray-200">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-gray-900">Section {index + 1}</h3>
                {sections.length > 1 && (
                  <button
                    onClick={() => removeSection(section.id)}
                    className="p-2 text-gray-600 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>

              <div className="grid md:grid-cols-5 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Section Name
                  </label>
                  <input
                    type="text"
                    value={section.name}
                    onChange={(e) => updateSection(section.id, 'name', e.target.value)}
                    className="w-full px-4 py-2 bg-white border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent"
                    placeholder="Section A"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Question Type
                  </label>
                  <select
                    value={section.questionType}
                    onChange={(e) => updateSection(section.id, 'questionType', e.target.value)}
                    className="w-full px-4 py-2 bg-white border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent"
                  >
                    <option value="MCQ">MCQ</option>
                    <option value="Short Answer">Short Answer</option>
                    <option value="Long Answer">Long Answer</option>
                    <option value="Numerical">Numerical</option>
                    <option value="Practical">Practical</option>
                    <option value="Essay">Essay</option>
                    <option value="Case Study">Case Study</option>
                    <option value="True/False">True/False</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Total Questions
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={section.numberOfQuestions}
                    onChange={(e) => updateSection(section.id, 'numberOfQuestions', parseInt(e.target.value) || 0)}
                    className="w-full px-4 py-2 bg-white border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent"
                  />
                </div>

                {section.questionType !== 'MCQ' && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      To Attempt
                    </label>
                    <input
                      type="number"
                      min="1"
                      max={section.numberOfQuestions}
                      value={section.questionsToAttempt || section.numberOfQuestions}
                      onChange={(e) => updateSection(section.id, 'questionsToAttempt', parseInt(e.target.value) || section.numberOfQuestions)}
                      className="w-full px-4 py-2 bg-white border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent"
                    />
                  </div>
                )}

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Marks per Question
                  </label>
                  <input
                    type="number"
                    min="0.5"
                    step="0.5"
                    value={section.marksPerQuestion}
                    onChange={(e) => updateSection(section.id, 'marksPerQuestion', parseFloat(e.target.value) || 0)}
                    className="w-full px-4 py-2 bg-white border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent"
                  />
                </div>
              </div>

              <div className="mt-4 pt-4 border-t border-gray-300">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-600">
                    {section.questionType !== 'MCQ' && section.questionsToAttempt && section.questionsToAttempt < section.numberOfQuestions
                      ? `Attempt ${section.questionsToAttempt} out of ${section.numberOfQuestions} questions`
                      : `${section.numberOfQuestions} questions`}
                  </span>
                  <span className="font-semibold text-gray-900">
                    Section Total: {(section.questionsToAttempt || section.numberOfQuestions) * section.marksPerQuestion} marks
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>

        {sections.length === 0 && (
          <div className="text-center py-12 bg-gray-50 rounded-lg border-2 border-dashed border-gray-300">
            <p className="text-gray-600 mb-4">No sections added yet</p>
            <button
              onClick={addSection}
              className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              <Plus className="w-4 h-4" />
              Add First Section
            </button>
          </div>
        )}
      </div>

      {/* Summary */}
      <div className="bg-gradient-to-r from-blue-600 to-blue-700 rounded-xl p-6 text-white">
        <h3 className="font-semibold mb-4">Pattern Summary</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div>
            <p className="text-blue-100 text-sm mb-1">Total Sections</p>
            <p className="text-2xl font-bold">{sections.length}</p>
          </div>
          <div>
            <p className="text-blue-100 text-sm mb-1">Total Questions</p>
            <p className="text-2xl font-bold">
              {sections.reduce((total, section) => total + section.numberOfQuestions, 0)}
            </p>
          </div>
          <div>
            <p className="text-blue-100 text-sm mb-1">Calculated Marks</p>
            <p className="text-2xl font-bold">{calculateTotalMarks()}</p>
          </div>
          <div>
            <p className="text-blue-100 text-sm mb-1">Duration</p>
            <p className="text-2xl font-bold">{duration || '--'}</p>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex gap-4 pb-8">
        <button
          onClick={handlePreview}
          className="flex items-center justify-center gap-2 px-6 py-3 border-2 border-gray-300 text-gray-700 rounded-lg hover:border-gray-400 transition-colors"
        >
          <Eye className="w-5 h-5" />
          Preview Pattern
        </button>
        <button
          onClick={handleSave}
          disabled={saving}
          className="flex-1 flex items-center justify-center gap-2 bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {saving ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              Saving...
            </>
          ) : (
            <>
              <Save className="w-5 h-5" />
              Save Pattern
            </>
          )}
        </button>
      </div>

      {/* Preview Modal */}
      <PatternPreviewModal
        isOpen={showPreview}
        onClose={() => setShowPreview(false)}
        patternName={patternName}
        subject={subject}
        totalMarks={parseInt(totalMarks)}
        duration={duration}
        sections={sections}
        instructions={instructions}
      />

      {/* AI Pattern Assistant */}
      <AIPatternAssistant onPatternCreated={handleAIPatternCreated} />
    </div>
  );
}
