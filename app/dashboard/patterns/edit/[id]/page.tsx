'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Plus, Trash2, Eye, Save, ArrowLeft } from 'lucide-react';
import { useState } from 'react';

interface Section {
  id: string;
  name: string;
  questionType: string;
  numberOfQuestions: number;
  marksPerQuestion: number;
}

export default function EditPattern({ params }: { params: { id: string } }) {
  const router = useRouter();
  const { id } = params;
  
  // Mock data - in production, fetch based on id
  const [patternName, setPatternName] = useState('Standard Mathematics Exam');
  const [totalMarks, setTotalMarks] = useState('100');
  const [duration, setDuration] = useState('2 Hours');
  const [instructions, setInstructions] = useState('Answer all questions. Show all working.');
  const [sections, setSections] = useState<Section[]>([
    {
      id: '1',
      name: 'Section A',
      questionType: 'MCQ',
      numberOfQuestions: 10,
      marksPerQuestion: 1
    },
    {
      id: '2',
      name: 'Section B',
      questionType: 'Short Answer',
      numberOfQuestions: 5,
      marksPerQuestion: 3
    }
  ]);

  const addSection = () => {
    const newSection: Section = {
      id: Date.now().toString(),
      name: `Section ${String.fromCharCode(65 + sections.length)}`,
      questionType: 'MCQ',
      numberOfQuestions: 5,
      marksPerQuestion: 2
    };
    setSections([...sections, newSection]);
  };

  const removeSection = (sectionId: string) => {
    setSections(sections.filter(section => section.id !== sectionId));
  };

  const updateSection = (sectionId: string, field: keyof Section, value: string | number) => {
    setSections(sections.map(section => 
      section.id === sectionId ? { ...section, [field]: value } : section
    ));
  };

  const calculateTotalMarks = () => {
    return sections.reduce((total, section) => 
      total + (section.numberOfQuestions * section.marksPerQuestion), 0
    );
  };

  const handleSave = () => {
    console.log('Updating pattern:', id, { patternName, totalMarks, duration, instructions, sections });
    router.push('/dashboard/patterns');
  };

  const handlePreview = () => {
    alert('Preview functionality would show a modal or navigate to preview page');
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
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Edit Paper Pattern</h1>
        <p className="text-gray-600">Update your exam paper template</p>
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
              placeholder="Enter exam instructions"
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

              <div className="grid md:grid-cols-4 gap-4">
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
                    No. of Questions
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={section.numberOfQuestions}
                    onChange={(e) => updateSection(section.id, 'numberOfQuestions', parseInt(e.target.value) || 0)}
                    className="w-full px-4 py-2 bg-white border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent"
                  />
                </div>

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
                  <span className="text-gray-600">Section Total:</span>
                  <span className="font-semibold text-gray-900">
                    {section.numberOfQuestions} questions × {section.marksPerQuestion} marks = {section.numberOfQuestions * section.marksPerQuestion} marks
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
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
          className="flex-1 flex items-center justify-center gap-2 bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors"
        >
          <Save className="w-5 h-5" />
          Update Pattern
        </button>
      </div>
    </div>
  );
}
