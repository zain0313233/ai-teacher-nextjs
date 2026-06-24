'use client';

import { useState, useMemo, useEffect } from 'react';
import {
  GraduationCap, Atom, Check, Stethoscope, Settings2,
  Terminal, BarChart2, ChevronRight,
} from 'lucide-react';
import { Playfair_Display } from 'next/font/google';

const playfair = Playfair_Display({
  subsets: ['latin'],
  weight: ['400', '700'],
  variable: '--font-playfair',
});

// ── Types ─────────────────────────────────────────────────────────────────────
export interface OnboardingResult {
  level: 'matric' | 'fsc';
  grade: number;
  group: string;
  board: string;
  starterPrompt?: string;
}

export interface ChatOnboardingProps {
  studentName: string;
  onComplete: (data: OnboardingResult) => void;
  skipToFinish?: boolean;
}

type GroupOption = { value: string; label: string; icon?: React.ReactNode };

// ── Constants ─────────────────────────────────────────────────────────────────
const BOARDS = ['Punjab Board', 'Federal Board', 'Sindh Board', 'KPK Board'];

const MATRIC_GROUPS: GroupOption[] = [
  { value: 'science', label: 'Science Group' },
  { value: 'arts',    label: 'Arts Group'    },
];

const FSC_GROUPS: GroupOption[] = [
  { value: 'pre-medical',     label: 'Pre-Medical',    icon: <Stethoscope className="w-3.5 h-3.5" /> },
  { value: 'pre-engineering', label: 'Pre-Engineering', icon: <Settings2 className="w-3.5 h-3.5" />  },
  { value: 'ics',             label: 'ICS',             icon: <Terminal className="w-3.5 h-3.5" />    },
  { value: 'icom',            label: 'I.Com',           icon: <BarChart2 className="w-3.5 h-3.5" />   },
];

const COMING_SOON = ['O-Level', 'A-Level', 'Entry Tests', 'Graduation', 'Masters/PhD'];

function getSuggestions(
  level: string, group: string, board: string, grade: number,
): { icon: string; title: string; desc: string; prompt: string }[] {
  if (level === 'matric') return [
    { icon: '📄', title: 'Show Past Papers',  desc: `Browse ${board} past papers by year`,          prompt: `Show me ${board} past papers for Grade ${grade}` },
    { icon: '🔢', title: 'Solve a Problem',   desc: 'Step-by-step solutions for any question',     prompt: 'Help me solve a step-by-step Math or Science problem' },
    { icon: '💡', title: 'Explain a Concept', desc: 'Simple explanations from your textbook',      prompt: 'Explain a concept from my textbook in simple terms' },
    { icon: '📊', title: 'Exam Tips',          desc: 'What topics to focus on for your board exams', prompt: `What are the most important topics for ${board} Grade ${grade} exams?` },
  ];
  if (group === 'pre-engineering') return [
    { icon: '📐', title: 'Solve a Numerical',   desc: 'Physics & Math step-by-step',              prompt: 'Help me solve a Physics or Math numerical step-by-step' },
    { icon: '📄', title: 'Show Past Papers',    desc: `Browse ${board} FSc papers by year`,       prompt: `Show me ${board} FSc Pre-Engineering past papers` },
    { icon: '📊', title: 'Exam Patterns',       desc: 'Most repeated topics in Pre-Engineering',  prompt: 'What are the most repeated topics in FSc Pre-Engineering papers?' },
    { icon: '💡', title: 'Concept Explanation', desc: 'From your FSc textbooks',                  prompt: 'Explain a concept from my FSc Pre-Engineering textbook' },
  ];
  if (group === 'pre-medical') return [
    { icon: '🔬', title: 'Biology Help',        desc: 'Diagrams, explanations, past questions',   prompt: 'Help me with Biology diagrams and explanations' },
    { icon: '📄', title: 'Show Past Papers',    desc: `Browse ${board} FSc papers by year`,       prompt: `Show me ${board} FSc Pre-Medical past papers` },
    { icon: '📊', title: 'Exam Patterns',       desc: 'Most repeated topics in Pre-Medical',      prompt: 'What are the most repeated topics in FSc Pre-Medical papers?' },
    { icon: '💡', title: 'Chemistry Concepts',  desc: 'Simple organic & inorganic explanations',  prompt: 'Explain organic and inorganic chemistry concepts simply' },
  ];
  if (group === 'ics') return [
    { icon: '💻', title: 'Computer Help',    desc: 'Programming, theory, past questions',  prompt: 'Help me with Computer Science topics for FSc ICS' },
    { icon: '📄', title: 'Show Past Papers', desc: `Browse ${board} FSc ICS papers`,       prompt: `Show me ${board} FSc ICS past papers` },
    { icon: '📊', title: 'Exam Patterns',    desc: 'Most repeated topics in ICS papers',   prompt: 'What are the most repeated topics in FSc ICS papers?' },
    { icon: '💡', title: 'Math Concepts',    desc: 'Step-by-step from your FSc textbook',  prompt: 'Explain a Math concept from my FSc ICS textbook step-by-step' },
  ];
  return [
    { icon: '📊', title: 'Accounting Help',  desc: 'Ledgers, balance sheets, practice', prompt: 'Help me with Accounting problems' },
    { icon: '📄', title: 'Show Past Papers', desc: `Browse ${board} FSc I.Com papers`,   prompt: `Show me ${board} FSc I.Com past papers` },
    { icon: '📈', title: 'Economics Topics', desc: 'Concepts and exam prep',             prompt: 'Explain Economics concepts for my FSc I.Com exams' },
    { icon: '💡', title: 'Business Math',    desc: 'Step-by-step calculations',          prompt: 'Help me with Business Math calculations step-by-step' },
  ];
}

// ── Confetti ──────────────────────────────────────────────────────────────────
function Confetti() {
  const COLORS = ['#00C9A7', '#ffffff', '#7DD3FC', '#FDE68A', '#C084FC'];
  const pieces = useMemo(() =>
    Array.from({ length: 50 }, (_, i) => ({
      id: i,
      left:     `${3 + Math.random() * 94}%`,
      delay:    `${Math.random() * 2200}ms`,
      duration: `${1500 + Math.random() * 1600}ms`,
      color:    COLORS[Math.floor(Math.random() * COLORS.length)],
      size:     4 + Math.floor(Math.random() * 6),
      circle:   Math.random() > 0.5,
      rot:      Math.floor(Math.random() * 360),
    }))
  , []); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <>
      <style>{`@keyframes cf{0%{transform:translateY(-12px) rotate(0deg);opacity:1}100%{transform:translateY(90vh) rotate(720deg);opacity:0}}`}</style>
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-[60]">
        {pieces.map(p => (
          <div key={p.id} className="absolute top-0"
            style={{
              left: p.left, width: p.size, height: p.size,
              backgroundColor: p.color,
              borderRadius: p.circle ? '50%' : '2px',
              transform: `rotate(${p.rot}deg)`,
              animation: `cf ${p.duration} ease-in forwards`,
              animationDelay: p.delay,
            }}
          />
        ))}
      </div>
    </>
  );
}

// ── Small reusable pieces ─────────────────────────────────────────────────────
function AnimIn({ delay = 0, children }: { delay?: number; children: React.ReactNode }) {
  return (
    <div className="opacity-0" style={{ animation: `onboard-in 0.45s ease-out ${delay}ms forwards` }}>
      {children}
    </div>
  );
}

function PillBtn({ label, icon, active, onClick }: {
  label: string; icon?: React.ReactNode; active: boolean; onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-medium border transition-all ${
        active
          ? 'bg-[#00C9A7]/15 border-[#00C9A7] text-[#00C9A7]'
          : 'bg-white/[0.04] border-white/[0.1] text-gray-400 hover:border-white/30 hover:text-gray-200'
      }`}
    >
      {icon && <span className="opacity-80">{icon}</span>}
      {label}
      {active && <Check className="w-3 h-3 ml-0.5" />}
    </button>
  );
}

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <p className="text-[10px] font-bold text-gray-600 uppercase tracking-[0.18em] mb-2.5"
      style={{ fontFamily: 'var(--font-mono, monospace)' }}>
      {children}
    </p>
  );
}

function LevelCard({ icon, title, grade, sub, boards, selected, onClick }: {
  icon: React.ReactNode; title: string; grade: string; sub: string;
  boards: string; selected: boolean; onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={`relative w-full text-left p-6 rounded-2xl border-2 transition-all duration-200 ${
        selected
          ? 'bg-[#00C9A7]/[0.07] border-[#00C9A7] shadow-[0_0_32px_rgba(0,201,167,0.18)]'
          : 'bg-[#131820] border-white/[0.08] hover:border-[#00C9A7]/40 hover:-translate-y-1 hover:shadow-[0_10px_36px_rgba(0,0,0,0.5)]'
      }`}
    >
      {selected && (
        <span className="absolute top-3 right-3 w-6 h-6 rounded-full bg-[#00C9A7] flex items-center justify-center">
          <Check className="w-3.5 h-3.5 text-[#0A0E15]" />
        </span>
      )}
      <div className={`mb-4 transition-colors ${selected ? 'text-[#00C9A7]' : 'text-gray-500'}`}>{icon}</div>
      <p className="text-white text-xl font-bold mb-1">{title}</p>
      <p className={`text-sm font-semibold mb-1 ${selected ? 'text-[#00C9A7]' : 'text-gray-400'}`}>{grade}</p>
      <p className="text-gray-600 text-xs mb-3 leading-relaxed">{sub}</p>
      <p className="text-gray-700 text-[10px]" style={{ fontFamily: 'var(--font-mono, monospace)' }}>{boards}</p>
    </button>
  );
}

// ── Main Component ─────────────────────────────────────────────────────────────
export function ChatOnboarding({ studentName, onComplete, skipToFinish }: ChatOnboardingProps) {
  // If skipping, read saved info from localStorage (set during signup)
  const savedInfo = typeof window !== 'undefined' && skipToFinish
    ? (() => { try { return JSON.parse(localStorage.getItem('ustaad_student_info') || '{}'); } catch { return {}; } })()
    : {};

  const [step,    setStep]    = useState<1 | 2 | 3>(skipToFinish ? 3 : 1);
  const [level,   setLevel]   = useState<'matric' | 'fsc' | null>(skipToFinish ? (savedInfo.level || 'matric') : null);
  const [grade,   setGrade]   = useState<number | null>(skipToFinish ? (savedInfo.grade || 9) : null);
  const [board,   setBoard]   = useState<string | null>(skipToFinish ? (savedInfo.board || 'Punjab Board') : null);
  const [group,   setGroup]   = useState<string | null>(skipToFinish ? (savedInfo.group || 'science') : null);
  const [animOut, setAnimOut] = useState(false);
  const [allDone, setAllDone] = useState(skipToFinish ? true : false);

  useEffect(() => {
    if (step === 3) {
      const t = setTimeout(() => setAllDone(true), 700);
      return () => clearTimeout(t);
    }
  }, [step]);

  const goTo = (next: 1 | 2 | 3) => {
    setAnimOut(true);
    setTimeout(() => { setStep(next); setAnimOut(false); }, 280);
  };

  const handleSelectLevel = (l: 'matric' | 'fsc') => {
    setLevel(l); setGrade(null); setBoard(null); setGroup(null);
    goTo(2);
  };

  const canAdvance = Boolean(grade && board && group);
  const firstName  = studentName.trim().split(' ')[0] || studentName;
  const groupOpts  = level === 'matric' ? MATRIC_GROUPS : FSC_GROUPS;

  const suggestions = level && grade && board && group
    ? getSuggestions(level, group, board, grade)
    : [];

  const complete = (starterPrompt?: string) => {
    if (!level || !grade || !board || !group) return;
    onComplete({ level, grade, group, board, starterPrompt });
  };

  return (
    <div className={`${playfair.variable} fixed inset-0 z-50 bg-[#0F1117] flex flex-col items-center justify-center px-4 overflow-y-auto`}>

      {/* Global keyframes */}
      <style>{`
        @keyframes onboard-in   { from { opacity:0; transform:translateY(14px); } to { opacity:1; transform:translateY(0); } }
        @keyframes mesh-float-a { 0%,100% { transform:translate(0,0) scale(1); } 50% { transform:translate(50px,-35px) scale(1.08); } }
        @keyframes mesh-float-b { 0%,100% { transform:translate(0,0) scale(1); } 50% { transform:translate(-40px,45px) scale(1.06); } }
        @keyframes logo-breathe { 0%,100% { filter:drop-shadow(0 0 12px rgba(0,201,167,0.4)); } 50% { filter:drop-shadow(0 0 28px rgba(0,201,167,0.75)); } }
        @keyframes shimmer-btn  { 0% { background-position:200% center; } 100% { background-position:-200% center; } }
      `}</style>

      {/* Animated gradient mesh background */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-[20%] -left-[10%] w-[65%] h-[65%] rounded-full"
          style={{ background: 'radial-gradient(ellipse, rgba(0,201,167,0.055) 0%, transparent 70%)', animation: 'mesh-float-a 16s ease-in-out infinite' }} />
        <div className="absolute -bottom-[20%] -right-[10%] w-[60%] h-[60%] rounded-full"
          style={{ background: 'radial-gradient(ellipse, rgba(99,102,241,0.055) 0%, transparent 70%)', animation: 'mesh-float-b 20s ease-in-out infinite' }} />
      </div>

      {/* Step indicator */}
      <div className="flex items-center gap-3 mb-10 z-10">
        {([1, 2, 3] as const).map(n => (
          <div key={n} className={`rounded-full transition-all duration-500 ${
            allDone
              ? 'w-5 h-5 bg-green-400 flex items-center justify-center animate-pulse'
              : n <= step
                ? 'w-2.5 h-2.5 bg-[#00C9A7] scale-110'
                : 'w-2 h-2 bg-white/20'
          }`}>
            {allDone && <Check className="w-2.5 h-2.5 text-[#0A0E15]" />}
          </div>
        ))}
      </div>

      {/* Step wrapper */}
      <div className={`w-full max-w-xl z-10 transition-all duration-280 ${animOut ? 'opacity-0 translate-y-3' : 'opacity-100 translate-y-0'}`}>

        {/* ── STEP 1 ── */}
        {step === 1 && (
          <div className="space-y-7 text-center">
            <AnimIn delay={0}>
              <div className="flex justify-center">
                <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-[#00C9A7]/15 to-[#00C9A7]/5 border border-[#00C9A7]/30 flex items-center justify-center"
                  style={{ animation: 'logo-breathe 3s ease-in-out infinite' }}>
                  <GraduationCap className="w-10 h-10 text-[#00C9A7]" />
                </div>
              </div>
            </AnimIn>

            <AnimIn delay={90}>
              <h1 className="text-3xl sm:text-4xl font-bold text-white leading-tight"
                style={{ fontFamily: 'var(--font-playfair, Georgia, serif)' }}>
                Assalamu Alaikum, {firstName}! 👋
              </h1>
            </AnimIn>
            <AnimIn delay={170}>
              <p className="text-gray-400 text-[15px] max-w-sm mx-auto leading-relaxed">
                Let&apos;s set up Ustaad for you. First — what level are you studying at?
              </p>
            </AnimIn>

            <AnimIn delay={250}>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <LevelCard icon={<GraduationCap className="w-8 h-8" />}
                  title="Matric" grade="Grade 9 & 10"
                  sub="Board exams — Science & Arts"
                  boards="Punjab · Federal · Sindh · KPK"
                  selected={level === 'matric'} onClick={() => handleSelectLevel('matric')} />
                <LevelCard icon={<Atom className="w-8 h-8" />}
                  title="FSc" grade="Grade 11 & 12"
                  sub="Pre-Medical, Pre-Engineering, ICS, I.Com"
                  boards="Punjab · Federal · Sindh · KPK"
                  selected={level === 'fsc'} onClick={() => handleSelectLevel('fsc')} />
              </div>
            </AnimIn>

            <AnimIn delay={330}>
              <div className="flex items-center justify-center flex-wrap gap-2">
                <span className="text-gray-700 text-xs">More coming soon:</span>
                {COMING_SOON.map(tag => (
                  <div key={tag} className="group/cs relative">
                    <span className="px-2.5 py-0.5 bg-white/[0.03] border border-white/[0.05] rounded-full text-gray-700 text-[10px] cursor-default block">
                      {tag}
                    </span>
                    <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2.5 py-1.5 bg-[#1A2030] border border-white/[0.1] text-gray-400 text-[10px] rounded-lg whitespace-nowrap opacity-0 group-hover/cs:opacity-100 transition-opacity duration-150 pointer-events-none z-50 shadow-xl">
                      Coming soon — we&apos;re working on it! 🚀
                      <div className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-[#1A2030]" />
                    </div>
                  </div>
                ))}
              </div>
            </AnimIn>
          </div>
        )}

        {/* ── STEP 2 ── */}
        {step === 2 && level && (
          <div className="space-y-7">
            <AnimIn delay={0}>
              <div className="text-center space-y-2">
                <h1 className="text-2xl sm:text-3xl font-bold text-white"
                  style={{ fontFamily: 'var(--font-playfair, Georgia, serif)' }}>
                  {level === 'matric' ? 'Almost there! A few quick details.' : 'Great! Tell me a bit more.'}
                </h1>
                <p className="text-gray-500 text-sm">Ustaad will personalise your content and study experience.</p>
              </div>
            </AnimIn>

            <AnimIn delay={90}>
              <div>
                <SectionLabel>Grade</SectionLabel>
                <div className="flex flex-wrap gap-2">
                  {(level === 'matric' ? [9, 10] : [11, 12]).map(g => (
                    <PillBtn key={g} label={`Grade ${g}`} active={grade === g} onClick={() => setGrade(g)} />
                  ))}
                </div>
              </div>
            </AnimIn>

            <AnimIn delay={170}>
              <div>
                <SectionLabel>Board</SectionLabel>
                <div className="flex flex-wrap gap-2">
                  {BOARDS.map(b => (
                    <PillBtn key={b} label={b} active={board === b} onClick={() => setBoard(b)} />
                  ))}
                </div>
              </div>
            </AnimIn>

            <AnimIn delay={250}>
              <div>
                <SectionLabel>Group</SectionLabel>
                <div className="flex flex-wrap gap-2">
                  {groupOpts.map(go => (
                    <PillBtn key={go.value} label={go.label} icon={go.icon}
                      active={group === go.value} onClick={() => setGroup(go.value)} />
                  ))}
                </div>
              </div>
            </AnimIn>

            <AnimIn delay={330}>
              <button
                onClick={() => canAdvance && goTo(3)}
                disabled={!canAdvance}
                className={`w-full py-3.5 rounded-xl text-[13px] font-bold flex items-center justify-center gap-2 transition-all ${
                  canAdvance
                    ? 'text-[#0A0E15] hover:scale-[1.01] active:scale-[0.99] hover:shadow-[0_0_28px_rgba(0,201,167,0.35)]'
                    : 'bg-white/[0.05] text-gray-700 cursor-not-allowed'
                }`}
                style={canAdvance ? {
                  background: 'linear-gradient(90deg, #00C9A7, #00a882, #00C9A7)',
                  backgroundSize: '200% auto',
                  animation: 'shimmer-btn 3s linear infinite',
                } : {}}
              >
                Start Chatting with Ustaad <ChevronRight className="w-4 h-4" />
              </button>
              <button onClick={() => goTo(1)}
                className="w-full mt-2 py-2 text-gray-700 text-xs hover:text-gray-400 transition-colors">
                ← Back
              </button>
            </AnimIn>
          </div>
        )}

        {/* ── STEP 3 ── */}
        {step === 3 && level && grade && board && group && (
          <div className="space-y-6 text-center">
            {allDone && <Confetti />}

            <AnimIn delay={0}>
              <h1 className="text-3xl sm:text-4xl font-bold text-white leading-tight"
                style={{ fontFamily: 'var(--font-playfair, Georgia, serif)' }}>
                You&apos;re all set, {firstName}! Let&apos;s ace your exams. 🎯
              </h1>
            </AnimIn>
            <AnimIn delay={90}>
              <p className="text-gray-400 text-sm leading-relaxed">
                {level === 'matric'
                  ? `I can help you with your ${board} Grade ${grade} syllabus, past papers, and practice questions.`
                  : `I can help you with ${
                      group === 'pre-medical' ? 'Pre-Medical' :
                      group === 'pre-engineering' ? 'Pre-Engineering' :
                      group.toUpperCase()
                    } subjects, numericals, past papers, and pattern analysis.`}
              </p>
            </AnimIn>

            <div className="grid grid-cols-2 gap-3 text-left">
              {suggestions.map((s, i) => (
                <AnimIn key={s.title} delay={170 + i * 80}>
                  <button
                    onClick={() => complete(s.prompt)}
                    className="w-full bg-[#131820] hover:bg-[#1A2030] border border-white/[0.08] hover:border-[#00C9A7]/30 rounded-xl p-4 text-left transition-all hover:-translate-y-0.5 hover:shadow-lg group/sg"
                  >
                    <span className="text-2xl block mb-2">{s.icon}</span>
                    <p className="text-white text-sm font-semibold mb-1 group-hover/sg:text-[#00C9A7] transition-colors">{s.title}</p>
                    <p className="text-gray-600 text-[11px] leading-snug">{s.desc}</p>
                  </button>
                </AnimIn>
              ))}
            </div>

            <AnimIn delay={530}>
              <button
                onClick={() => complete()}
                className="w-full py-2.5 rounded-xl border border-white/[0.1] hover:border-[#00C9A7]/40 text-gray-400 hover:text-[#00C9A7] text-sm transition-all"
              >
                Open Full Chat →
              </button>
            </AnimIn>
          </div>
        )}
      </div>
    </div>
  );
}
