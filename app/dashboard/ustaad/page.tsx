'use client';

import { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
  Menu, ArrowLeft,
} from 'lucide-react';
import { PastPaperCard, type PastPaperCardProps, type PaperLevel, type PaperGroup, type PaperQType } from '@/components/PastPaperCard';
import { MathSolutionCard, type MathSolutionCardProps, type MathSolutionLevel } from '@/components/MathSolutionCard';
import { ExamTipsCard, type ExamTipsCardProps, type TipsLevel, type TipsGroup } from '@/components/ExamTipsCard';
import { ChatInputBar } from '@/components/ChatInputBar';
import { ChatSidebar, type SidebarLevel, type SidebarGroup } from '@/components/ChatSidebar';
import { ChatOnboarding, type OnboardingResult } from '@/components/ChatOnboarding';
import ChatMarkdown from '@/components/ChatMarkdown';
import { api } from '@/lib/api';
import { Space_Grotesk, Newsreader, DM_Mono } from 'next/font/google';

const spaceGrotesk = Space_Grotesk({ subsets: ['latin'], variable: '--font-space' });
const newsreader  = Newsreader({ subsets: ['latin'], style: ['normal'], variable: '--font-news' });
const dmMono      = DM_Mono({ subsets: ['latin'], weight: ['400', '500'], variable: '--font-mono' });

// ── Types ────────────────────────────────────────────────────────────────────
type Level    = 'matric' | 'fsc';
type FscGroup = 'pre-medical' | 'pre-engineering' | 'ics' | 'icom';

interface ChatMsg {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  ts: Date;
  card?: PastPaperCardProps;
  solution?: MathSolutionCardProps;
  tips?: ExamTipsCardProps;
}

interface Session {
  id: string;
  subject: string;
  preview: string;
  date: Date;
  messages: ChatMsg[];
}

// ── Constants ────────────────────────────────────────────────────────────────
const GROUP_LABEL: Record<FscGroup, string> = {
  'pre-medical':    'Pre-Medical',
  'pre-engineering':'Pre-Engineering',
  ics:              'ICS',
  icom:             'I.Com',
};

const CHIPS: Record<Level, { icon: string; label: string }[]> = {
  matric: [
    { icon: '📄', label: 'Show Past Paper'    },
    { icon: '🔢', label: 'Solve Problem'      },
    { icon: '💡', label: 'Explain Concept'    },
    { icon: '📊', label: 'Exam Tips'          },
    { icon: '📝', label: 'Generate Practice'  },
  ],
  fsc: [
    { icon: '📄', label: 'Show Past Paper'    },
    { icon: '🔬', label: 'Lab Viva Prep'      },
    { icon: '🔢', label: 'Solve Problem'      },
    { icon: '💡', label: 'Explain Concept'    },
    { icon: '📊', label: 'Board Pattern'      },
    { icon: '📝', label: 'Generate Practice'  },
  ],
};

const MOCK_REPLIES = [
  'Bilkul! Let me break this down step by step. 📚\n\nThis topic is a **board exam favourite** — here\'s the focused answer:\n\n**Definition (2 marks):** State the term clearly with its SI unit.\n**Explanation (4 marks):** Include the core formula and what each symbol represents.\n**Example (2 marks):** Give a real-world application students can relate to.\n\n💡 **Punjab Board Tip:** Always write the formula *before* substituting values. Examiners award method marks separately from the final answer.',
  'Great question! This comes up almost every year. 🎯\n\nHere\'s the board-focused structure:\n\n1. **Define** the concept with a complete sentence.\n2. **State** the formula or principle involved.\n3. **Apply** it with a worked numerical or example.\n4. **Conclude** with one sentence linking back to the question.\n\nWould you like me to generate a past-paper MCQ on this topic so you can test yourself?',
  'Excellent choice for revision! Let me explain this clearly. ✨\n\nThe key thing most students confuse here is the difference between the **definition** and the **application**.\n\n**Short Answer format:**\n> Define → State condition → Give example\n\n**Long Answer format:**\n> Define → Derive or explain in detail → Diagram if applicable → Numerical example\n\nShall I show you how a Punjab Board paper structured this question in 2023?',
];

const DEMO_SESSIONS: Session[] = [
  {
    id: 's1', subject: 'Physics',
    preview: 'Explain the difference between mass and weight',
    date: new Date('2026-05-18'),
    messages: [
      {
        id: 'm0', role: 'assistant', ts: new Date('2026-05-18T09:00'),
        content: 'السلام علیکم! I\'m **Ustaad** 👋 — your AI study companion for Matric & FSc. Ask me anything about your syllabus!',
      },
      {
        id: 'm1', role: 'user', ts: new Date('2026-05-18T09:01'),
        content: 'Explain the difference between mass and weight please.',
      },
      {
        id: 'm2', role: 'assistant', ts: new Date('2026-05-18T09:01:20'),
        content: 'Great question — this is a **Matric Physics classic!** 🔭\n\n**Mass** is the amount of matter in an object. It is a scalar quantity measured in *kg* and **never changes** regardless of location.\n\n**Weight** is the gravitational force acting on that mass:\n\n> **W = mg** (where g = 10 m/s² on Earth)\n\nOn the Moon your *mass* stays the same but your weight drops to ~1/6th because gravity is weaker.\n\n💡 **Exam Tip:** In short questions, always state the SI unit — mass in **kg**, weight in **N (Newtons)**.',
      },
      {
        id: 'm3', role: 'user', ts: new Date('2026-05-18T09:03'),
        content: 'Show me 2022 Punjab Board Physics long questions for FSc Part 1.',
      },
      {
        id: 'm4', role: 'assistant', ts: new Date('2026-05-18T09:03:30'),
        content: 'Here are the **2022 Punjab Board Physics** long questions for FSc Part 1 👇',
        card: {
          subject: 'Physics', year: 2022, board: 'Punjab Board',
          level: 'fsc' as PaperLevel, grade: 11, group: 'pre-engineering' as PaperGroup,
          questionType: 'long' as PaperQType,
          questions: [
            { id: 'q1', number: 1, marks: 5, chapter: 'Ch. 3', text: "Define Newton's Laws of Motion. State and explain the second law with derivation of F = ma." },
            { id: 'q2', number: 2, marks: 8, chapter: 'Ch. 3', text: 'What is projectile motion? Derive expressions for time of flight, horizontal range, and maximum height.', parts: [
                { label: 'a', text: 'Define projectile motion with a neat labelled diagram.' },
                { label: 'b', text: 'Derive the equation for horizontal range: R = v₀² sin(2θ) / g' },
                { label: 'c', text: 'At what angle is the range maximum? Verify with proof.' },
            ]},
            { id: 'q3', number: 3, marks: 5, chapter: 'Ch. 4', text: 'State and prove the Work-Energy Theorem. Show that net work equals change in kinetic energy.' },
            { id: 'q4', number: 4, marks: 8, chapter: 'Ch. 4', text: 'State and prove the Law of Conservation of Momentum. Apply it to an elastic collision between two bodies.' },
            { id: 'q5', number: 5, marks: 8, chapter: 'Ch. 5', text: 'Define circular motion. Derive expressions for centripetal acceleration and centripetal force with a practical example.' },
          ],
        },
      },
    ],
  },
  {
    id: 's2', subject: 'Chemistry',
    preview: 'What is the mole concept and why is it important?',
    date: new Date('2026-05-17'),
    messages: [
      {
        id: 'm3', role: 'assistant', ts: new Date('2026-05-17T14:00'),
        content: 'السلام علیکم! Ready to tackle Chemistry? Ask me anything! ⚗️',
      },
      {
        id: 'm4', role: 'user', ts: new Date('2026-05-17T14:01'),
        content: 'What is the mole concept and why is it important?',
      },
      {
        id: 'ct1', role: 'user', ts: new Date('2026-05-17T14:05'),
        content: 'What should I focus on for Chemistry FSc?',
      },
      {
        id: 'ct2', role: 'assistant', ts: new Date('2026-05-17T14:05:20'),
        content: 'Based on Punjab Board past paper analysis, here\'s what you should focus on:',
        tips: {
          subject: 'Chemistry', level: 'fsc' as TipsLevel, grade: 11,
          board: 'Punjab Board', group: 'pre-engineering' as TipsGroup,
          topics: [
            { name: 'Electrochemistry',      frequency: 90, trend: 'rising',   yearsCount: 5 },
            { name: 'Chemical Equilibrium',  frequency: 85, trend: 'stable',   yearsCount: 6 },
            { name: 'Reaction Kinetics',     frequency: 75, trend: 'rising',   yearsCount: 4 },
          ],
          pattern: {
            mcq:   { count: 20, marks: 20 },
            short: { count: 8,  marks: 16 },
            long:  { count: 3,  marks: 24 },
          },
          studyTip: 'Focus on Chapter 6 (Electrochemical Series) and Chapter 8 (Kc & Kp expressions) — they appear as full 8-mark long questions in 7 consecutive years. Solve all numericals from these two chapters first.',
          motivationalMessage: 'These 3 topics alone cover ~65% of your paper. Master them first. 🎯',
        },
      },
    ],
  },
  {
    id: 's3', subject: 'Mathematics',
    preview: 'Solve this quadratic: x² + 5x + 6 = 0',
    date: new Date('2026-05-16'),
    messages: [
      {
        id: 'm5', role: 'assistant', ts: new Date('2026-05-16T11:00'),
        content: 'السلام علیکم! Let\'s do some Math. Send me any problem and I\'ll walk you through it step by step. 🔢',
      },
      {
        id: 'ms1', role: 'user', ts: new Date('2026-05-16T11:02'),
        content: 'Solve: A stone falls from rest and travels 80 m. Find the time of fall. (g = 10 m/s²)',
      },
      {
        id: 'ms2', role: 'assistant', ts: new Date('2026-05-16T11:02:30'),
        content: '',
        solution: {
          subject: 'Physics — Kinematics',
          level: 'matric' as MathSolutionLevel,
          grade: 10,
          given: [
            { label: 'Initial velocity (u)', value: '0 m/s  (from rest)' },
            { label: 'Distance (s)',         value: '80 m'               },
            { label: 'Acceleration (g)',     value: '10 m/s²'            },
          ],
          asked: 'Time of fall (t) = ?',
          formula: 's = ut + ½gt²',
          steps: [
            { calculation: 's = ut + ½gt²',          explanation: 'Start with the standard kinematic equation for distance.' },
            { calculation: '80 = (0)t + ½(10)t²',    explanation: 'Substitute known values. First term cancels (u = 0).' },
            { calculation: '80 = 5t²',               explanation: 'Simplify: ½ × 10 = 5.' },
            { calculation: 't² = 80 ÷ 5 = 16',       explanation: 'Divide both sides by 5.' },
            { calculation: 't = √16 = 4 s',          explanation: 'Take positive square root — time is always positive.' },
          ],
          finalAnswer: '4',
          unit: 's',
          commonMistake: 'Forgetting to set u = 0 when the object "starts from rest". Also, always take only the positive value of √t² since time cannot be negative.',
        },
      },
    ],
  },
];

// ── Helpers ──────────────────────────────────────────────────────────────────
function fmtDate(d: Date) {
  return d.toLocaleDateString('en-PK', { month: 'short', day: 'numeric' });
}
function fmtTime(d: Date) {
  return d.toLocaleTimeString('en-PK', { hour: '2-digit', minute: '2-digit' });
}
function groupBySubject(sessions: Session[]) {
  return sessions.reduce<Record<string, Session[]>>((acc, s) => {
    (acc[s.subject] ||= []).push(s);
    return acc;
  }, {});
}
function renderMd(text: string) {
  return text
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.*?)\*/g,     '<em>$1</em>')
    .replace(/`(.*?)`/g,       '<code class="bg-white/10 px-1 rounded text-[#00C9A7]">$1</code>')
    .replace(/^> (.+)$/gm,     '<blockquote class="border-l-2 border-[#00C9A7]/40 pl-3 text-gray-400 italic my-1">$1</blockquote>')
    .replace(/\n/g,            '<br />');
}
// renderMd is kept for user messages; assistant messages use ChatMarkdown

// ── Sub-components ────────────────────────────────────────────────────────────
function TypingIndicator() {
  return (
    <div className="flex items-start gap-3 px-5 sm:px-8 py-3 ustaad-slide-up">
      <div className="w-8 h-8 rounded-full bg-[#00C9A7]/15 border border-[#00C9A7]/30 flex items-center justify-center flex-shrink-0 text-[#00C9A7] text-xs font-bold font-[var(--font-space)]">
        U
      </div>
      <div className="px-4 py-3 bg-white/[0.04] border-l-2 border-[#00C9A7] rounded-r-2xl rounded-bl-2xl">
        <div className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-[#00C9A7] ustaad-dot" style={{ animationDelay: '0s' }} />
          <span className="w-2 h-2 rounded-full bg-[#00C9A7] ustaad-dot" style={{ animationDelay: '0.2s' }} />
          <span className="w-2 h-2 rounded-full bg-[#00C9A7] ustaad-dot" style={{ animationDelay: '0.4s' }} />
        </div>
      </div>
    </div>
  );
}

function MessageBubble({ msg }: { msg: ChatMsg }) {
  const isBot   = msg.role === 'assistant';
  const hasCard = isBot && !!msg.card;
  return (
    <div className={`flex items-start gap-3 px-5 sm:px-8 py-2.5 ustaad-slide-up ${isBot ? '' : 'flex-row-reverse'}`}>
      <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 text-xs font-bold mt-0.5 ${
        isBot
          ? 'bg-[#00C9A7]/15 border border-[#00C9A7]/30 text-[#00C9A7]'
          : 'bg-indigo-800/70 text-indigo-200'
      }`}>
        {isBot ? 'U' : 'S'}
      </div>
      <div className={`${hasCard ? 'max-w-[90%] sm:max-w-[84%]' : 'max-w-[82%] sm:max-w-[75%]'} ${isBot ? '' : 'items-end flex flex-col'}`}>
        {msg.content && (isBot ? (
          <div
            className="px-4 py-3 bg-white/[0.04] border-l-2 border-[#00C9A7] rounded-r-2xl rounded-bl-2xl text-gray-200 text-sm leading-relaxed"
            style={{ fontFamily: 'var(--font-news), Georgia, serif' }}
          >
            <ChatMarkdown content={msg.content} />
          </div>
        ) : (
          <div
            className="px-4 py-3 bg-indigo-900/60 border border-indigo-700/40 rounded-l-2xl rounded-br-2xl text-indigo-100 text-sm leading-relaxed"
            style={{ fontFamily: 'var(--font-news), Georgia, serif' }}
            dangerouslySetInnerHTML={{ __html: renderMd(msg.content) }}
          />
        ))}
        {hasCard && (
          <div className={msg.content ? 'mt-2 w-full' : 'w-full'}>
            <PastPaperCard {...msg.card!} />
          </div>
        )}
        {isBot && msg.solution && (
          <div className={msg.content ? 'mt-2 w-full' : 'w-full'}>
            <MathSolutionCard {...msg.solution} />
          </div>
        )}
        {isBot && msg.tips && (
          <div className={msg.content ? 'mt-2 w-full' : 'w-full'}>
            <ExamTipsCard {...msg.tips} />
          </div>
        )}
        <p
          className="text-[10px] text-gray-700 mt-1 px-1"
          style={{ fontFamily: 'var(--font-mono), monospace' }}
        >
          {fmtTime(msg.ts)}
        </p>
      </div>
    </div>
  );
}

function WelcomeScreen({ level, group }: { level: Level; group: FscGroup }) {
  return (
    <div className="flex flex-col items-center justify-center h-full px-6 text-center select-none">
      <div className="w-20 h-20 rounded-2xl bg-[#00C9A7]/10 border border-[#00C9A7]/20 flex items-center justify-center mb-6 ustaad-slide-up">
        <span className="text-4xl">🎓</span>
      </div>
      <h2 className="text-2xl font-bold text-white mb-1 ustaad-slide-up" style={{ animationDelay: '0.05s' }}>
        السلام علیکم!
      </h2>
      <p className="text-gray-400 mb-1 ustaad-slide-up" style={{ animationDelay: '0.1s' }}>
        I'm <span className="text-[#00C9A7] font-semibold">Ustaad</span>, your AI study companion.
      </p>
      <p className="text-gray-600 text-sm mb-10 ustaad-slide-up" style={{ animationDelay: '0.15s' }}>
        {level === 'matric'
          ? 'Ready to ace your Matric exams? Let\'s start! 🎯'
          : `FSc ${GROUP_LABEL[group]} — let's conquer your boards! 🔬`}
      </p>
      <div className="grid grid-cols-2 gap-3 max-w-xs w-full">
        {[
          { icon: '📄', title: 'Past Papers',    desc: 'Practice with real exam questions' },
          { icon: '💡', title: 'Concept Help',   desc: 'Get any topic explained clearly'   },
          { icon: '🔢', title: 'Problem Solving', desc: 'Step-by-step workings'            },
          { icon: '📊', title: 'Exam Strategy',  desc: 'Tips to score higher'              },
        ].map((card, i) => (
          <div
            key={card.title}
            className="p-4 bg-white/[0.03] border border-white/[0.06] rounded-xl text-left hover:border-[#00C9A7]/30 hover:bg-[#00C9A7]/[0.04] transition-all cursor-pointer ustaad-slide-up"
            style={{ animationDelay: `${0.2 + i * 0.07}s` }}
          >
            <span className="text-2xl mb-2 block">{card.icon}</span>
            <p className="text-white text-xs font-semibold mb-0.5">{card.title}</p>
            <p className="text-gray-600 text-[11px]">{card.desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

// ── Logo Icon ─────────────────────────────────────────────────────────────────
function UstaadIcon({ size = 24 }: { size?: number }) {
  return (
    <svg viewBox="0 0 32 32" fill="none" width={size} height={size}>
      <rect width="32" height="32" rx="8" fill="#00C9A7" />
      <polygon points="16,7 26,24 6,24" fill="white" opacity="0.15" />
      <polygon points="16,11 23,23 9,23" fill="white" opacity="0.9" />
      <circle cx="16" cy="16" r="3" fill="#00C9A7" />
    </svg>
  );
}

// ── Main Page ─────────────────────────────────────────────────────────────────
export default function StudentChatPage() {
  const router = useRouter();
  const [userName, setUserName] = useState<string>('Student');
  const [onboardingDone, setOnboardingDone] = useState(false);
  const [level,   setLevel]   = useState<Level>('matric');
  const [group,   setGroup]   = useState<FscGroup>('pre-medical');
  const [grade,   setGrade]   = useState<number>(10);
  const [board,   setBoard]   = useState<string>('Punjab Board');
  const [sessions, setSessions]   = useState<Session[]>([]);
  const [activeId, setActiveId]   = useState<string | null>(null);
  const [isTyping, setIsTyping]   = useState(false);
  const [mobileSb, setMobileSb]   = useState(false);
  const [sessionsLoaded, setSessionsLoaded] = useState(false);

  const bottomRef  = useRef<HTMLDivElement>(null);

  const active = sessions.find(s => s.id === activeId) ?? null;

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [active?.messages.length, isTyping]);

  // Fetch user name, student info, and load chat sessions from DB
  useEffect(() => {
    api.getProfile().then((res: any) => {
      if (res?.user?.name) setUserName(res.user.name);
      else if (res?.name) setUserName(res.name);
    }).catch(() => {});

    const stored = localStorage.getItem('ustaad_student_info');
    if (stored) {
      try {
        const info = JSON.parse(stored);
        setLevel(info.level || 'matric');
        setGroup(info.group || 'science');
        setGrade(info.grade || 9);
        setBoard(info.board || 'Punjab Board');
        setOnboardingDone(true);
      } catch { /* ignore */ }
    }

    // Load sessions from database
    api.getChatSessions().then((res: any) => {
      const dbSessions = (res?.sessions || []).map((s: any) => ({
        id: s.id,
        subject: s.subject || 'General',
        preview: s.title && s.title !== 'New Chat' ? s.title : (s.messages?.[0]?.content?.slice(0, 60) || 'New Chat'),
        date: new Date(s.updatedAt || s.createdAt),
        messages: [],
      }));
      setSessions(dbSessions);
      if (dbSessions.length > 0) {
        setActiveId(dbSessions[0].id);
        // Load messages for the most recent session
        api.getChatSession(dbSessions[0].id).then((r: any) => {
          const msgs = (r?.session?.messages || []).map((m: any) => ({
            id: m.id,
            role: m.role,
            content: m.content,
            ts: new Date(m.createdAt),
          }));
          setSessions(prev => prev.map(s =>
            s.id === dbSessions[0].id ? { ...s, messages: msgs } : s
          ));
        }).catch(() => {});
      }
      setSessionsLoaded(true);
    }).catch(() => {
      setSessionsLoaded(true);
    });
  }, []);

  // Load messages when switching sessions
  useEffect(() => {
    if (!activeId || !sessionsLoaded) return;
    const session = sessions.find(s => s.id === activeId);
    if (session && session.messages.length === 0) {
      api.getChatSession(activeId).then((r: any) => {
        const msgs = (r?.session?.messages || []).map((m: any) => ({
          id: m.id,
          role: m.role,
          content: m.content,
          ts: new Date(m.createdAt),
        }));
        setSessions(prev => prev.map(s =>
          s.id === activeId ? { ...s, messages: msgs } : s
        ));
      }).catch(() => {});
    }
  }, [activeId, sessionsLoaded]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleOnboardingComplete = (data: OnboardingResult) => {
    setLevel(data.level as Level);
    setGroup(data.group as FscGroup);
    setGrade(data.grade);
    setBoard(data.board);
    setOnboardingDone(true);
    localStorage.setItem('ustaad_student_info', JSON.stringify(data));
    if (data.starterPrompt) {
      setTimeout(() => sendMessage(data.starterPrompt!), 100);
    }
  };

  const startNew = async () => {
    const welcome = level === 'matric'
      ? 'السلام علیکم! 👋 I\'m **Ustaad** — your Matric study companion. Ask me anything about your syllabus, past papers, or concepts!'
      : `السلام علیکم! 👋 I\'m **Ustaad** — ready for your FSc **${GROUP_LABEL[group]}** studies. What topic shall we tackle today?`;

    try {
      const res = await api.createChatSession({ title: 'New Chat', context: { level, group, grade, board } }) as any;
      const newId = res.session.id;

      setSessions(prev => [{
        id: newId, subject: 'General', preview: 'New conversation',
        date: new Date(),
        messages: [{ id: `${newId}w`, role: 'assistant', content: welcome, ts: new Date() }],
      }, ...prev]);
      setActiveId(newId);
      setMobileSb(false);

      // Save welcome message to DB
      api.sendChatMessage(newId, 'assistant', welcome).catch(() => {});
    } catch {
      // Fallback to local-only if API fails
      const id = `n${Date.now()}`;
      setSessions(prev => [{
        id, subject: 'General', preview: 'New conversation',
        date: new Date(),
        messages: [{ id: `${id}w`, role: 'assistant', content: welcome, ts: new Date() }],
      }, ...prev]);
      setActiveId(id);
      setMobileSb(false);
    }
  };

  const sendMessage = async (text: string) => {
    if (!text.trim() || isTyping) return;

    let tid = activeId;
    if (!tid) {
      try {
        const res = await api.createChatSession({ title: text.slice(0, 80), context: { level, group, grade, board } }) as any;
        tid = res.session.id;
      } catch {
        tid = `n${Date.now()}`;
      }
      setSessions(prev => [{
        id: tid!, subject: 'General', preview: text.slice(0, 60),
        date: new Date(), messages: [],
      }, ...prev]);
      setActiveId(tid);
    }

    const userMsg: ChatMsg = { id: `u${Date.now()}`, role: 'user', content: text, ts: new Date() };
    setSessions(prev => prev.map(s =>
      s.id === tid
        ? { ...s, preview: text.slice(0, 60), messages: [...s.messages, userMsg] }
        : s
    ));
    setIsTyping(true);

    // Persist user message to DB (fire and forget)
    if (tid && !tid.startsWith('n')) {
      api.sendChatMessage(tid, 'user', text).catch(() => {});
    }

    try {
      const currentSession = sessions.find(s => s.id === tid);
      const resp = await api.chatWithAssistant(text, {
        class:   String(grade),
        board:   board.toLowerCase().replace(' board', '').trim(),
        level,
        group,
        subject: currentSession?.subject !== 'General' ? currentSession?.subject : undefined,
      });

      const toolUsed = (resp as any).tool_used as string | undefined;
      let botContent = (resp as any).response || (resp as any).message
        || "Sorry, I didn't get a response. Please try again!";
      if (
        toolUsed === 'math_solver_tool' &&
        !(resp as any).response &&
        (resp as any).data?.solution
      ) {
        const sol = (resp as any).data.solution;
        const steps = (sol.steps || []) as string[];
        botContent = [
          sol.method ? `**Method:** ${sol.method}` : '',
          steps.length ? `**Steps:**\n${steps.map((s: string, i: number) => `${i + 1}. ${s}`).join('\n')}` : '',
          sol.answer ? `**Answer:** ${sol.answer}` : '',
          sol.concept || '',
        ].filter(Boolean).join('\n\n');
      }

      // Build PastPaperCard if the tool returned structured questions
      let card: PastPaperCardProps | undefined;
      const respData = (resp as any).data;
      if (
        (resp as any).tool_used === 'past_paper_tool' &&
        respData?.found &&
        respData?.questions?.length > 0
      ) {
        const meta = respData.paper_meta || {};
        const qs   = respData.questions as any[];
        const qtype = (qs[0]?.question_type ?? 'long').toLowerCase() as PaperQType;
        card = {
          subject:      meta.subject    ?? currentSession?.subject ?? 'Unknown',
          year:         meta.year       ?? new Date().getFullYear(),
          board:        meta.board      ?? board,
          level:        level           as PaperLevel,
          grade,
          group:        group           as PaperGroup,
          questionType: qtype,
          questions:    qs.map((q, i) => ({
            id:     `q${i}`,
            number: Number(q.question_number) || i + 1,
            text:   q.question_text ?? '',
            marks:  q.marks         ?? 0,
            chapter: q.chapter,
          })),
        };
      }

      const botMsg: ChatMsg = {
        id: `b${Date.now()}`, role: 'assistant',
        content: botContent,
        ts: new Date(),
        ...(card ? { card } : {}),
      };
      setSessions(prev => prev.map(s =>
        s.id === tid ? { ...s, messages: [...s.messages, botMsg] } : s
      ));

      // Persist assistant response to DB
      if (tid && !tid.startsWith('n')) {
        api.sendChatMessage(tid, 'assistant', botContent).catch(() => {});
      }
    } catch {
      const errMsg: ChatMsg = {
        id: `e${Date.now()}`, role: 'assistant',
        content: "⚠️ Couldn't reach Ustaad right now. Make sure the AI engine is running, then try again.",
        ts: new Date(),
      };
      setSessions(prev => prev.map(s =>
        s.id === tid ? { ...s, messages: [...s.messages, errMsg] } : s
      ));
    } finally {
      setIsTyping(false);
    }
  };

  if (!onboardingDone) {
    return (
      <ChatOnboarding
        studentName={userName}
        onComplete={handleOnboardingComplete}
        skipToFinish
      />
    );
  }

  return (
    <div
      className={`fixed inset-0 z-50 flex bg-[#0F1117] ${spaceGrotesk.variable} ${newsreader.variable} ${dmMono.variable}`}
      style={{ fontFamily: 'var(--font-space), system-ui, sans-serif' }}
    >
      {/* ══ SIDEBAR ══ */}
      <ChatSidebar
        sessions={sessions}
        activeSessionId={activeId}
        onSelectSession={(id) => { setActiveId(id); setMobileSb(false); }}
        onNewChat={startNew}
        onDeleteSession={(id) => {
          setSessions(prev => prev.filter(s => s.id !== id));
          if (activeId === id) setActiveId(null);
          if (!id.startsWith('n')) api.deleteChatSession(id).catch(() => {});
        }}
        student={{
          name: userName,
          level: level as SidebarLevel,
          grade,
          group: group as SidebarGroup,
          board,
        }}
        level={level as SidebarLevel}
        group={group as SidebarGroup}
        onLevelChange={(l) => setLevel(l as Level)}
        onGroupChange={(g) => setGroup(g as FscGroup)}
        isOpen={mobileSb}
        onClose={() => setMobileSb(false)}
      />

      {/* ══════════════════════════════════════════════════════════════════════
          MAIN CHAT AREA
      ══════════════════════════════════════════════════════════════════════ */}
      <div className="flex-1 flex flex-col h-full min-w-0">

        {/* Mobile top bar */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-white/[0.06] lg:hidden flex-shrink-0">
          <button onClick={() => setMobileSb(true)} className="text-gray-600 hover:text-gray-400 transition-colors">
            <Menu className="w-5 h-5" />
          </button>
          <div className="flex items-center gap-2">
            <UstaadIcon size={22} />
            <span className="text-white text-sm font-bold">Ustaad</span>
          </div>
          <button onClick={() => router.push('/dashboard')} className="text-gray-600 hover:text-gray-400 transition-colors">
            <ArrowLeft className="w-5 h-5" />
          </button>
        </div>

        {/* Desktop breadcrumb */}
        <div className="hidden lg:flex items-center gap-3 px-6 py-2.5 border-b border-white/[0.05] flex-shrink-0">
          <button
            onClick={() => router.push('/dashboard')}
            className="flex items-center gap-1.5 text-gray-700 hover:text-gray-400 text-xs transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Dashboard
          </button>
          <span className="text-white/10 text-xs">·</span>
          <span className="text-[#00C9A7] text-xs font-medium">Ustaad AI</span>
          {active && (
            <>
              <span className="text-white/10 text-xs">·</span>
              <span className="text-gray-600 text-xs">{active.subject}</span>
            </>
          )}
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto py-4 min-h-0"
          style={{ scrollbarWidth: 'thin', scrollbarColor: 'rgba(255,255,255,0.06) transparent' }}>
          {!active ? (
            <WelcomeScreen level={level} group={group} />
          ) : (
            <>
              {active.messages.map(msg => (
                <MessageBubble key={msg.id} msg={msg} />
              ))}
              {isTyping && <TypingIndicator />}
              <div ref={bottomRef} className="h-4" />
            </>
          )}
        </div>

        <ChatInputBar
          onSend={sendMessage}
          isLoading={isTyping}
          level={level}
          group={group}
          currentSubject={active?.subject ?? ''}
        />
      </div>
    </div>
  );
}
