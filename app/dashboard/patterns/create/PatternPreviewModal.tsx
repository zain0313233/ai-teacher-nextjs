'use client';

import { X, Download } from 'lucide-react';
import { useRef } from 'react';

interface Section {
  name: string;
  questionType: string;
  numberOfQuestions: number;
  questionsToAttempt?: number;
  marksPerQuestion: number;
  notes?: string;
}

interface PatternPreviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  patternName: string;
  subject: string;
  totalMarks: number;
  duration: string;
  sections: Section[];
  instructions?: string;
}

export default function PatternPreviewModal({
  isOpen,
  onClose,
  patternName,
  subject,
  totalMarks,
  duration,
  sections,
  instructions,
}: PatternPreviewModalProps) {
  const contentRef = useRef<HTMLDivElement>(null);

  if (!isOpen) return null;

  const handleDownloadPDF = async () => {
    // Use browser print to PDF
    window.print();
  };

  const handleDownloadWord = () => {
    if (!contentRef.current) return;

    // Generate HTML content for Word
    const htmlContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <title>${patternName}</title>
        <style>
          body { font-family: 'Times New Roman', serif; margin: 2cm; }
          .header { text-align: center; margin-bottom: 30px; border-bottom: 2px solid #000; padding-bottom: 20px; }
          .title { font-size: 24px; font-weight: bold; margin-bottom: 10px; }
          .info { margin: 20px 0; }
          .info-row { display: flex; justify-content: space-between; margin: 5px 0; }
          .section { margin: 30px 0; page-break-inside: avoid; }
          .section-title { font-size: 18px; font-weight: bold; margin-bottom: 15px; border-bottom: 1px solid #000; padding-bottom: 5px; }
          .question-line { margin: 10px 0 10px 20px; }
          table { width: 100%; border-collapse: collapse; margin: 20px 0; }
          th, td { border: 1px solid #000; padding: 8px; text-align: left; }
          th { background-color: #f0f0f0; font-weight: bold; }
        </style>
      </head>
      <body>
        <div class="header">
          <div class="title">${patternName}</div>
          <div style="font-size: 16px; margin-top: 10px;">Subject: ${subject}</div>
        </div>
        
        <div class="info">
          <div class="info-row">
            <span><strong>Total Marks:</strong> ${totalMarks}</span>
            <span><strong>Duration:</strong> ${duration}</span>
          </div>
          <div class="info-row">
            <span><strong>Total Sections:</strong> ${sections.length}</span>
            <span><strong>Total Questions:</strong> ${sections.reduce((sum, s) => sum + s.numberOfQuestions, 0)}</span>
          </div>
        </div>

        ${instructions ? `<div style="margin: 20px 0; padding: 15px; background: #f9f9f9; border-left: 4px solid #333;">
          <strong>Instructions:</strong><br>${instructions}
        </div>` : ''}

        <table>
          <thead>
            <tr>
              <th>Section</th>
              <th>Question Type</th>
              <th>Questions</th>
              <th>Marks per Question</th>
              <th>Total Marks</th>
            </tr>
          </thead>
          <tbody>
            ${sections.map(section => {
              const toAttempt = section.questionsToAttempt || section.numberOfQuestions;
              const questionsText = section.questionType !== 'MCQ' && section.questionsToAttempt && section.questionsToAttempt < section.numberOfQuestions
                ? `${section.questionsToAttempt}/${section.numberOfQuestions}`
                : `${section.numberOfQuestions}`;
              const notesHtml = section.notes ? `<br><small style="color:#666;font-style:italic">${section.notes}</small>` : '';
              return `
              <tr>
                <td>${section.name}${notesHtml}</td>
                <td>${section.questionType}</td>
                <td>${questionsText}</td>
                <td>${section.marksPerQuestion}</td>
                <td>${toAttempt * section.marksPerQuestion}</td>
              </tr>
            `;}).join('')}
          </tbody>
        </table>

        ${sections.map((section, idx) => {
          const toAttempt = section.questionsToAttempt || section.numberOfQuestions;
          const attemptText = section.questionType !== 'MCQ' && section.questionsToAttempt && section.questionsToAttempt < section.numberOfQuestions
            ? ` - Attempt any ${section.questionsToAttempt} questions`
            : '';
          const noteHtml = section.notes ? `<div style="font-style:italic;color:#666;margin-bottom:10px;margin-left:20px">Note: ${section.notes}</div>` : '';
          return `
          <div class="section">
            <div class="section-title">${section.name}: ${section.questionType} (${toAttempt * section.marksPerQuestion} marks)${attemptText}</div>
            ${noteHtml}
            ${Array.from({ length: section.numberOfQuestions }, (_, i) => `
              <div class="question-line">
                <strong>Q${i + 1}.</strong> [${section.questionType}] (${section.marksPerQuestion} marks)
              </div>
            `).join('')}
          </div>
        `;}).join('')}
      </body>
      </html>
    `;

    // Create blob and download
    const blob = new Blob([htmlContent], { type: 'application/msword' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${patternName.replace(/[^a-z0-9]/gi, '_')}.doc`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <>
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-black/50 z-40 print:hidden"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="pattern-preview-modal fixed inset-0 z-50 overflow-y-auto print:relative print:inset-auto">
        <div className="flex min-h-full items-center justify-center p-4 print:p-0">
          <div className="pattern-preview-shell bg-white rounded-xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col print:max-w-none print:max-h-none print:shadow-none">
            {/* Modal Header */}
            <div className="pattern-preview-chrome flex items-center justify-between p-6 border-b print:hidden">
              <h2 className="text-xl font-semibold">Pattern Preview</h2>
              <div className="flex items-center gap-2">
                <button
                  onClick={handleDownloadWord}
                  className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  <Download className="w-4 h-4" />
                  Download Word
                </button>
                <button
                  onClick={handleDownloadPDF}
                  className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                >
                  <Download className="w-4 h-4" />
                  Download PDF
                </button>
                <button
                  onClick={onClose}
                  className="pattern-preview-close p-2 rounded-lg transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Document Content — light paper (readable in dark-portal) */}
            <div className="pattern-preview-scroll flex-1 overflow-y-auto p-6 sm:p-8 print:p-0">
              <div 
                ref={contentRef}
                className="pattern-preview-paper bg-white max-w-[210mm] mx-auto shadow-lg print:shadow-none text-gray-900"
                style={{ 
                  minHeight: '297mm',
                  padding: '25mm 20mm',
                  fontFamily: "'Times New Roman', serif"
                }}
              >
                {/* Header */}
                <div className="text-center mb-8 pb-6 border-b-2 border-gray-800">
                  <h1 className="text-3xl font-bold text-gray-900 mb-3">{patternName}</h1>
                  <p className="text-lg text-gray-700">Subject: {subject}</p>
                </div>

                {/* Info Section */}
                <div className="mb-6 grid grid-cols-2 gap-4 text-sm text-gray-800">
                  <div className="flex justify-between border-b border-gray-300 pb-2">
                    <span className="font-semibold text-gray-900">Total Marks:</span>
                    <span>{totalMarks}</span>
                  </div>
                  <div className="flex justify-between border-b border-gray-300 pb-2">
                    <span className="font-semibold text-gray-900">Duration:</span>
                    <span>{duration}</span>
                  </div>
                  <div className="flex justify-between border-b border-gray-300 pb-2">
                    <span className="font-semibold text-gray-900">Total Sections:</span>
                    <span>{sections.length}</span>
                  </div>
                  <div className="flex justify-between border-b border-gray-300 pb-2">
                    <span className="font-semibold text-gray-900">Total Questions:</span>
                    <span>{sections.reduce((sum, s) => sum + s.numberOfQuestions, 0)}</span>
                  </div>
                </div>

                {/* Instructions */}
                {instructions && (
                  <div className="mb-6 p-4 bg-gray-50 border-l-4 border-gray-800 text-gray-800">
                    <p className="font-semibold text-gray-900 mb-2">Instructions:</p>
                    <p className="text-sm whitespace-pre-wrap">{instructions}</p>
                  </div>
                )}

                {/* Sections Table */}
                <table className="w-full mb-8 border-collapse border border-gray-800 text-gray-900">
                  <thead>
                    <tr className="bg-gray-100">
                      <th className="border border-gray-800 p-2 text-left text-gray-900">Section</th>
                      <th className="border border-gray-800 p-2 text-left text-gray-900">Question Type</th>
                      <th className="border border-gray-800 p-2 text-center text-gray-900">Questions</th>
                      <th className="border border-gray-800 p-2 text-center text-gray-900">Marks/Q</th>
                      <th className="border border-gray-800 p-2 text-center text-gray-900">Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    {sections.map((section) => {
                      const toAttempt = section.questionsToAttempt || section.numberOfQuestions;
                      const questionsText = section.questionType !== 'MCQ' && section.questionsToAttempt && section.questionsToAttempt < section.numberOfQuestions
                        ? `${section.questionsToAttempt}/${section.numberOfQuestions}`
                        : `${section.numberOfQuestions}`;
                      
                      return (
                        <tr key={section.name} className="bg-white">
                          <td className="border border-gray-800 p-2 text-gray-900">
                            {section.name}
                            {section.notes && (
                              <div className="text-xs text-gray-500 mt-1 italic">{section.notes}</div>
                            )}
                          </td>
                          <td className="border border-gray-800 p-2 text-gray-900">{section.questionType}</td>
                          <td className="border border-gray-800 p-2 text-center text-gray-900">{questionsText}</td>
                          <td className="border border-gray-800 p-2 text-center text-gray-900">{section.marksPerQuestion}</td>
                          <td className="border border-gray-800 p-2 text-center font-semibold text-gray-900">
                            {toAttempt * section.marksPerQuestion}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>

                {/* Sections with Question Placeholders */}
                {sections.map((section, sectionIdx) => {
                  const toAttempt = section.questionsToAttempt || section.numberOfQuestions;
                  const attemptText = section.questionType !== 'MCQ' && section.questionsToAttempt && section.questionsToAttempt < section.numberOfQuestions
                    ? ` - Attempt any ${section.questionsToAttempt} questions`
                    : '';
                  
                  return (
                    <div key={sectionIdx} className="mb-8 page-break-inside-avoid text-gray-900">
                      <h2 className="text-xl font-bold text-gray-900 mb-4 pb-2 border-b border-gray-800">
                        {section.name}: {section.questionType} ({toAttempt * section.marksPerQuestion} marks){attemptText}
                      </h2>
                      {section.notes && (
                        <p className="text-sm text-gray-600 italic mb-3 ml-1">
                          Note: {section.notes}
                        </p>
                      )}
                      
                      <div className="space-y-4">
                        {Array.from({ length: section.numberOfQuestions }, (_, qIdx) => (
                          <div key={qIdx} className="ml-4">
                            <p className="font-semibold text-gray-800">
                              Q{qIdx + 1}. [{section.questionType}] ({section.marksPerQuestion} marks)
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Print Styles */}
      <style jsx global>{`
        @media print {
          body { margin: 0; }
          .print\\:hidden { display: none !important; }
          .page-break-inside-avoid { page-break-inside: avoid; }
          @page { margin: 2cm; }
        }
      `}</style>
    </>
  );
}
