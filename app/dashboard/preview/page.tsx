import { Download, FileText, RotateCcw, Check } from 'lucide-react';

export default function ExamPreview() {
  const examData = {
    title: 'Mathematics Mid-Term Examination',
    subject: 'Mathematics',
    class: 'Grade 10',
    duration: '2 Hours',
    totalMarks: 100,
    date: 'March 15, 2026',
    mcqs: [
      {
        id: 1,
        question: 'What is the value of π (pi) to two decimal places?',
        options: ['3.12', '3.14', '3.16', '3.18'],
        marks: 1
      },
      {
        id: 2,
        question: 'Which of the following is a prime number?',
        options: ['15', '17', '18', '21'],
        marks: 1
      },
      {
        id: 3,
        question: 'What is the square root of 144?',
        options: ['10', '11', '12', '13'],
        marks: 1
      }
    ],
    shortQuestions: [
      {
        id: 1,
        question: 'Define a quadratic equation and give one example.',
        marks: 3
      },
      {
        id: 2,
        question: 'Find the derivative of f(x) = 3x² + 2x - 5.',
        marks: 3
      },
      {
        id: 3,
        question: 'Explain the Pythagorean theorem with a diagram.',
        marks: 4
      }
    ],
    longQuestions: [
      {
        id: 1,
        question: 'Solve the following system of linear equations using the elimination method:\n2x + 3y = 12\n4x - y = 5',
        marks: 10
      },
      {
        id: 2,
        question: 'A rectangular garden has a length that is 5 meters more than twice its width. If the perimeter of the garden is 64 meters, find the dimensions of the garden. Show all your work.',
        marks: 10
      }
    ]
  };

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Exam Preview</h1>
          <p className="text-gray-600">Review and download your generated exam</p>
        </div>
        <div className="flex gap-3">
          <button className="flex items-center gap-2 px-4 py-2 border-2 border-gray-300 text-gray-700 rounded-lg hover:border-gray-400 transition-colors">
            <RotateCcw className="w-4 h-4" />
            Regenerate
          </button>
          <button className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors">
            <Download className="w-4 h-4" />
            Download PDF
          </button>
          <button className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
            <FileText className="w-4 h-4" />
            Download Word
          </button>
        </div>
      </div>

      {/* Exam Paper */}
      <div className="bg-white rounded-xl shadow-lg border border-gray-200">
        {/* Header Section */}
        <div className="border-b-4 border-blue-600 p-8 text-center bg-gradient-to-b from-blue-50 to-white">
          <h2 className="text-3xl font-bold text-gray-900 mb-2">{examData.title}</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6 max-w-3xl mx-auto">
            <div>
              <p className="text-sm text-gray-600">Subject</p>
              <p className="font-semibold text-gray-900">{examData.subject}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Class</p>
              <p className="font-semibold text-gray-900">{examData.class}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Duration</p>
              <p className="font-semibold text-gray-900">{examData.duration}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Total Marks</p>
              <p className="font-semibold text-gray-900">{examData.totalMarks}</p>
            </div>
          </div>
        </div>

        {/* Instructions */}
        <div className="p-8 border-b border-gray-200 bg-gray-50">
          <h3 className="font-semibold text-gray-900 mb-3">Instructions:</h3>
          <ul className="space-y-2 text-gray-700">
            <li className="flex items-start gap-2">
              <Check className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
              <span>Answer all questions in the spaces provided.</span>
            </li>
            <li className="flex items-start gap-2">
              <Check className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
              <span>Show all working where applicable.</span>
            </li>
            <li className="flex items-start gap-2">
              <Check className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
              <span>Use of non-programmable calculator is permitted.</span>
            </li>
          </ul>
        </div>

        {/* Section A: MCQs */}
        <div className="p-8 border-b border-gray-200">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-2xl font-bold text-gray-900">Section A: Multiple Choice Questions</h3>
            <span className="px-4 py-2 bg-blue-100 text-blue-700 rounded-lg font-semibold">
              {examData.mcqs.length} × 1 = {examData.mcqs.length} marks
            </span>
          </div>
          <div className="space-y-6">
            {examData.mcqs.map((mcq) => (
              <div key={mcq.id} className="bg-gray-50 rounded-lg p-6">
                <p className="font-medium text-gray-900 mb-4">
                  {mcq.id}. {mcq.question}
                </p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {mcq.options.map((option, index) => (
                    <div key={index} className="flex items-center gap-3 bg-white p-3 rounded-lg border border-gray-200">
                      <span className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center font-semibold text-gray-700">
                        {String.fromCharCode(65 + index)}
                      </span>
                      <span className="text-gray-700">{option}</span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Section B: Short Questions */}
        <div className="p-8 border-b border-gray-200">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-2xl font-bold text-gray-900">Section B: Short Questions</h3>
            <span className="px-4 py-2 bg-blue-100 text-blue-700 rounded-lg font-semibold">
              {examData.shortQuestions.reduce((sum, q) => sum + q.marks, 0)} marks
            </span>
          </div>
          <div className="space-y-6">
            {examData.shortQuestions.map((question) => (
              <div key={question.id} className="bg-gray-50 rounded-lg p-6">
                <div className="flex justify-between items-start gap-4">
                  <p className="font-medium text-gray-900 flex-1">
                    {question.id}. {question.question}
                  </p>
                  <span className="px-3 py-1 bg-blue-600 text-white rounded-full text-sm font-semibold whitespace-nowrap">
                    {question.marks} marks
                  </span>
                </div>
                <div className="mt-4 border-t border-gray-300 pt-4">
                  <div className="space-y-2">
                    <div className="h-8 border-b border-gray-300"></div>
                    <div className="h-8 border-b border-gray-300"></div>
                    <div className="h-8 border-b border-gray-300"></div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Section C: Long Questions */}
        <div className="p-8">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-2xl font-bold text-gray-900">Section C: Long Questions</h3>
            <span className="px-4 py-2 bg-blue-100 text-blue-700 rounded-lg font-semibold">
              {examData.longQuestions.reduce((sum, q) => sum + q.marks, 0)} marks
            </span>
          </div>
          <div className="space-y-6">
            {examData.longQuestions.map((question) => (
              <div key={question.id} className="bg-gray-50 rounded-lg p-6">
                <div className="flex justify-between items-start gap-4 mb-4">
                  <p className="font-medium text-gray-900 flex-1 whitespace-pre-line">
                    {question.id}. {question.question}
                  </p>
                  <span className="px-3 py-1 bg-blue-600 text-white rounded-full text-sm font-semibold whitespace-nowrap">
                    {question.marks} marks
                  </span>
                </div>
                <div className="border-t border-gray-300 pt-4">
                  <div className="space-y-2">
                    {[...Array(8)].map((_, i) => (
                      <div key={i} className="h-8 border-b border-gray-300"></div>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Action Buttons (Bottom) */}
      <div className="flex flex-col sm:flex-row gap-4 justify-center pb-8">
        <button className="flex items-center justify-center gap-2 px-6 py-3 border-2 border-gray-300 text-gray-700 rounded-lg hover:border-gray-400 transition-colors">
          <RotateCcw className="w-5 h-5" />
          Regenerate Exam
        </button>
        <button className="flex items-center justify-center gap-2 px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors">
          <Download className="w-5 h-5" />
          Download as PDF
        </button>
        <button className="flex items-center justify-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
          <FileText className="w-5 h-5" />
          Download as Word
        </button>
      </div>
    </div>
  );
}
