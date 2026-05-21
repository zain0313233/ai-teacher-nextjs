'use client';

import { JetBrains_Mono } from 'next/font/google';

const jbMono = JetBrains_Mono({ subsets: ['latin'], weight: ['400', '500', '700'], variable: '--font-jb' });

// ── Types ─────────────────────────────────────────────────────────────────────
export type MathSolutionLevel = 'matric' | 'fsc';
export type MathSolutionGroup = 'pre-medical' | 'pre-engineering' | 'ics' | 'icom';

export interface SolutionStep {
  calculation: string;
  explanation: string;
}

export interface GivenValue {
  label: string;
  value: string;
}

export interface MathSolutionCardProps {
  subject: string;
  level: MathSolutionLevel;
  grade: number;
  group?: MathSolutionGroup;
  given: GivenValue[];
  asked: string;
  formula: string;
  derivationHint?: string;
  steps: SolutionStep[];
  finalAnswer: string;
  unit: string;
  commonMistake?: string;
  relatedConcept?: string;
  onTrySimilar?: () => void;
}

// ── Helpers ───────────────────────────────────────────────────────────────────
const GROUP: Record<MathSolutionGroup, string> = {
  'pre-medical': 'Pre-Medical', 'pre-engineering': 'Pre-Engineering',
  ics: 'ICS', icom: 'I.Com',
};

interface SectionProps {
  icon: string;
  title: string;
  titleColor: string;
  bg: string;
  border: string;
  delay: number;
  children: React.ReactNode;
}

function Section({ icon, title, titleColor, bg, border, delay, children }: SectionProps) {
  return (
    <div
      className={`rounded-xl ${bg} border-l-2 ${border} px-4 py-3`}
      style={{ animation: `slideUpFade 0.32s ease ${delay}s both` }}
    >
      <div className="flex items-center gap-2 mb-2">
        <span className="text-[13px] leading-none">{icon}</span>
        <span
          className={`${titleColor} text-[9.5px] font-bold tracking-[0.2em] uppercase`}
          style={{ fontFamily: 'var(--font-jb, monospace)' }}
        >
          {title}
        </span>
      </div>
      {children}
    </div>
  );
}

// ── Main Export ───────────────────────────────────────────────────────────────
export function MathSolutionCard({
  subject, level, grade, group,
  given, asked, formula, derivationHint,
  steps, finalAnswer, unit,
  commonMistake, relatedConcept,
  onTrySimilar,
}: MathSolutionCardProps) {
  const isMatric = level === 'matric';
  const levelBadge = isMatric
    ? `Matric · Grade ${grade}`
    : `FSc${group ? ` ${GROUP[group]}` : ''} · Grade ${grade}`;

  return (
    <div className={`w-full rounded-xl bg-[#12151E] border border-white/[0.09] overflow-hidden ustaad-slide-up ${jbMono.variable}`}>

      {/* ── Title bar ── */}
      <div className="px-4 py-2.5 border-b border-white/[0.06] flex items-center gap-2 flex-wrap">
        <span className="text-white text-[12px] font-bold">Step-by-Step Solution</span>
        <span
          className="px-2 py-0.5 bg-white/[0.06] border border-white/[0.09] text-gray-500 text-[9.5px] rounded-full"
          style={{ fontFamily: 'var(--font-jb, monospace)' }}
        >
          {subject}
        </span>
        <span className="px-2 py-0.5 bg-[#00C9A7]/12 border border-[#00C9A7]/25 text-[#00C9A7] text-[9.5px] font-semibold rounded-full ml-auto">
          {levelBadge}
        </span>
      </div>

      {/* ── Sections ── */}
      <div className="px-3 pt-3 pb-2 space-y-2">

        {/* ✅ Given */}
        <Section icon="✅" title="Given" titleColor="text-green-400" bg="bg-[#0D2818]" border="border-green-700" delay={0.06}>
          <div className="space-y-1.5">
            {given.map((g, i) => (
              <div key={i} className="flex items-baseline gap-3">
                <span
                  className="text-gray-600 text-[11px] shrink-0 min-w-[90px]"
                  style={{ fontFamily: 'var(--font-jb, monospace)' }}
                >
                  {g.label}
                </span>
                <span
                  className="text-green-300 text-[12.5px] font-medium"
                  style={{ fontFamily: 'var(--font-jb, monospace)' }}
                >
                  = {g.value}
                </span>
              </div>
            ))}
          </div>
        </Section>

        {/* ❓ Asked */}
        <Section icon="❓" title="Asked" titleColor="text-blue-400" bg="bg-[#0D1A2E]" border="border-blue-700" delay={0.17}>
          <p
            className="text-blue-200 text-[12.5px] leading-snug"
            style={{ fontFamily: 'var(--font-news, Georgia, serif)' }}
          >
            {asked}
          </p>
        </Section>

        {/* 📐 Formula */}
        <Section icon="📐" title="Formula" titleColor="text-amber-400" bg="bg-[#2E1F0D]" border="border-amber-700" delay={0.28}>
          <div className="bg-black/25 rounded-lg px-4 py-2.5 text-center">
            <p
              className="text-amber-200 text-[16px] font-bold tracking-wide"
              style={{ fontFamily: 'var(--font-jb, monospace)' }}
            >
              {formula}
            </p>
          </div>
          {!isMatric && derivationHint && (
            <p
              className="text-amber-700 text-[11px] mt-2 italic leading-snug"
              style={{ fontFamily: 'var(--font-news, Georgia, serif)' }}
            >
              💡 Derivation: {derivationHint}
            </p>
          )}
        </Section>

        {/* 🔢 Solution */}
        <Section icon="🔢" title="Solution" titleColor="text-violet-400" bg="bg-[#1A0D2E]" border="border-violet-700" delay={0.38}>
          <div className="space-y-2.5">
            {steps.map((step, i) => (
              <div key={i} className="flex items-start gap-2.5">
                <span
                  className="shrink-0 w-5 h-5 rounded-full bg-violet-500/15 border border-violet-500/30 flex items-center justify-center text-violet-400 text-[9px] font-bold mt-0.5"
                  style={{ fontFamily: 'var(--font-jb, monospace)' }}
                >
                  {i + 1}
                </span>
                <div className="flex-1 min-w-0">
                  {isMatric ? (
                    <>
                      <p
                        className="text-violet-200 text-[12.5px]"
                        style={{ fontFamily: 'var(--font-jb, monospace)' }}
                      >
                        {step.calculation}
                      </p>
                      <p
                        className="text-gray-600 text-[11.5px] mt-0.5 leading-snug"
                        style={{ fontFamily: 'var(--font-news, Georgia, serif)' }}
                      >
                        {step.explanation}
                      </p>
                    </>
                  ) : (
                    <div className="flex items-start gap-3">
                      <p
                        className="text-violet-200 text-[12.5px] flex-1"
                        style={{ fontFamily: 'var(--font-jb, monospace)' }}
                      >
                        {step.calculation}
                      </p>
                      <p
                        className="text-gray-700 text-[10px] shrink-0 max-w-[110px] text-right leading-snug"
                        style={{ fontFamily: 'var(--font-jb, monospace)' }}
                      >
                        {step.explanation}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </Section>
      </div>

      {/* ── Final Answer ── */}
      <div
        className="mx-3 mb-3 rounded-xl px-5 py-4 text-center"
        style={{
          animation: 'slideUpFade 0.32s ease 0.48s both',
          background: 'linear-gradient(135deg, rgba(0,201,167,0.14), rgba(0,201,167,0.07))',
          border: '1px solid rgba(0,201,167,0.22)',
          boxShadow: '0 0 28px rgba(0,201,167,0.1), inset 0 1px 0 rgba(0,201,167,0.08)',
        }}
      >
        <p
          className="text-[#00C9A7]/50 text-[8.5px] font-bold tracking-[0.22em] uppercase mb-1.5"
          style={{ fontFamily: 'var(--font-jb, monospace)' }}
        >
          Final Answer
        </p>
        <p
          className="text-white font-bold leading-none"
          style={{ fontFamily: 'var(--font-jb, monospace)', fontSize: '22px' }}
        >
          {finalAnswer}{' '}
          <span className="text-[#00C9A7]">{unit}</span>
        </p>
      </div>

      {/* ── Level-specific extras ── */}
      <div className="px-3 pb-3 space-y-2">
        {isMatric && commonMistake && (
          <div
            className="rounded-lg bg-red-500/[0.06] border border-red-500/[0.14] px-3 py-2.5"
            style={{ animation: 'slideUpFade 0.32s ease 0.58s both' }}
          >
            <p
              className="text-red-400 text-[9.5px] font-bold uppercase tracking-[0.18em] mb-1"
              style={{ fontFamily: 'var(--font-jb, monospace)' }}
            >
              ⚠️ Common Mistake
            </p>
            <p
              className="text-red-300/60 text-[11.5px] leading-snug"
              style={{ fontFamily: 'var(--font-news, Georgia, serif)' }}
            >
              {commonMistake}
            </p>
          </div>
        )}

        {!isMatric && relatedConcept && (
          <div
            className="rounded-lg bg-indigo-500/[0.06] border border-indigo-500/[0.14] px-3 py-2.5"
            style={{ animation: 'slideUpFade 0.32s ease 0.58s both' }}
          >
            <p
              className="text-indigo-400 text-[9.5px] font-bold uppercase tracking-[0.18em] mb-1"
              style={{ fontFamily: 'var(--font-jb, monospace)' }}
            >
              🔗 Related Concept
            </p>
            <p
              className="text-indigo-300/60 text-[11.5px] leading-snug"
              style={{ fontFamily: 'var(--font-news, Georgia, serif)' }}
            >
              {relatedConcept}
            </p>
          </div>
        )}

        {/* Footer CTA */}
        <div
          className="rounded-lg border border-white/[0.06] bg-white/[0.02] px-3 py-2.5 flex items-center justify-between gap-3"
          style={{ animation: 'slideUpFade 0.32s ease 0.68s both' }}
        >
          <p
            className="text-gray-600 text-[11.5px] leading-snug"
            style={{ fontFamily: 'var(--font-news, Georgia, serif)' }}
          >
            {isMatric
              ? 'Great job working through this! 💪 Want to try a similar one?'
              : 'This type of problem appears frequently in Punjab Board numericals. Want a similar practice question?'}
          </p>
          <button
            onClick={onTrySimilar}
            className="shrink-0 px-3 py-1.5 bg-[#00C9A7] hover:bg-[#00b596] active:scale-[0.97] text-[#0A0E15] text-[10px] font-bold rounded-lg transition-all whitespace-nowrap"
          >
            Try Similar
          </button>
        </div>
      </div>
    </div>
  );
}
