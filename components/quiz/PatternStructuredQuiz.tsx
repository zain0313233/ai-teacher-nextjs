'use client';

import {
  PaperPatternLayout,
  PatternQuizQuestion,
  cleanQuestionTextForDisplay,
  formatPatternDuration,
  sectionQuestionsLabel,
} from '@/lib/pattern-quiz';

interface PatternStructuredQuizProps {
  paperPattern: PaperPatternLayout;
  answers?: Record<string, string>;
  onAnswerChange?: (questionId: string, value: string) => void;
  disabled?: boolean;
  reviewMode?: boolean;
  blockClipboard?: boolean;
}

function QuestionInput({
  question,
  value,
  onChange,
  disabled,
  reviewMode,
  blockClipboard = false,
}: {
  question: PatternQuizQuestion;
  value: string;
  onChange?: (value: string) => void;
  disabled?: boolean;
  reviewMode?: boolean;
  blockClipboard?: boolean;
}) {
  if (question.questionType === 'mcq') {
    return (
      <div className="grid sm:grid-cols-2 gap-2 mt-2">
        {Object.entries(question.options || {}).map(([key, val]) => {
          const selected = value === key;
          const showCorrect =
            reviewMode && question.correctOption && key === question.correctOption;
          const showWrong = reviewMode && selected && question.isCorrect === false;
          const className = `text-left px-3 py-2 rounded-lg text-sm border ${
            showCorrect
              ? 'border-emerald-500 bg-emerald-50 text-emerald-900'
              : showWrong
                ? 'border-red-400 bg-red-50 text-red-900'
                : selected
                  ? 'border-teal-500 bg-teal-50 text-gray-900'
                  : 'border-gray-200 text-gray-800 bg-white'
          }`;

          if (reviewMode || disabled) {
            return (
              <div key={key} className={className}>
                <span className="font-medium mr-2">{key}.</span>
                {val}
              </div>
            );
          }

          return (
            <button
              key={key}
              type="button"
              onClick={() => onChange?.(key)}
              className={`${className} hover:border-teal-400 transition-colors`}
            >
              <span className="font-medium mr-2">{key}.</span>
              {val}
            </button>
          );
        })}
      </div>
    );
  }

  if (reviewMode) {
    return (
      <div className="mt-2 rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 text-sm text-gray-800 whitespace-pre-wrap min-h-[2.5rem]">
        {value || '—'}
      </div>
    );
  }

  const rows = question.questionType === 'long' ? 3 : 2;
  const blockPaste = (e: React.ClipboardEvent) => {
    if (blockClipboard) e.preventDefault();
  };
  return (
    <textarea
      rows={rows}
      value={value}
      onChange={(e) => onChange?.(e.target.value)}
      onCopy={blockPaste}
      onCut={blockPaste}
      onPaste={blockPaste}
      disabled={disabled}
      className="mt-2 w-full bg-white border border-gray-300 text-gray-900 rounded-lg px-3 py-2 text-sm resize-y"
      placeholder="Write your answer..."
    />
  );
}

export default function PatternStructuredQuiz({
  paperPattern,
  answers = {},
  onAnswerChange,
  disabled = false,
  reviewMode = false,
  blockClipboard = false,
}: PatternStructuredQuizProps) {
  return (
    <div className="space-y-6">
      {/* Paper header */}
      <div className="bg-white border border-gray-300 rounded-xl overflow-hidden shadow-sm">
        <div className="text-center px-4 py-5 border-b border-gray-300 bg-gray-50">
          <h2 className="text-lg sm:text-xl font-bold text-gray-900">{paperPattern.name}</h2>
          <p className="text-sm text-gray-600 mt-1">Subject: {paperPattern.subject}</p>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 px-4 py-3 text-xs sm:text-sm text-gray-800">
          <div className="flex justify-between border-b border-gray-200 pb-2">
            <span className="font-semibold">Total Marks</span>
            <span>{paperPattern.totalMarks ?? '—'}</span>
          </div>
          <div className="flex justify-between border-b border-gray-200 pb-2">
            <span className="font-semibold">Duration</span>
            <span>{formatPatternDuration(paperPattern.duration)}</span>
          </div>
          <div className="flex justify-between border-b border-gray-200 pb-2">
            <span className="font-semibold">Sections</span>
            <span>{paperPattern.totalSections}</span>
          </div>
          <div className="flex justify-between border-b border-gray-200 pb-2">
            <span className="font-semibold">Questions</span>
            <span>{paperPattern.totalQuestions}</span>
          </div>
        </div>

        {/* Section summary table */}
        <div className="overflow-x-auto px-4 pb-4">
          <table className="w-full text-xs border-collapse border border-gray-300">
            <thead>
              <tr className="bg-gray-100">
                <th className="border border-gray-300 p-2 text-left">Section</th>
                <th className="border border-gray-300 p-2 text-left">Type</th>
                <th className="border border-gray-300 p-2 text-center">Qs</th>
                <th className="border border-gray-300 p-2 text-center">Marks/Q</th>
                <th className="border border-gray-300 p-2 text-center">Total</th>
              </tr>
            </thead>
            <tbody>
              {paperPattern.sections.map((section) => (
                <tr key={section.name} className="bg-white">
                  <td className="border border-gray-300 p-2 text-gray-900">
                    {section.name}
                    {section.notes && (
                      <div className="text-[10px] text-gray-500 mt-0.5 italic line-clamp-2">
                        {section.notes}
                      </div>
                    )}
                  </td>
                  <td className="border border-gray-300 p-2 text-gray-900">{section.questionType}</td>
                  <td className="border border-gray-300 p-2 text-center text-gray-900">
                    {sectionQuestionsLabel(section)}
                  </td>
                  <td className="border border-gray-300 p-2 text-center text-gray-900">
                    {section.marksPerQuestion}
                  </td>
                  <td className="border border-gray-300 p-2 text-center font-semibold text-gray-900">
                    {section.sectionMarks}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Section blocks */}
      {paperPattern.sections.map((section, sectionIdx) => (
        <div
          key={`${section.name}-${sectionIdx}`}
          className="bg-white border border-gray-300 rounded-xl overflow-hidden shadow-sm"
        >
          <div className="px-4 py-3 border-b border-gray-300 bg-gray-50">
            <h3 className="text-sm sm:text-base font-bold text-gray-900">
              {section.name}: {section.questionType} ({section.sectionMarks} marks)
              {section.attemptLabel ? ` — ${section.attemptLabel}` : ''}
            </h3>
            {section.notes && (
              <p className="text-xs text-gray-600 italic mt-1">Note: {section.notes}</p>
            )}
            <p className="text-[11px] text-gray-500 mt-1">
              {section.questionType === 'MCQ' || section.questionType.toLowerCase().includes('mcq')
                ? 'Answer all MCQs below.'
                : section.questionType.toLowerCase().includes('long')
                  ? 'Write detailed answers (5–10 lines) where required.'
                  : 'Write concise answers (1–3 lines) where required.'}
            </p>
          </div>

          <div className="divide-y divide-gray-200">
            {section.questions.map((q, qIdx) => (
              <div key={q.id} className="px-4 py-4">
                <div className="flex flex-wrap items-start gap-2 mb-1">
                  <span className="text-teal-700 font-bold text-sm shrink-0">Q{qIdx + 1}.</span>
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      <span className="text-[10px] uppercase tracking-wide font-semibold text-gray-500 bg-gray-100 px-1.5 py-0.5 rounded">
                        {section.questionType}
                      </span>
                      <span className="text-[10px] text-gray-500">
                        ({section.marksPerQuestion} mark{section.marksPerQuestion === 1 ? '' : 's'})
                      </span>
                    </div>
                    <p className="text-sm text-gray-900 leading-relaxed">
                      {cleanQuestionTextForDisplay(q.questionText)}
                    </p>
                    {q.topicTag && (
                      <p className="text-[11px] text-gray-500 mt-1">{q.topicTag}</p>
                    )}
                  </div>
                </div>

                <QuestionInput
                  question={q}
                  value={
                    reviewMode
                      ? (q.selectedOption ?? answers[q.id] ?? '')
                      : (answers[q.id] ?? '')
                  }
                  onChange={(val) => onAnswerChange?.(q.id, val)}
                  disabled={disabled}
                  reviewMode={reviewMode}
                  blockClipboard={blockClipboard}
                />

                {reviewMode && q.explanation && (
                  <p className="text-xs text-teal-700 mt-2">{q.explanation}</p>
                )}
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
