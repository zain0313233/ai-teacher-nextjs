'use client';

import { useState } from 'react';
import { Atom, FlaskConical, Leaf, Sigma, Terminal, Moon, BookOpen, FileText, Sparkles, ChevronDown, ChevronUp } from 'lucide-react';

export type PaperSubject = string;
export type PaperLevel   = 'matric' | 'fsc';
export type PaperGroup   = 'pre-medical' | 'pre-engineering' | 'ics' | 'icom';
export type PaperQType   = 'long' | 'short' | 'mcq';

export interface PaperQuestion {
  id: string;
  number: number;
  text: string;
  marks: number;
  chapter?: string;
  parts?: { label: string; text: string }[];
}

export interface PastPaperCardProps {
  subject: PaperSubject;
  year: number;
  board: string;
  level: PaperLevel;
  grade: number;
  group?: PaperGroup;
  questionType: PaperQType;
  questions: PaperQuestion[];
  isEmpty?: boolean;
  onSolve?: (q: PaperQuestion) => void;
  onGeneratePractice?: () => void;
}

const GROUP: Record<PaperGroup, string> = {
  'pre-medical': 'Pre-Medical', 'pre-engineering': 'Pre-Engineering', ics: 'ICS', icom: 'I.Com',
};
const QTYPE: Record<PaperQType, string> = {
  long: 'Long Questions', short: 'Short Questions', mcq: 'MCQs',
};

function subjectCfg(s: string) {
  const l = s.toLowerCase();
  if (l.includes('physics'))   return { icon: <Atom className="w-4 h-4" />,         col: 'text-cyan-400',    bg: 'bg-cyan-400/15'    };
  if (l.includes('chemistry')) return { icon: <FlaskConical className="w-4 h-4" />, col: 'text-emerald-400', bg: 'bg-emerald-400/15' };
  if (l.includes('biology'))   return { icon: <Leaf className="w-4 h-4" />,          col: 'text-green-400',   bg: 'bg-green-400/15'   };
  if (l.includes('math'))      return { icon: <Sigma className="w-4 h-4" />,         col: 'text-violet-400',  bg: 'bg-violet-400/15'  };
  if (l.includes('computer'))  return { icon: <Terminal className="w-4 h-4" />,      col: 'text-indigo-400',  bg: 'bg-indigo-400/15'  };
  if (l.includes('islamiat'))  return { icon: <Moon className="w-4 h-4" />,          col: 'text-teal-400',    bg: 'bg-teal-400/15'    };
  if (l.includes('urdu'))      return {
    icon: <span className="text-[13px] font-bold" style={{ fontFamily: 'serif' }}>ا</span>,
    col: 'text-amber-400', bg: 'bg-amber-400/15',
  };
  return { icon: <BookOpen className="w-4 h-4" />, col: 'text-gray-400', bg: 'bg-gray-400/15' };
}

function EmptyState({ onGeneratePractice }: { onGeneratePractice?: () => void }) {
  return (
    <div className="flex flex-col items-center py-8 px-5 text-center">
      <div className="w-14 h-14 rounded-2xl bg-white/[0.04] border border-white/[0.08] flex items-center justify-center mb-4">
        <FileText className="w-6 h-6 text-gray-600" />
      </div>
      <p className="text-gray-300 text-sm font-semibold mb-1">This paper hasn't been uploaded yet.</p>
      <p className="text-gray-600 text-xs leading-relaxed mb-5 max-w-[220px]">
        Ask your teacher to upload it, or I can generate similar practice questions for you!
      </p>
      <button
        onClick={onGeneratePractice}
        className="flex items-center gap-1.5 px-4 py-2 bg-[#00C9A7] hover:bg-[#00b596] text-[#0A0E15] text-xs font-bold rounded-lg transition-colors"
      >
        <Sparkles className="w-3.5 h-3.5" /> Generate Practice Questions
      </button>
    </div>
  );
}

function QuestionRow({ q, onSolve }: { q: PaperQuestion; onSolve?: (q: PaperQuestion) => void }) {
  const [open, setOpen] = useState(false);
  const hasParts = (q.parts?.length ?? 0) > 0;
  return (
    <div className="group/row border-l-2 border-transparent hover:border-[#00C9A7]/60 hover:bg-[#00C9A7]/[0.025] transition-all duration-150 pl-3 pr-3 py-2.5 rounded-r-lg">
      <div className="flex items-start gap-2.5">
        <span className="flex-shrink-0 w-5 h-5 rounded-full bg-white/[0.07] flex items-center justify-center text-gray-500 text-[10px] font-bold mt-0.5"
          style={{ fontFamily: 'var(--font-mono, monospace)' }}>
          {q.number}
        </span>
        <div className="flex-1 min-w-0">
          <p className="text-gray-300 text-[12.5px] leading-snug"
            style={{ fontFamily: 'var(--font-news, Georgia, serif)' }}>
            {q.text}
          </p>
          {hasParts && open && (
            <div className="mt-2 pl-2 border-l border-white/[0.07] space-y-1.5">
              {q.parts!.map(p => (
                <div key={p.label} className="flex gap-2">
                  <span className="text-[#00C9A7] text-[11px] font-bold flex-shrink-0">({p.label})</span>
                  <p className="text-gray-500 text-[11.5px] leading-snug"
                    style={{ fontFamily: 'var(--font-news, Georgia, serif)' }}>{p.text}</p>
                </div>
              ))}
            </div>
          )}
          <div className="flex items-center gap-2 mt-1.5 flex-wrap">
            <span className="px-1.5 py-0.5 bg-amber-500/10 border border-amber-500/20 text-amber-400 text-[10px] font-bold rounded"
              style={{ fontFamily: 'var(--font-mono, monospace)' }}>
              {q.marks} marks
            </span>
            {q.chapter && (
              <span className="px-1.5 py-0.5 bg-white/[0.04] border border-white/[0.07] text-gray-700 text-[10px] rounded"
                style={{ fontFamily: 'var(--font-mono, monospace)' }}>
                {q.chapter}
              </span>
            )}
            {hasParts && (
              <button onClick={() => setOpen(!open)}
                className="flex items-center gap-0.5 text-[10px] text-gray-700 hover:text-[#00C9A7] transition-colors ml-auto">
                {open ? <><ChevronUp className="w-3 h-3" />Hide</> : <><ChevronDown className="w-3 h-3" />{q.parts!.length} parts</>}
              </button>
            )}
          </div>
        </div>
        {onSolve && (
          <button onClick={() => onSolve(q)}
            className="flex-shrink-0 opacity-0 group-hover/row:opacity-100 px-2 py-1 text-[10px] font-bold text-[#00C9A7] border border-[#00C9A7]/30 hover:bg-[#00C9A7]/10 rounded-lg transition-all mt-0.5">
            Solve →
          </button>
        )}
      </div>
    </div>
  );
}

export function PastPaperCard({
  subject, year, board, level, grade, group,
  questionType, questions, isEmpty = false,
  onSolve, onGeneratePractice,
}: PastPaperCardProps) {
  const { icon, col, bg } = subjectCfg(subject);
  const totalMarks = questions.reduce((s, q) => s + q.marks, 0);
  const levelBadge = level === 'matric'
    ? `Matric · Grade ${grade}`
    : `FSc${group ? ` ${GROUP[group]}` : ''} · Grade ${grade}`;

  return (
    <div className="w-full rounded-xl bg-[#1A1F2E] border border-white/[0.09] overflow-hidden ustaad-slide-up">
      {/* Header */}
      <div className="px-4 pt-3.5 pb-3 border-b border-white/[0.06]">
        <div className="flex items-start gap-3">
          <div className={`w-9 h-9 rounded-xl ${bg} ${col} flex items-center justify-center flex-shrink-0`}>
            {icon}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-white text-[13px] font-bold leading-snug truncate">
              {year} {board} — {subject}
            </p>
            <div className="flex items-center gap-1.5 mt-1.5 flex-wrap">
              <span className="px-2 py-0.5 bg-[#00C9A7]/12 border border-[#00C9A7]/25 text-[#00C9A7] text-[10px] font-semibold rounded-full">
                {levelBadge}
              </span>
              <span className="px-2 py-0.5 bg-amber-500/12 border border-amber-500/25 text-amber-400 text-[10px] font-semibold rounded-full">
                {QTYPE[questionType]}
              </span>
              {!isEmpty && questions.length > 0 && (
                <span className="px-2 py-0.5 bg-white/[0.04] border border-white/[0.07] text-gray-700 text-[10px] rounded-full ml-auto"
                  style={{ fontFamily: 'var(--font-mono, monospace)' }}>
                  {totalMarks} total marks
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      {isEmpty ? (
        <EmptyState onGeneratePractice={onGeneratePractice} />
      ) : (
        <>
          <div className="px-2 py-1.5 space-y-0.5 max-h-64 overflow-y-auto"
            style={{ scrollbarWidth: 'thin', scrollbarColor: 'rgba(255,255,255,0.07) transparent' }}>
            {questions.map(q => <QuestionRow key={q.id} q={q} onSolve={onSolve} />)}
          </div>
          {/* Footer */}
          <div className="px-4 py-3 border-t border-white/[0.06] flex items-center gap-2 flex-wrap">
            <button
              onClick={() => onSolve?.(questions[0])}
              className="flex items-center gap-1.5 px-3.5 py-1.5 bg-[#00C9A7] hover:bg-[#00b596] active:scale-[0.97] text-[#0A0E15] text-xs font-bold rounded-lg transition-all">
              <Sparkles className="w-3.5 h-3.5" /> Solve a Question
            </button>
            <button
              onClick={onGeneratePractice}
              className="flex items-center gap-1.5 px-3.5 py-1.5 border border-white/[0.12] hover:border-[#00C9A7]/40 text-gray-500 hover:text-[#00C9A7] text-xs font-semibold rounded-lg transition-all">
              Generate Similar Practice
            </button>
          </div>
        </>
      )}
    </div>
  );
}
