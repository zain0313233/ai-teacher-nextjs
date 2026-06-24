'use client';

import Link from 'next/link';
import { Suspense, useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { GraduationCap, Loader2 } from 'lucide-react';
import { api } from '@/lib/api';
import EmailVerificationForm from '@/components/auth/EmailVerificationForm';

function VerifyEmailContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const emailParam = searchParams.get('email') || '';

  const [email, setEmail] = useState(emailParam);
  const [userId, setUserId] = useState('');
  const [lookupLoading, setLookupLoading] = useState(false);
  const [lookupError, setLookupError] = useState('');

  useEffect(() => {
    const pending = sessionStorage.getItem('pendingVerification');
    if (pending) {
      try {
        const parsed = JSON.parse(pending);
        if (parsed.userId) setUserId(parsed.userId);
        if (parsed.email) setEmail(parsed.email);
      } catch {
        // ignore invalid session data
      }
    }
  }, []);

  const lookupVerification = async (e: React.FormEvent) => {
    e.preventDefault();
    setLookupError('');
    setLookupLoading(true);
    try {
      const res = await api.getVerificationStatus(email.trim());
      if (!res.needsVerification) {
        setLookupError('This email is already verified. You can sign in.');
        return;
      }
      if (!res.userId) {
        setLookupError('No pending verification found for this email.');
        return;
      }
      setUserId(res.userId);
      sessionStorage.setItem(
        'pendingVerification',
        JSON.stringify({ userId: res.userId, email: email.trim() }),
      );
    } catch (err: any) {
      setLookupError(err.message || 'Could not find account');
    } finally {
      setLookupLoading(false);
    }
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center p-4"
      style={{ background: '#0F1117' }}
    >
      <div
        className="w-full max-w-md rounded-2xl p-8"
        style={{ background: '#1A1F2E', border: '1px solid #2A2F3E' }}
      >
        <div className="flex items-center gap-2 mb-6">
          <div
            className="w-9 h-9 rounded-lg flex items-center justify-center"
            style={{ background: '#00C9A7' }}
          >
            <GraduationCap className="w-5 h-5 text-white" />
          </div>
          <span className="text-white font-semibold text-lg">AI Teacher Assistant</span>
        </div>

        {!userId ? (
          <>
            <h1 className="text-2xl font-bold text-white mb-2">Verify your email</h1>
            <p className="text-sm mb-6" style={{ color: '#8B92A5' }}>
              Enter the email you used to sign up. We&apos;ll send you to the code entry step.
            </p>
            {lookupError && (
              <div
                className="mb-4 p-3 rounded-lg text-sm"
                style={{
                  background: 'rgba(239,68,68,0.1)',
                  border: '1px solid rgba(239,68,68,0.3)',
                  color: '#f87171',
                }}
              >
                {lookupError}
              </div>
            )}
            <form onSubmit={lookupVerification} className="space-y-4">
              <div>
                <label htmlFor="email" className="block text-sm font-medium mb-2 text-slate-300">
                  Email address
                </label>
                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="w-full px-4 py-3 rounded-lg text-white outline-none"
                  style={{ background: '#0F1117', border: '1px solid #2A2F3E' }}
                  placeholder="you@example.com"
                />
              </div>
              <button
                type="submit"
                disabled={lookupLoading}
                className="w-full py-3 rounded-lg font-semibold text-white disabled:opacity-50"
                style={{ background: '#00C9A7' }}
              >
                {lookupLoading ? 'Checking…' : 'Continue'}
              </button>
            </form>
          </>
        ) : (
          <EmailVerificationForm
            userId={userId}
            email={email}
            onVerified={() => router.push('/login?verified=1')}
          />
        )}

        <p className="mt-6 text-center text-sm" style={{ color: '#8B92A5' }}>
          <Link href="/login" className="font-medium" style={{ color: '#00C9A7' }}>
            Back to sign in
          </Link>
        </p>
      </div>
    </div>
  );
}

export default function VerifyEmailPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center" style={{ background: '#0F1117' }}>
          <Loader2 className="w-8 h-8 animate-spin text-teal-400" />
        </div>
      }
    >
      <VerifyEmailContent />
    </Suspense>
  );
}
