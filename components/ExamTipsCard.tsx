'use client';

// ── Types ─────────────────────────────────────────────────────────────────────
export type TipsTrend  = 'rising' | 'stable' | 'declining';
export type TipsLevel  = 'matric' | 'fsc';
export type TipsGroup  = 'pre-medical' | 'pre-engineering' | 'ics' | 'icom';

export interface TipsTopic {
  name: string;
  frequency: number;
  trend: TipsTrend;
  yearsCount: number;
}

export interface TipsPattern {
  mcq:         { count: number; marks: number };
  short:       { count: number; marks: number };
  long:        { count: number; marks: number };
  numericals?: { count: number; marks: number };
}

export interface ExamTipsCardProps {
  subject: string;
  level: TipsLevel;
  grade: number;
  board: string;
  group?: TipsGroup;
  topics: TipsTopic[];
  pattern: TipsPattern;
  studyTip: string;
  urduTip?: string;
  motivationalMessage: string;
}

// ── Constants ──────────────────────────────────────────────────────────────────
const GROUP_LABEL: Record<TipsGroup, string> = {
  'pre-medical':     'Pre-Medical',
  'pre-engineering': 'Pre-Engineering',
  ics:               'ICS',
  icom:              'I.Com',
};

const TREND_CFG: Record<TipsTrend, { label: string; cls: string }> = {
  rising:    { label: 'RISING 🔥',    cls: 'bg-orange-500/15 border border-orange-500/25 text-orange-400' },
  stable:    { label: 'STABLE',        cls: 'bg-gray-500/12   border border-gray-500/20   text-gray-500'   },
  declining: { label: 'DECLINING ↓',  cls: 'bg-red-500/12    border border-red-500/20    text-red-400'    },
};

// ── Helpers ───────────────────────────────────────────────────────────────────
function freqLabel(topic: TipsTopic, isMatric: boolean) {
  if (isMatric) return `${Math.round(topic.frequency / 10)}/10 papers`;
  return `${topic.frequency}% · ${topic.yearsCount} yrs`;
}

function trendLabel(topic: TipsTopic, isMatric: boolean) {
  if (isMatric) {
    if (topic.trend === 'rising')    return `appeared in last ${topic.yearsCount} papers`;
    if (topic.trend === 'declining') return 'less common recently';
    return 'appears consistently';
  }
  if (topic.trend === 'rising')
    return `RISING — appeared in last ${topic.yearsCount} consecutive years`;
  if (topic.trend === 'declining') return 'DECLINING — less frequent recently';
  return `STABLE — consistent for ${topic.yearsCount}+ years`;
}

// ── Sub-components ────────────────────────────────────────────────────────────
function StatBox({ label, count, marks }: { label: string; count: number; marks: number }) {
  return (
    <div
      className="flex-1 rounded-xl px-3 py-3 text-center min-w-0"
      style={{
        background: 'rgba(255,255,255,0.035)',
        backdropFilter: 'blur(8px)',
        border: '1px solid rgba(255,255,255,0.07)',
      }}
    >
      <p className="text-white text-[18px] font-bold leading-none mb-0.5">{count}</p>
      <p className="text-gray-600 text-[8.5px] font-bold uppercase tracking-[0.18em] mb-1">{label}</p>
      <p className="text-[#00C9A7] text-[10px] font-semibold">{marks} marks</p>
    </div>
  );
}

// ── Main Export ───────────────────────────────────────────────────────────────
export function ExamTipsCard({
  subject, level, grade, board, group,
  topics, pattern, studyTip, urduTip, motivationalMessage,
}: ExamTipsCardProps) {
  const isMatric = level === 'matric';
  const subtitle = isMatric
    ? `${subject} · Grade ${grade} · ${board}`
    : `${subject} · FSc${group ? ` ${GROUP_LABEL[group]}` : ''} · ${board}`;

  return (
    <div className="w-full rounded-xl bg-[#12151E] border border-white/[0.09] overflow-hidden ustaad-slide-up">

      {/* ── Header ── */}
      <div
        className="px-4 py-3 border-b border-white/[0.06] flex items-start gap-2.5"
        style={{ animation: 'slideUpFade 0.3s ease 0.04s both' }}
      >
        <span className="text-[18px] leading-none mt-0.5">🔥</span>
        <div className="flex-1 min-w-0">
          <p className="text-white text-[12.5px] font-bold leading-snug">Focus Topics</p>
          <p className="text-gray-600 text-[10.5px] truncate">{subtitle}</p>
        </div>
        {!isMatric && group && (
          <span className="shrink-0 px-2 py-0.5 bg-amber-500/15 border border-amber-500/25 text-amber-400 text-[9.5px] font-semibold rounded-full">
            {GROUP_LABEL[group]}
          </span>
        )}
      </div>

      <div className="px-3 pt-3 pb-1 space-y-2">

        {/* ── Top Topics ── */}
        <div className="space-y-2">
          {topics.slice(0, 3).map((topic, i) => (
            <div
              key={topic.name}
              className="px-3 py-2.5 rounded-xl bg-white/[0.03] border border-white/[0.06]"
              style={{ animation: `slideUpFade 0.3s ease ${0.1 + i * 0.1}s both` }}
            >
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <p className="text-white text-[12.5px] font-semibold truncate flex-1">{topic.name}</p>
                <span className={`shrink-0 px-1.5 py-0.5 text-[8.5px] font-bold rounded-full ${TREND_CFG[topic.trend].cls}`}>
                  {TREND_CFG[topic.trend].label}
                </span>
              </div>

              {/* Frequency bar */}
              <div className="flex items-center gap-2">
                <div className="flex-1 h-1.5 rounded-full bg-white/[0.06] overflow-hidden">
                  <div
                    className="h-full rounded-full"
                    style={{
                      width: `${topic.frequency}%`,
                      background: 'linear-gradient(90deg, #00C9A7, rgba(0,201,167,0.45))',
                      transition: 'width 0.6s ease',
                    }}
                  />
                </div>
                <span
                  className="text-[#00C9A7] text-[10px] font-semibold shrink-0"
                  style={{ fontFamily: 'var(--font-mono, monospace)' }}
                >
                  {freqLabel(topic, isMatric)}
                </span>
              </div>

              {/* FSc trend context line */}
              {!isMatric && (
                <p
                  className="text-gray-700 text-[10px] mt-1 leading-snug"
                  style={{ fontFamily: 'var(--font-news, Georgia, serif)' }}
                >
                  {trendLabel(topic, isMatric)}
                </p>
              )}
            </div>
          ))}
        </div>

        {/* ── Exam Pattern ── */}
        <div
          className="space-y-1.5"
          style={{ animation: 'slideUpFade 0.3s ease 0.42s both' }}
        >
          <p className="text-gray-700 text-[9px] font-bold uppercase tracking-[0.18em] px-1"
            style={{ fontFamily: 'var(--font-mono, monospace)' }}>
            Paper Pattern
          </p>
          <div className="flex gap-2">
            <StatBox label="MCQs"   count={pattern.mcq.count}   marks={pattern.mcq.marks}   />
            <StatBox label="Short"  count={pattern.short.count} marks={pattern.short.marks} />
            <StatBox label="Long"   count={pattern.long.count}  marks={pattern.long.marks}  />
            {pattern.numericals && (
              <StatBox label="Nums" count={pattern.numericals.count} marks={pattern.numericals.marks} />
            )}
          </div>
        </div>

        {/* ── Study Tip ── */}
        <div
          className="rounded-xl px-4 py-3 bg-[#00C9A7]/[0.06] border border-[#00C9A7]/[0.15]"
          style={{ animation: 'slideUpFade 0.3s ease 0.52s both' }}
        >
          <div className="flex items-start gap-2.5">
            <span className="text-[15px] leading-none mt-0.5 shrink-0">💡</span>
            <div>
              <p className="text-gray-200 text-[12px] leading-relaxed"
                style={{ fontFamily: 'var(--font-news, Georgia, serif)' }}>
                {studyTip}
              </p>
              {isMatric && urduTip && (
                <p className="text-gray-700 text-[11px] mt-1.5 leading-relaxed" dir="rtl"
                  style={{ fontFamily: 'serif' }}>
                  {urduTip}
                </p>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* ── Motivational Closing ── */}
      <div
        className="px-4 py-3 border-t border-white/[0.05]"
        style={{ animation: 'slideUpFade 0.3s ease 0.62s both' }}
      >
        <p
          className="text-white/80 text-[13px] italic leading-relaxed text-center"
          style={{ fontFamily: 'var(--font-news, Georgia, serif)' }}
        >
          {motivationalMessage}
        </p>
      </div>
    </div>
  );
}
