'use client';

import { useState } from 'react';
import {
  Plus, Settings, Trash2, X,
  Atom, FlaskConical, Leaf, Sigma, Terminal, BookOpen, TrendingUp,
} from 'lucide-react';

// ── Types ─────────────────────────────────────────────────────────────────────
export type SidebarLevel = 'matric' | 'fsc';
export type SidebarGroup = 'pre-medical' | 'pre-engineering' | 'ics' | 'icom';

export interface SidebarStudent {
  name: string;
  level: SidebarLevel;
  grade: number;
  group?: SidebarGroup;
  board: string;
}

export interface SidebarSession {
  id: string;
  subject: string;
  preview: string;
  date: Date;
}

export interface ChatSidebarProps {
  sessions: SidebarSession[];
  activeSessionId: string | null;
  onSelectSession: (id: string) => void;
  onNewChat: () => void;
  onDeleteSession: (id: string) => void;
  student: SidebarStudent;
  level: SidebarLevel;
  group: SidebarGroup;
  onLevelChange: (l: SidebarLevel) => void;
  onGroupChange: (g: SidebarGroup) => void;
  isOpen: boolean;
  onClose: () => void;
}

// ── Subject config ─────────────────────────────────────────────────────────────
const SUBJECT_GROUPS: Record<string, string[]> = {
  matric:            ['Physics', 'Chemistry', 'Biology', 'Mathematics', 'Computer Science', 'Urdu'],
  'pre-medical':     ['Physics', 'Chemistry', 'Biology', 'Urdu', 'English'],
  'pre-engineering': ['Physics', 'Chemistry', 'Mathematics', 'Urdu', 'English'],
  ics:               ['Physics', 'Computer Science', 'Mathematics', 'Urdu', 'English'],
  icom:              ['Accounting', 'Economics', 'Business Math', 'Urdu', 'English'],
};

const GROUP_LABEL: Record<SidebarGroup, string> = {
  'pre-medical': 'Pre-Med', 'pre-engineering': 'Pre-Eng', ics: 'ICS', icom: 'I.Com',
};

const COMING_SOON = [
  { label: 'O-Level',    tip: "We're working on O-Level support — stay tuned! 🚀"   },
  { label: 'A-Level',    tip: "We're working on A-Level support — stay tuned! 🚀"   },
  { label: 'MDCAT/ECAT', tip: "Entry test prep is coming soon! 🚀"                   },
  { label: 'Graduation', tip: "University courses are on our roadmap! 🚀"            },
];

function subjectCfg(subject: string) {
  const s = subject.toLowerCase();
  if (s.includes('physics'))    return { icon: <Atom className="w-3 h-3" />,         color: 'text-cyan-500/70'    };
  if (s.includes('chemistry'))  return { icon: <FlaskConical className="w-3 h-3" />, color: 'text-emerald-500/70' };
  if (s.includes('biology'))    return { icon: <Leaf className="w-3 h-3" />,          color: 'text-green-500/70'   };
  if (s.includes('math'))       return { icon: <Sigma className="w-3 h-3" />,         color: 'text-violet-500/70'  };
  if (s.includes('computer'))   return { icon: <Terminal className="w-3 h-3" />,      color: 'text-indigo-500/70'  };
  if (s.includes('english'))    return { icon: <BookOpen className="w-3 h-3" />,      color: 'text-sky-500/70'     };
  if (s.includes('account'))    return { icon: <BookOpen className="w-3 h-3" />,      color: 'text-orange-500/70'  };
  if (s.includes('economic'))   return { icon: <TrendingUp className="w-3 h-3" />,   color: 'text-teal-500/70'    };
  if (s.includes('urdu'))       return {
    icon: <span className="text-[10px] font-bold" style={{ fontFamily: 'serif' }}>ا</span>,
    color: 'text-amber-500/70',
  };
  return { icon: <BookOpen className="w-3 h-3" />, color: 'text-gray-500/70' };
}

function getInitials(name: string) {
  return name.split(' ').map(w => w[0] ?? '').join('').toUpperCase().slice(0, 2) || 'S';
}

function groupSessionsByDate(sessions: SidebarSession[]): { label: string; items: SidebarSession[] }[] {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const yesterday = new Date(today.getTime() - 86400000);
  const weekAgo = new Date(today.getTime() - 7 * 86400000);

  const groups: Record<string, SidebarSession[]> = {
    Today: [],
    Yesterday: [],
    'This Week': [],
    Earlier: [],
  };

  for (const s of sessions) {
    const d = new Date(s.date);
    if (d >= today) groups['Today'].push(s);
    else if (d >= yesterday) groups['Yesterday'].push(s);
    else if (d >= weekAgo) groups['This Week'].push(s);
    else groups['Earlier'].push(s);
  }

  return Object.entries(groups)
    .filter(([, items]) => items.length > 0)
    .map(([label, items]) => ({ label, items }));
}

// ── Logo ──────────────────────────────────────────────────────────────────────
function UstaadMark() {
  return (
    <svg viewBox="0 0 32 32" fill="none" width={28} height={28}>
      <rect width="32" height="32" rx="8" fill="#00C9A7" />
      <polygon points="16,7 26,24 6,24" fill="white" opacity="0.15" />
      <polygon points="16,11 23,23 9,23" fill="white" opacity="0.9" />
      <circle cx="16" cy="16" r="3" fill="#00C9A7" />
    </svg>
  );
}

// ── Main Component ─────────────────────────────────────────────────────────────
export function ChatSidebar({
  sessions, activeSessionId, onSelectSession, onNewChat, onDeleteSession,
  student, level, group, onLevelChange, onGroupChange,
  isOpen, onClose,
}: ChatSidebarProps) {
  const [hovered, setHovered] = useState<string | null>(null);
  const [touchStart, setTouchStart] = useState<number | null>(null);

  const handleTouchStart = (e: React.TouchEvent) => setTouchStart(e.touches[0].clientX);
  const handleTouchEnd   = (e: React.TouchEvent) => {
    if (touchStart !== null && touchStart - e.changedTouches[0].clientX > 50) onClose();
    setTouchStart(null);
  };

  const levelTag = level === 'matric'
    ? `Grade ${student.grade} · ${student.board}`
    : `FSc ${group ? GROUP_LABEL[group] : ''} · Grade ${student.grade} · ${student.board}`;

  return (
    <>
      {/* Mobile backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 z-10 bg-black/60 backdrop-blur-sm lg:hidden"
          onClick={onClose}
        />
      )}

      <aside
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        className={`
          w-[260px] shrink-0 flex flex-col h-full
          bg-[#0A0E15] border-r border-white/[0.06]
          fixed lg:static top-0 left-0 z-20
          transition-transform duration-300 ease-in-out
          shadow-[inset_-1px_0_0_rgba(255,255,255,0.04)]
          ${isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
        `}
      >

        {/* ── Logo ── */}
        <div className="flex items-center justify-between px-4 pt-5 pb-4 border-b border-white/[0.06] shrink-0">
          <div className="flex items-center gap-2.5">
            <UstaadMark />
            <div>
              <p className="text-white font-bold text-[13px] tracking-tight leading-none"
                style={{ fontFamily: 'var(--font-space, sans-serif)' }}>Ustaad</p>
              <p className="text-[#00C9A7] text-[8px] tracking-[0.18em] uppercase font-medium mt-0.5"
                style={{ fontFamily: 'var(--font-mono, monospace)' }}>AI Study Companion</p>
            </div>
          </div>
          <button onClick={onClose} className="lg:hidden text-gray-600 hover:text-gray-400 transition-colors">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* ── Level Tabs ── */}
        <div className="px-3 pt-3 shrink-0">
          <div className="relative flex border-b border-white/[0.06]">
            {(['matric', 'fsc'] as SidebarLevel[]).map(l => (
              <button
                key={l}
                onClick={() => onLevelChange(l)}
                className={`flex-1 py-2 text-[11px] font-semibold transition-colors duration-200 ${
                  level === l ? 'text-[#00C9A7]' : 'text-gray-600 hover:text-gray-400'
                }`}
              >
                {l === 'matric' ? 'Matric' : 'FSc'}
              </button>
            ))}
            <div
              className="absolute bottom-0 h-[2px] bg-[#00C9A7] rounded-full transition-all duration-[250ms] ease-in-out"
              style={{ width: '50%', left: level === 'matric' ? '0%' : '50%' }}
            />
          </div>

          {/* FSc group pills */}
          {level === 'fsc' && (
            <div className="flex gap-1.5 flex-wrap mt-2.5">
              {(Object.entries(GROUP_LABEL) as [SidebarGroup, string][]).map(([val, label]) => (
                <button
                  key={val}
                  onClick={() => onGroupChange(val)}
                  className={`px-2.5 py-1 text-[9.5px] font-semibold rounded-full border transition-all ${
                    group === val
                      ? 'bg-[#00C9A7]/15 border-[#00C9A7]/40 text-[#00C9A7]'
                      : 'border-white/[0.08] text-gray-600 hover:text-gray-400 hover:border-white/[0.18]'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* ── New Chat ── */}
        <div className="px-3 pt-3 pb-1.5 shrink-0">
          <button
            onClick={onNewChat}
            className="w-full flex items-center justify-center gap-2 py-2.5 bg-[#00C9A7] hover:bg-[#00b596] active:scale-[0.98] rounded-xl text-[#0A0E15] text-[12px] font-bold transition-all"
          >
            <Plus className="w-4 h-4" /> New Chat
          </button>
        </div>

        {/* ── Session List (Chronological like ChatGPT) ── */}
        <div
          className="flex-1 overflow-y-auto px-3 pb-2 min-h-0"
          style={{ scrollbarWidth: 'thin', scrollbarColor: 'rgba(0,201,167,0.18) transparent' }}
        >
          {sessions.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-10 px-4 text-center">
              <div className="w-10 h-10 rounded-full bg-[#00C9A7]/10 flex items-center justify-center mb-3">
                <BookOpen className="w-5 h-5 text-[#00C9A7]/50" />
              </div>
              <p className="text-gray-600 text-[11px] leading-relaxed">
                No chats yet — start a conversation with Ustaad!
              </p>
            </div>
          ) : (
            <div className="space-y-0.5 pt-1">
              {groupSessionsByDate(sessions).map(({ label, items }) => (
                <div key={label}>
                  <p
                    className="text-[8.5px] font-bold tracking-[0.15em] uppercase text-gray-700 px-2 pt-3 pb-1.5"
                    style={{ fontFamily: 'var(--font-mono, monospace)' }}
                  >
                    {label}
                  </p>
                  {items.map(s => {
                    const { icon, color } = subjectCfg(s.subject);
                    return (
                      <div
                        key={s.id}
                        onClick={() => onSelectSession(s.id)}
                        onMouseEnter={() => setHovered(s.id)}
                        onMouseLeave={() => setHovered(null)}
                        className={`
                          relative flex items-center gap-2.5 px-3 py-2.5 rounded-xl cursor-pointer transition-all group
                          ${activeSessionId === s.id
                            ? 'bg-[#00C9A7]/[0.08] border-l-[3px] border-[#00C9A7]'
                            : 'hover:bg-[#1A2030] border-l-[3px] border-transparent'}
                        `}
                      >
                        <div className={`shrink-0 ${color}`}>{icon}</div>
                        <div className="flex-1 min-w-0">
                          <p className={`text-[11px] truncate leading-snug ${
                            activeSessionId === s.id ? 'text-gray-200' : 'text-gray-500'
                          }`}>
                            {s.preview}
                          </p>
                        </div>
                        {hovered === s.id && (
                          <button
                            onClick={e => { e.stopPropagation(); onDeleteSession(s.id); }}
                            className="shrink-0 p-1 text-gray-700 hover:text-red-400 rounded transition-colors"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* ── Coming Soon ── */}
        <div className="px-4 py-3 border-t border-white/[0.05] shrink-0">
          <p className="text-gray-700 text-[8px] font-semibold uppercase tracking-[0.18em] mb-2"
            style={{ fontFamily: 'var(--font-mono, monospace)' }}>
            More levels coming soon
          </p>
          <div className="flex flex-wrap gap-1.5">
            {COMING_SOON.map(item => (
              <div key={item.label} className="group/cs relative">
                <span className="px-2 py-0.5 bg-white/[0.03] border border-white/[0.05] rounded-full text-gray-700 text-[9px] cursor-not-allowed block ustaad-pulse-soft">
                  {item.label}
                </span>
                <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2.5 py-1.5 bg-[#1A2030] border border-white/[0.1] text-gray-400 text-[9.5px] rounded-lg whitespace-nowrap opacity-0 group-hover/cs:opacity-100 transition-opacity duration-150 pointer-events-none z-50 shadow-xl">
                  {item.tip}
                  <div className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-[#1A2030]" />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* ── Profile Footer ── */}
        <div className="px-4 py-3 border-t border-white/[0.06] flex items-center gap-3 shrink-0">
          <div className="w-8 h-8 rounded-full bg-[#00C9A7]/20 border border-[#00C9A7]/30 flex items-center justify-center shrink-0 text-[#00C9A7] text-xs font-bold">
            {getInitials(student.name)}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-white text-[11px] font-semibold truncate">{student.name}</p>
            <p className="text-gray-700 text-[9px] truncate"
              style={{ fontFamily: 'var(--font-mono, monospace)' }}>{levelTag}</p>
          </div>
          <button className="text-gray-700 hover:text-[#00C9A7] transition-colors shrink-0">
            <Settings className="w-3.5 h-3.5" />
          </button>
        </div>
      </aside>
    </>
  );
}
