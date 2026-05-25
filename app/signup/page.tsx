'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Eye, EyeOff, Check, GraduationCap, BookOpen } from 'lucide-react';
import { useState } from 'react';
import { api } from '@/lib/api';
import { spaceGrotesk } from '@/lib/fonts';

/* â”€â”€â”€ design tokens â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */
const BG      = '#0F1117';
const SURFACE = '#1A1F2E';
const BORDER  = '#2A3050';
const TEAL    = '#00C9A7';
const TEAL_DIM = 'rgba(0,201,167,0.12)';
const TEXT    = '#E8ECF4';
const MUTED   = '#7B86A0';
const ERR     = '#FF5B5B';

/* â”€â”€â”€ static options â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */
const BOARDS_PKG   = ['Punjab','Federal','Sindh','KPK'];
const ALL_BOARDS   = [...BOARDS_PKG, 'Cambridge'];
const SUBJECTS_ALL = ['Physics','Chemistry','Mathematics','Biology','Computer Science','Urdu','Islamiat','English','Accounting','Economics','Business Math','Pak Studies'];
const CLASSES_ALL  = ['9','10','11','12'];

/* â”€â”€â”€ reusable pill button â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */
function Pill({ label, active, onClick, icon }: { label: string; active: boolean; onClick: () => void; icon?: string }) {
  return (
    <button type="button" onClick={onClick} style={{
      padding: '8px 14px', borderRadius: 999, fontSize: 13, fontWeight: 500,
      border: `1.5px solid ${active ? TEAL : BORDER}`,
      background: active ? TEAL_DIM : 'transparent',
      color: active ? TEAL : MUTED,
      cursor: 'pointer', transition: 'all 0.15s ease',
      display: 'flex', alignItems: 'center', gap: 5,
    }}>
      {icon && <span>{icon}</span>}
      {label}
      {active && <Check size={11} />}
    </button>
  );
}

/* â”€â”€â”€ selectable card â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */
function CardOpt({ icon, label, sub, active, onClick }: { icon: string; label: string; sub: string; active: boolean; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} style={{
      flex: 1, padding: '16px 12px', borderRadius: 12, textAlign: 'center',
      border: `2px solid ${active ? TEAL : BORDER}`,
      background: active ? TEAL_DIM : 'transparent',
      cursor: 'pointer', transition: 'all 0.15s ease',
      transform: active ? 'scale(1.02)' : 'scale(1)',
    }}>
      <div style={{ fontSize: 26, marginBottom: 6 }}>{icon}</div>
      <div style={{ color: active ? TEAL : TEXT, fontWeight: 600, fontSize: 15 }}>{label}</div>
      <div style={{ color: MUTED, fontSize: 12, marginTop: 2 }}>{sub}</div>
      {active && (
        <div style={{ marginTop: 6, display: 'flex', justifyContent: 'center' }}>
          <Check size={13} color={TEAL} />
        </div>
      )}
    </button>
  );
}

/* â”€â”€â”€ education tile â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */
function EduTile({ label, sub, active, onClick }: { label: string; sub: string; active: boolean; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} style={{
      padding: '10px 14px', borderRadius: 10, textAlign: 'left',
      border: `2px solid ${active ? TEAL : BORDER}`,
      background: active ? TEAL_DIM : 'transparent',
      cursor: 'pointer', transition: 'all 0.15s ease',
      transform: active ? 'scale(1.02)' : 'scale(1)',
    }}>
      <div style={{ color: active ? TEAL : TEXT, fontWeight: 600, fontSize: 14 }}>{label}</div>
      <div style={{ color: MUTED, fontSize: 11, marginTop: 1 }}>{sub}</div>
    </button>
  );
}

/* â”€â”€â”€ input field â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */
function Input({ label, ...props }: { label: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div>
      <label style={{ color: MUTED, fontSize: 12, fontWeight: 500, display: 'block', marginBottom: 6 }}>{label}</label>
      <input {...props} style={{
        width: '100%', background: BG, border: `1.5px solid ${BORDER}`,
        borderRadius: 8, padding: '10px 14px', color: TEXT, fontSize: 14,
        outline: 'none', boxSizing: 'border-box',
        transition: 'border-color 0.15s', ...props.style,
      }}
      onFocus={e => { e.currentTarget.style.borderColor = TEAL; }}
      onBlur={e => { e.currentTarget.style.borderColor = BORDER; }}
      />
    </div>
  );
}

/* â”€â”€â”€ section label â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */
const SLabel = ({ children }: { children: React.ReactNode }) => (
  <p style={{ color: MUTED, fontSize: 12, fontWeight: 500, marginBottom: 8, marginTop: 0 }}>{children}</p>
);

/* â”€â”€â”€ fade-in wrapper for conditional fields â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */
function FadeIn({ show, children }: { show: boolean; children: React.ReactNode }) {
  return (
    <div style={{
      maxHeight: show ? '500px' : '0',
      opacity: show ? 1 : 0,
      overflow: 'hidden',
      transition: 'max-height 0.35s ease, opacity 0.25s ease',
    }}>
      {children}
    </div>
  );
}

/* â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
   MAIN COMPONENT
â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â• */
type FD = {
  name: string; email: string; password: string;
  educationLevel: string; classGrade: string; group: string; board: string;
  degree: string; semester: string; subjects: string[]; targetExam: string;
  city: string; schoolName: string;
  subjectsTaught: string[]; classesTaught: string[];
  institutionType: string; experienceYears: number | null;
};

export default function Signup() {
  const router = useRouter();
  const [step, setStep]               = useState(1);
  const [stepKey, setStepKey]         = useState(0);
  const [role, setRole]               = useState<'USER' | 'TEACHER'>('USER');
  const [showPw, setShowPw]           = useState(false);
  const [confirmPw, setConfirmPw]     = useState('');
  const [optOpen, setOptOpen]         = useState(false);
  const [loading, setLoading]         = useState(false);
  const [error, setError]             = useState('');
  const [fieldErr, setFieldErr]       = useState<Record<string, string>>({});
  const [showOtp, setShowOtp]         = useState(false);
  const [otp, setOtp]                 = useState('');
  const [userId, setUserId]           = useState('');
  const [otpEmail, setOtpEmail]       = useState('');

  const [fd, setFd] = useState<FD>({
    name: '', email: '', password: '',
    educationLevel: 'matric', classGrade: '9', group: 'science', board: 'Punjab',
    degree: 'bs', semester: '', subjects: [], targetExam: '', city: '', schoolName: '',
    subjectsTaught: [], classesTaught: [], institutionType: 'school', experienceYears: null,
  });

  const set = (k: keyof FD, v: any) => setFd(p => ({ ...p, [k]: v }));

  const toggle = (k: 'subjects' | 'subjectsTaught' | 'classesTaught', v: string) =>
    setFd(p => {
      const arr = p[k] as string[];
      return { ...p, [k]: arr.includes(v) ? arr.filter(x => x !== v) : [...arr, v] };
    });

  /* â”€â”€ step 1 validation â”€â”€ */
  const goToStep2 = (e: React.FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (!fd.name.trim())        errs.name = 'Name is required';
    if (!fd.email.includes('@')) errs.email = 'Valid email required';
    if (fd.password.length < 6) errs.password = 'Minimum 6 characters';
    if (fd.password !== confirmPw) errs.confirm = 'Passwords do not match';
    if (Object.keys(errs).length) { setFieldErr(errs); return; }
    setFieldErr({});
    setStep(2);
    setStepKey(k => k + 1);
  };

  /* â”€â”€ final submit â”€â”€ */
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (role === 'TEACHER' && fd.subjectsTaught.length === 0) errs.subjectsTaught = 'Select at least one subject';
    if (role === 'TEACHER' && fd.classesTaught.length === 0)  errs.classesTaught  = 'Select at least one class';
    if (Object.keys(errs).length) { setFieldErr(errs); return; }
    setFieldErr({}); setError(''); setLoading(true);
    try {
      const payload: any = {
        name: fd.name, email: fd.email, password: fd.password, role,
        ...(role === 'USER' ? {
          educationLevel: fd.educationLevel, classGrade: fd.classGrade || null,
          group: fd.group || null, board: fd.educationLevel === 'o_level' ? 'cambridge' : fd.board.toLowerCase(),
          degree: fd.degree || null, semester: fd.semester || null,
          subjects: fd.subjects, targetExam: fd.targetExam || null,
          city: fd.city || null, schoolName: fd.schoolName || null,
        } : {
          subjectsTaught: fd.subjectsTaught, classesTaught: fd.classesTaught,
          board: fd.board.toLowerCase(), institutionType: fd.institutionType,
          schoolName: fd.schoolName || null, city: fd.city || null,
          experienceYears: fd.experienceYears ?? null,
        }),
      };
      const res = await api.register(payload);
      setUserId(res.user.id);
      setOtpEmail(fd.email);
      setShowOtp(true);
      if (role === 'USER') {
        const levelMap: Record<string, string> = { matric: 'matric', fsc: 'fsc' };
        const boardMap: Record<string, string> = { punjab: 'Punjab Board', federal: 'Federal Board', sindh: 'Sindh Board', kpk: 'KPK Board' };
        const boardVal = fd.educationLevel === 'o_level' ? 'Cambridge' : (boardMap[fd.board.toLowerCase()] || fd.board);
        localStorage.setItem('ustaad_student_info', JSON.stringify({
          level: levelMap[fd.educationLevel] || 'matric',
          grade: parseInt(fd.classGrade) || 9,
          group: fd.group || 'science',
          board: boardVal,
        }));
      }
    } catch (err: any) {
      setError(err.message || 'Registration failed. Please try again.');
    } finally { setLoading(false); }
  };

  /* â”€â”€ OTP â”€â”€ */
  const verifyOtp = async () => {
    setError(''); setLoading(true);
    try {
      await api.verifyEmail(userId, otp);
      router.push('/login?verified=1');
    } catch (err: any) { setError(err.message || 'Invalid OTP'); }
    finally { setLoading(false); }
  };

  const resendOtp = async () => {
    setLoading(true);
    try { await api.resendOtp(userId); }
    catch (err: any) { setError(err.message || 'Failed to resend'); }
    finally { setLoading(false); }
  };

  /* â”€â”€ helpers â”€â”€ */
  const ErrMsg = ({ k }: { k: string }) => fieldErr[k]
    ? <p style={{ color: ERR, fontSize: 11, marginTop: 4 }}>{fieldErr[k]}</p>
    : null;

  /* â”€â”€ board options for student â”€â”€ */
  const studentBoards = fd.educationLevel === 'o_level' ? ['Cambridge'] : BOARDS_PKG;

  /* â•â•â• RENDER â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â• */
  return (
    <div style={{ minHeight: '100vh', background: BG, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }}
      className={spaceGrotesk.variable} >
      <style>{`
        * { font-family: var(--font-space-grotesk, 'Space Grotesk', sans-serif); }
        ::placeholder { color: ${MUTED}; }
        @keyframes slideIn { from { opacity: 0; transform: translateX(28px); } to { opacity: 1; transform: translateX(0); } }
        @keyframes fadeUp  { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
        .slide-in { animation: slideIn 0.32s cubic-bezier(.25,.8,.25,1) both; }
        .fade-up  { animation: fadeUp  0.28s ease both; }
        select { background: ${BG}; color: ${TEXT}; border: 1.5px solid ${BORDER}; border-radius: 8px; padding: 10px 14px; font-size: 14px; outline: none; width: 100%; }
        select:focus { border-color: ${TEAL}; }
        input[type=number]::-webkit-outer-spin-button,
        input[type=number]::-webkit-inner-spin-button { -webkit-appearance: none; }
      `}</style>

      <div style={{ width: '100%', maxWidth: 520, background: SURFACE, borderRadius: 20, padding: '36px 40px', border: `1px solid ${BORDER}` }}>

        {/* Logo */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 28 }}>
          <div style={{ background: TEAL_DIM, border: `1px solid ${TEAL}`, borderRadius: 10, padding: 8, display: 'flex' }}>
            <GraduationCap size={20} color={TEAL} />
          </div>
          <span style={{ color: TEXT, fontWeight: 700, fontSize: 16 }}>AI Teacher Assistant</span>
        </div>

        {/* Step indicator */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 0, marginBottom: 28 }}>
          {[1, 2].map((n, i) => (
            <div key={n} style={{ display: 'flex', alignItems: 'center', flex: i === 0 ? 0 : 1 }}>
              {i === 1 && <div style={{ flex: 1, height: 1, background: step >= 2 ? TEAL : BORDER, transition: 'background 0.4s' }} />}
              <div style={{
                width: 30, height: 30, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center',
                background: step >= n ? TEAL : 'transparent',
                border: `2px solid ${step >= n ? TEAL : BORDER}`,
                color: step >= n ? '#0F1117' : MUTED, fontWeight: 700, fontSize: 13,
                transition: 'all 0.3s ease', flexShrink: 0,
              }}>
                {step > n ? <Check size={14} /> : n}
              </div>
            </div>
          ))}
        </div>

        {/* Global error */}
        {error && !showOtp && (
          <div style={{ background: 'rgba(255,91,91,0.1)', border: `1px solid ${ERR}`, borderRadius: 8, padding: '10px 14px', color: ERR, fontSize: 13, marginBottom: 20 }}>
            {error}
          </div>
        )}

        {/* â•â•â•â•â•â•â•â•â•â•â•â•â•â• STEP 1 â•â•â•â•â•â•â•â•â•â•â•â•â•â• */}
        {step === 1 && (
          <form onSubmit={goToStep2} className="fade-up">
            <h1 style={{ color: TEXT, fontSize: 22, fontWeight: 700, marginBottom: 4 }}>Create Account</h1>
            <p style={{ color: MUTED, fontSize: 13, marginBottom: 24 }}>Step 1 of 2 â€” Account details</p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div>
                <Input label="Full Name" type="text" placeholder="Ahmed Ali" value={fd.name} onChange={e => set('name', e.target.value)} required />
                <ErrMsg k="name" />
              </div>
              <div>
                <Input label="Email Address" type="email" placeholder="ahmed@school.com" value={fd.email} onChange={e => set('email', e.target.value)} required />
                <ErrMsg k="email" />
              </div>
              <div>
                <label style={{ color: MUTED, fontSize: 12, fontWeight: 500, display: 'block', marginBottom: 6 }}>Password</label>
                <div style={{ position: 'relative' }}>
                  <input type={showPw ? 'text' : 'password'} placeholder="Min. 6 characters" value={fd.password}
                    onChange={e => set('password', e.target.value)}
                    style={{ width: '100%', background: BG, border: `1.5px solid ${BORDER}`, borderRadius: 8, padding: '10px 40px 10px 14px', color: TEXT, fontSize: 14, outline: 'none', boxSizing: 'border-box' }}
                    onFocus={e => e.currentTarget.style.borderColor = TEAL}
                    onBlur={e => e.currentTarget.style.borderColor = BORDER}
                  />
                  <button type="button" onClick={() => setShowPw(!showPw)}
                    style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: MUTED, display: 'flex' }}>
                    {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
                <ErrMsg k="password" />
              </div>
              <div>
                <Input label="Confirm Password" type="password" placeholder="Repeat password" value={confirmPw} onChange={e => setConfirmPw(e.target.value)} required />
                <ErrMsg k="confirm" />
              </div>

              {/* Role toggle */}
              <div>
                <SLabel>I am a...</SLabel>
                <div style={{ display: 'flex', gap: 12 }}>
                  <CardOpt icon="ðŸŽ“" label="Student" sub="Practice & Learn" active={role === 'USER'} onClick={() => setRole('USER')} />
                  <CardOpt icon="ðŸ‘¨â€ðŸ«" label="Teacher" sub="Create Exams" active={role === 'TEACHER'} onClick={() => setRole('TEACHER')} />
                </div>
              </div>

              <button type="submit" style={{ width: '100%', background: TEAL, color: '#0F1117', border: 'none', borderRadius: 10, padding: '13px 0', fontWeight: 700, fontSize: 15, cursor: 'pointer', transition: 'opacity 0.15s', marginTop: 4 }}
                onMouseOver={e => e.currentTarget.style.opacity = '0.9'} onMouseOut={e => e.currentTarget.style.opacity = '1'}>
                Continue â†’
              </button>

              <p style={{ textAlign: 'center', color: MUTED, fontSize: 13 }}>
                Already have an account?{' '}
                <Link href="/login" style={{ color: TEAL, textDecoration: 'none', fontWeight: 600 }}>Sign in</Link>
              </p>
            </div>
          </form>
        )}

        {/* â•â•â•â•â•â•â•â•â•â•â•â•â•â• STEP 2 â€” STUDENT â•â•â•â•â•â•â•â•â•â•â•â•â•â• */}
        {step === 2 && role === 'USER' && (
          <form key={`s2u-${stepKey}`} onSubmit={handleSubmit} className="slide-in">
            <h1 style={{ color: TEXT, fontSize: 22, fontWeight: 700, marginBottom: 4 }}>Tell us about your studies</h1>
            <p style={{ color: MUTED, fontSize: 13, marginBottom: 24 }}>This helps Ustaad personalize your experience</p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
              {/* Education level tiles */}
              <div>
                <SLabel>Education Level</SLabel>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
                  {[
                    { v: 'matric',       l: 'Matric',       s: 'Grade 9â€“10'  },
                    { v: 'fsc',          l: 'FSc / FA',     s: 'Grade 11â€“12' },
                    { v: 'o_level',      l: 'O-Level',      s: 'Cambridge'   },
                    { v: 'graduation',   l: 'Graduation',   s: 'BS / MBBS'   },
                    { v: 'self_learner', l: 'Self-Learner', s: 'Any topic'   },
                  ].map(o => (
                    <EduTile key={o.v} label={o.l} sub={o.s} active={fd.educationLevel === o.v} onClick={() => { set('educationLevel', o.v); set('classGrade', o.v === 'fsc' ? '11' : '9'); set('group', ''); }} />
                  ))}
                </div>
              </div>

              {/* Matric conditional */}
              <FadeIn show={fd.educationLevel === 'matric'}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 14, paddingTop: 4 }}>
                  <div>
                    <SLabel>Class</SLabel>
                    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                      {['9','10'].map(c => <Pill key={c} label={`Grade ${c}`} active={fd.classGrade === c} onClick={() => set('classGrade', c)} />)}
                    </div>
                  </div>
                  <div>
                    <SLabel>Group</SLabel>
                    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                      {[{v:'science',l:'Science'},{v:'arts',l:'Arts'}].map(g => <Pill key={g.v} label={g.l} active={fd.group === g.v} onClick={() => set('group', g.v)} />)}
                    </div>
                  </div>
                  <div>
                    <SLabel>Board</SLabel>
                    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                      {BOARDS_PKG.map(b => <Pill key={b} label={b} active={fd.board === b} onClick={() => set('board', b)} />)}
                    </div>
                  </div>
                </div>
              </FadeIn>

              {/* FSc conditional */}
              <FadeIn show={fd.educationLevel === 'fsc'}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 14, paddingTop: 4 }}>
                  <div>
                    <SLabel>Class</SLabel>
                    <div style={{ display: 'flex', gap: 8 }}>
                      {['11','12'].map(c => <Pill key={c} label={`Grade ${c}`} active={fd.classGrade === c} onClick={() => set('classGrade', c)} />)}
                    </div>
                  </div>
                  <div>
                    <SLabel>Group</SLabel>
                    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                      {[{v:'pre_medical',l:'Pre-Medical',i:'ðŸ©º'},{v:'pre_engineering',l:'Pre-Engineering',i:'âš™ï¸'},{v:'ics',l:'ICS',i:'ðŸ’»'},{v:'icom',l:'I.Com',i:'ðŸ“Š'}]
                        .map(g => <Pill key={g.v} label={g.l} icon={g.i} active={fd.group === g.v} onClick={() => set('group', g.v)} />)}
                    </div>
                  </div>
                  <div>
                    <SLabel>Board</SLabel>
                    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                      {BOARDS_PKG.map(b => <Pill key={b} label={b} active={fd.board === b} onClick={() => set('board', b)} />)}
                    </div>
                  </div>
                </div>
              </FadeIn>

              {/* O-Level conditional */}
              <FadeIn show={fd.educationLevel === 'o_level'}>
                <div style={{ paddingTop: 4 }}>
                  <SLabel>Board</SLabel>
                  <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, background: TEAL_DIM, border: `1.5px solid ${TEAL}`, borderRadius: 999, padding: '6px 14px', color: TEAL, fontSize: 13 }}>
                    Cambridge <Check size={12} />
                  </div>
                </div>
              </FadeIn>

              {/* Graduation conditional */}
              <FadeIn show={fd.educationLevel === 'graduation'}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 14, paddingTop: 4 }}>
                  <div>
                    <SLabel>Degree</SLabel>
                    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                      {['BS','BBA','MBBS','BE','Other'].map(d => <Pill key={d} label={d} active={fd.degree === d.toLowerCase()} onClick={() => set('degree', d.toLowerCase())} />)}
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <div style={{ flex: 1 }}>
                      <SLabel>Semester</SLabel>
                      <select value={fd.semester} onChange={e => set('semester', e.target.value)}>
                        <option value="">Select semester</option>
                        {Array.from({length:8},(_,i)=>`${i+1}`).map(s=><option key={s} value={s}>{s}{s==='1'?'st':s==='2'?'nd':s==='3'?'rd':'th'} Semester</option>)}
                      </select>
                    </div>
                    {!fd.semester && <button type="button" onClick={() => set('semester','skip')} style={{ color: MUTED, fontSize: 12, background: 'none', border: 'none', cursor: 'pointer', whiteSpace: 'nowrap', marginTop: 18 }}>Skip for now</button>}
                  </div>
                </div>
              </FadeIn>

              {/* Self-learner conditional */}
              <FadeIn show={fd.educationLevel === 'self_learner'}>
                <div style={{ paddingTop: 4 }}>
                  <SLabel>Subjects you want to study</SLabel>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                    {SUBJECTS_ALL.slice(0,10).map(s => <Pill key={s} label={s} active={fd.subjects.includes(s)} onClick={() => toggle('subjects', s)} />)}
                  </div>
                </div>
              </FadeIn>

              {/* Optional section */}
              <div>
                <button type="button" onClick={() => setOptOpen(!optOpen)} style={{ color: TEAL, fontSize: 13, fontWeight: 600, background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}>
                  {optOpen ? 'âˆ’ Hide details' : '+ Add more details (optional)'}
                </button>
                <FadeIn show={optOpen}>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 14, paddingTop: 12 }}>
                    <div>
                      <SLabel>Target Exam</SLabel>
                      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                        {['MDCAT','ECAT','CSS/PMS','NTS','None'].map(t => <Pill key={t} label={t} active={fd.targetExam === t.toLowerCase()} onClick={() => set('targetExam', t.toLowerCase())} />)}
                      </div>
                    </div>
                    <Input label="City" type="text" placeholder="Lahore" value={fd.city} onChange={e => set('city', e.target.value)} />
                    <Input label="School / College Name" type="text" placeholder="Punjab College, Lahore" value={fd.schoolName} onChange={e => set('schoolName', e.target.value)} />
                  </div>
                </FadeIn>
              </div>

              {/* Submit + back */}
              <div style={{ display: 'flex', gap: 12, marginTop: 4 }}>
                <button type="button" onClick={() => { setStep(1); setStepKey(k => k + 1); }}
                  style={{ flex: 1, background: 'transparent', border: `1.5px solid ${BORDER}`, borderRadius: 10, padding: '12px 0', color: MUTED, fontWeight: 600, fontSize: 14, cursor: 'pointer' }}>
                  â† Back
                </button>
                <button type="submit" disabled={loading}
                  style={{ flex: 2, background: TEAL, color: '#0F1117', border: 'none', borderRadius: 10, padding: '12px 0', fontWeight: 700, fontSize: 15, cursor: loading ? 'not-allowed' : 'pointer', opacity: loading ? 0.7 : 1, transition: 'opacity 0.15s' }}>
                  {loading ? 'Creating Accountâ€¦' : 'Create Account â†’'}
                </button>
              </div>
            </div>
          </form>
        )}

        {/* â•â•â•â•â•â•â•â•â•â•â•â•â•â• STEP 2 â€” TEACHER â•â•â•â•â•â•â•â•â•â•â•â•â•â• */}
        {step === 2 && role === 'TEACHER' && (
          <form key={`s2t-${stepKey}`} onSubmit={handleSubmit} className="slide-in">
            <h1 style={{ color: TEXT, fontSize: 22, fontWeight: 700, marginBottom: 4 }}>Tell us about your teaching</h1>
            <p style={{ color: MUTED, fontSize: 13, marginBottom: 24 }}>We'll personalize your dashboard based on what you teach</p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
              {/* Subjects taught */}
              <div>
                <SLabel>Subjects You Teach</SLabel>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                  {SUBJECTS_ALL.map(s => <Pill key={s} label={s} active={fd.subjectsTaught.includes(s)} onClick={() => toggle('subjectsTaught', s)} />)}
                </div>
                <ErrMsg k="subjectsTaught" />
              </div>

              {/* Classes taught */}
              <div>
                <SLabel>Classes You Teach</SLabel>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  {CLASSES_ALL.map(c => <Pill key={c} label={`Grade ${c}`} active={fd.classesTaught.includes(c)} onClick={() => toggle('classesTaught', c)} />)}
                </div>
                <ErrMsg k="classesTaught" />
              </div>

              {/* Board */}
              <div>
                <SLabel>Board</SLabel>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  {ALL_BOARDS.map(b => <Pill key={b} label={b} active={fd.board === b} onClick={() => set('board', b)} />)}
                </div>
              </div>

              {/* Institution type */}
              <div>
                <SLabel>Institution Type</SLabel>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 8 }}>
                  {[{v:'school',i:'ðŸ«',l:'School'},{v:'college',i:'ðŸŽ“',l:'College'},{v:'academy',i:'ðŸ“š',l:'Academy'},{v:'tutor',i:'ðŸ‘¤',l:'Private Tutor'}]
                    .map(inst => (
                    <button key={inst.v} type="button" onClick={() => set('institutionType', inst.v)} style={{
                      padding: '12px 6px', borderRadius: 10, textAlign: 'center',
                      border: `2px solid ${fd.institutionType === inst.v ? TEAL : BORDER}`,
                      background: fd.institutionType === inst.v ? TEAL_DIM : 'transparent',
                      cursor: 'pointer', transition: 'all 0.15s',
                    }}>
                      <div style={{ fontSize: 20, marginBottom: 4 }}>{inst.i}</div>
                      <div style={{ color: fd.institutionType === inst.v ? TEAL : MUTED, fontSize: 11, fontWeight: 600 }}>{inst.l}</div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Optional section */}
              <div>
                <button type="button" onClick={() => setOptOpen(!optOpen)} style={{ color: TEAL, fontSize: 13, fontWeight: 600, background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}>
                  {optOpen ? 'âˆ’ Hide details' : '+ Add more details (optional)'}
                </button>
                <FadeIn show={optOpen}>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 14, paddingTop: 12 }}>
                    <Input label="School / College Name" type="text" placeholder="Punjab College, Lahore" value={fd.schoolName} onChange={e => set('schoolName', e.target.value)} />
                    <Input label="City" type="text" placeholder="Lahore" value={fd.city} onChange={e => set('city', e.target.value)} />
                    <div>
                      <label style={{ color: MUTED, fontSize: 12, fontWeight: 500, display: 'block', marginBottom: 6 }}>Years of Experience (optional)</label>
                      <input type="number" min={0} max={50} value={fd.experienceYears ?? ''} placeholder="e.g. 5"
                        onChange={e => set('experienceYears', e.target.value ? Number(e.target.value) : null)}
                        style={{ width: '100%', background: BG, border: `1.5px solid ${BORDER}`, borderRadius: 8, padding: '10px 14px', color: TEXT, fontSize: 14, outline: 'none', boxSizing: 'border-box' }}
                        onFocus={e => e.currentTarget.style.borderColor = TEAL}
                        onBlur={e => e.currentTarget.style.borderColor = BORDER}
                      />
                    </div>
                  </div>
                </FadeIn>
              </div>

              {/* Submit + back */}
              <div style={{ display: 'flex', gap: 12, marginTop: 4 }}>
                <button type="button" onClick={() => { setStep(1); setStepKey(k => k + 1); }}
                  style={{ flex: 1, background: 'transparent', border: `1.5px solid ${BORDER}`, borderRadius: 10, padding: '12px 0', color: MUTED, fontWeight: 600, fontSize: 14, cursor: 'pointer' }}>
                  â† Back
                </button>
                <button type="submit" disabled={loading}
                  style={{ flex: 2, background: TEAL, color: '#0F1117', border: 'none', borderRadius: 10, padding: '12px 0', fontWeight: 700, fontSize: 15, cursor: loading ? 'not-allowed' : 'pointer', opacity: loading ? 0.7 : 1 }}>
                  {loading ? 'Creating Accountâ€¦' : 'Create Account â†’'}
                </button>
              </div>
            </div>
          </form>
        )}

      </div>

      {/* â•â•â•â•â•â•â•â•â•â•â•â•â•â• OTP MODAL â•â•â•â•â•â•â•â•â•â•â•â•â•â• */}
      {showOtp && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.75)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16, zIndex: 50 }}>
          <div className="fade-up" style={{ background: SURFACE, border: `1px solid ${BORDER}`, borderRadius: 20, padding: '36px 40px', width: '100%', maxWidth: 420 }}>
            <div style={{ width: 48, height: 48, borderRadius: '50%', background: TEAL_DIM, border: `2px solid ${TEAL}`, display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 16 }}>
              <BookOpen size={22} color={TEAL} />
            </div>
            <h2 style={{ color: TEXT, fontSize: 20, fontWeight: 700, marginBottom: 6 }}>Verify Your Email</h2>
            <p style={{ color: MUTED, fontSize: 13, marginBottom: 24 }}>We sent a 6-digit code to <strong style={{ color: TEXT }}>{otpEmail}</strong></p>

            {error && <div style={{ background: 'rgba(255,91,91,0.1)', border: `1px solid ${ERR}`, borderRadius: 8, padding: '10px 14px', color: ERR, fontSize: 13, marginBottom: 16 }}>{error}</div>}

            <input type="text" value={otp} onChange={e => setOtp(e.target.value.replace(/\D/g,''))} maxLength={6} placeholder="000000"
              style={{ width: '100%', background: BG, border: `2px solid ${otp.length === 6 ? TEAL : BORDER}`, borderRadius: 10, padding: '14px 0', fontSize: 28, letterSpacing: '0.5em', textAlign: 'center', color: TEXT, outline: 'none', boxSizing: 'border-box', transition: 'border-color 0.2s' }}
            />

            <button onClick={verifyOtp} disabled={loading || otp.length !== 6}
              style={{ width: '100%', background: otp.length === 6 ? TEAL : BORDER, color: otp.length === 6 ? '#0F1117' : MUTED, border: 'none', borderRadius: 10, padding: '13px 0', fontWeight: 700, fontSize: 15, cursor: otp.length === 6 ? 'pointer' : 'not-allowed', marginTop: 16, marginBottom: 10, transition: 'all 0.2s' }}>
              {loading ? 'Verifyingâ€¦' : 'Verify & Continue'}
            </button>
            <button onClick={resendOtp} disabled={loading}
              style={{ width: '100%', background: 'transparent', border: `1.5px solid ${BORDER}`, borderRadius: 10, padding: '11px 0', color: MUTED, fontSize: 14, cursor: 'pointer' }}>
              Resend OTP
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
