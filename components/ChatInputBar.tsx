'use client';

import { useState, useRef } from 'react';
import { Send, Mic, Loader2 } from 'lucide-react';

// ── Types ─────────────────────────────────────────────────────────────────────
export type InputLevel = 'matric' | 'fsc';
export type InputGroup = 'pre-medical' | 'pre-engineering' | 'ics' | 'icom';

export interface ChatInputBarProps {
  onSend: (message: string) => void;
  isLoading: boolean;
  level: InputLevel;
  group?: InputGroup;
  currentSubject?: string;
}

// ── Chip data ─────────────────────────────────────────────────────────────────
interface Chip { icon: string; label: string }

const CHIPS: Record<string, Chip[]> = {
  matric: [
    { icon: '📄', label: 'Show Past Paper'      },
    { icon: '🔢', label: 'Solve Problem'        },
    { icon: '💡', label: 'Explain Concept'      },
    { icon: '📊', label: 'Exam Tips'            },
    { icon: '📝', label: 'Practice Questions'   },
    { icon: '📖', label: 'Chapter Summary'      },
  ],
  'pre-medical': [
    { icon: '📄', label: 'Show Past Paper'      },
    { icon: '🔬', label: 'Biology Help'         },
    { icon: '⚗️', label: 'Chemistry Help'       },
    { icon: '📊', label: 'Exam Tips'            },
    { icon: '💡', label: 'Explain Concept'      },
    { icon: '📝', label: 'Practice Questions'   },
  ],
  'pre-engineering': [
    { icon: '📄', label: 'Show Past Paper'      },
    { icon: '🔢', label: 'Solve Numerical'      },
    { icon: '📐', label: 'Math Help'            },
    { icon: '📊', label: 'Exam Tips'            },
    { icon: '💡', label: 'Explain Concept'      },
    { icon: '📝', label: 'Practice Questions'   },
  ],
  ics: [
    { icon: '📄', label: 'Show Past Paper'      },
    { icon: '💻', label: 'CS Help'              },
    { icon: '🔢', label: 'Math Help'            },
    { icon: '📊', label: 'Exam Tips'            },
    { icon: '💡', label: 'Explain Concept'      },
    { icon: '📝', label: 'Practice Questions'   },
  ],
  icom: [
    { icon: '📄', label: 'Show Past Paper'      },
    { icon: '📈', label: 'Accounting Help'      },
    { icon: '💹', label: 'Economics Help'       },
    { icon: '📊', label: 'Exam Tips'            },
    { icon: '💡', label: 'Explain Concept'      },
    { icon: '📝', label: 'Practice Questions'   },
  ],
};

const PLACEHOLDER: Record<InputLevel, string> = {
  matric: 'Ask Ustaad anything about your syllabus…',
  fsc:    'Ask about numericals, past papers, concepts…',
};

// ── Chip pre-fill logic ───────────────────────────────────────────────────────
function chipFill(label: string, subject: string): string {
  const s = subject || 'this subject';
  if (label === 'Show Past Paper')      return `Show me the ${s} past paper for `;
  if (label === 'Solve Numerical')      return `Please solve this ${s} numerical: `;
  if (label === 'Solve Problem')        return `Please solve this ${s} problem: `;
  if (label === 'Chapter Summary')      return `Summarize Chapter  for ${s}`;
  if (label === 'Exam Tips')            return `What topics should I focus on for ${s}?`;
  if (label === 'Explain Concept')      return `Explain this ${s} concept: `;
  if (label === 'Practice Questions')   return `Give me ${s} practice questions on `;
  if (label.includes('Help'))           return `Help me understand `;
  return label + ': ';
}

// ── Component ─────────────────────────────────────────────────────────────────
export function ChatInputBar({
  onSend, isLoading, level, group, currentSubject = '',
}: ChatInputBarProps) {
  const [input,   setInput]   = useState('');
  const [focused, setFocused] = useState(false);
  const [error,   setError]   = useState(false);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const chips = level === 'matric' ? CHIPS.matric : CHIPS[group ?? 'pre-medical'];

  const handleSend = () => {
    const text = input.trim();
    if (!text || isLoading) return;
    onSend(text);
    setInput('');
    if (inputRef.current) inputRef.current.style.height = 'auto';
  };

  const handleChip = (chip: Chip) => {
    if (isLoading) return;
    setInput(chipFill(chip.label, currentSubject));
    inputRef.current?.focus();
  };

  const autoResize = () => {
    const t = inputRef.current;
    if (!t) return;
    t.style.height = 'auto';
    t.style.height = Math.min(t.scrollHeight, 130) + 'px';
  };

  return (
    <div className="shrink-0 relative">
      {/* ── "Thinking" indicator ─────────────────────────────── */}
      {isLoading && (
        <div
          className="absolute -top-10 left-0 right-0 flex justify-center pointer-events-none"
          style={{ animation: 'slideUpFade 0.2s ease both' }}
        >
          <div className="flex items-center gap-2 px-4 py-2 bg-[#0A0E15]/90 backdrop-blur-sm rounded-full border border-white/[0.08]">
            <span className="text-gray-600 text-[11px]">Ustaad is thinking</span>
            <span className="w-1.5 h-1.5 rounded-full bg-[#00C9A7] ustaad-dot" style={{ animationDelay: '0s'   }} />
            <span className="w-1.5 h-1.5 rounded-full bg-[#00C9A7] ustaad-dot" style={{ animationDelay: '0.2s' }} />
            <span className="w-1.5 h-1.5 rounded-full bg-[#00C9A7] ustaad-dot" style={{ animationDelay: '0.4s' }} />
          </div>
        </div>
      )}

      <div className="border-t border-white/[0.06] bg-[#0A0E15]/80 backdrop-blur-md px-4 pt-3 pb-4 sm:pb-5">
        {/* ── Chips ─────────────────────────────────────────── */}
        <div
          className={`flex gap-2 overflow-x-auto pb-2.5 mb-2.5 transition-transform duration-200
            ${focused ? '-translate-y-1' : 'translate-y-0'}
            ${isLoading ? 'opacity-40 pointer-events-none' : ''}
          `}
          style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' } as React.CSSProperties}
        >
          {chips.map((chip, i) => (
            <button
              key={chip.label}
              onClick={() => handleChip(chip)}
              disabled={isLoading}
              className="shrink-0 flex items-center gap-1.5 px-3 py-1.5 bg-white/[0.04] hover:bg-[#00C9A7]/10 border border-white/[0.07] hover:border-[#00C9A7]/30 rounded-full text-gray-500 hover:text-[#00C9A7] text-xs transition-all whitespace-nowrap ustaad-chip-pulse disabled:cursor-not-allowed"
              style={{ animationDelay: `${i * 0.15}s` }}
            >
              <span>{chip.icon}</span>
              <span>{chip.label}</span>
            </button>
          ))}
        </div>

        {/* ── Error message ──────────────────────────────────── */}
        {error && (
          <p
            className="text-red-400 text-[11px] mb-2 px-1"
            style={{ animation: 'slideUpFade 0.2s ease both' }}
          >
            ⚠️ Something went wrong. Try again!
          </p>
        )}

        {/* ── Input row ─────────────────────────────────────── */}
        <div className="flex items-end gap-2.5">
          <div className="flex-1">
            <textarea
              ref={inputRef}
              value={input}
              disabled={isLoading}
              onChange={e => { setInput(e.target.value); autoResize(); }}
              onFocus={() => setFocused(true)}
              onBlur={() => setFocused(false)}
              onKeyDown={e => {
                if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend(); }
              }}
              placeholder={PLACEHOLDER[level]}
              rows={1}
              className={`
                w-full bg-white/[0.05] rounded-2xl px-5 py-3 text-gray-200 text-sm
                placeholder-gray-700 resize-none outline-none leading-relaxed
                disabled:opacity-50 disabled:cursor-not-allowed
                transition-all duration-200
                ${error
                  ? 'border border-red-500/60 ring-2 ring-red-500/20'
                  : focused
                    ? 'border border-[#00C9A7]/50 ring-2 ring-[#00C9A7]/15'
                    : 'border border-white/[0.1]'
                }
              `}
              style={{ maxHeight: '130px', scrollbarWidth: 'none' } as React.CSSProperties}
            />
          </div>

          {/* Send */}
          <button
            onClick={handleSend}
            disabled={!input.trim() || isLoading}
            className="w-11 h-11 shrink-0 flex items-center justify-center bg-[#00C9A7] hover:bg-[#00b596] active:scale-95 disabled:bg-white/[0.06] disabled:text-gray-700 text-[#0A0E15] rounded-xl transition-all duration-200 disabled:cursor-not-allowed"
          >
            {isLoading
              ? <Loader2 className="w-4 h-4 animate-spin text-gray-600" />
              : <Send className="w-4 h-4" />
            }
          </button>

          {/* Mic */}
          <button
            disabled={isLoading}
            className="w-11 h-11 shrink-0 flex items-center justify-center border border-white/[0.1] hover:border-[#00C9A7]/40 text-gray-600 hover:text-[#00C9A7] disabled:opacity-50 rounded-xl transition-all duration-200"
          >
            <Mic className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
