'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { GraduationCap, Eye, EyeOff, Loader2 } from 'lucide-react';
import { useEffect, useState, Suspense } from 'react';
import { api } from '@/lib/api';
import { ApiRequestError } from '@/lib/auth-errors';

type TokenState = 'loading' | 'valid' | 'expired' | 'invalid' | 'missing';

function ResetPasswordForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get('token');

  const [tokenState, setTokenState] = useState<TokenState>('loading');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    if (!token) {
      setTokenState('missing');
      return;
    }

    let cancelled = false;

    (async () => {
      try {
        const res = await api.getResetTokenStatus(token);
        if (cancelled) return;
        if (res.valid) {
          setTokenState('valid');
        } else if (res.reason === 'EXPIRED') {
          setTokenState('expired');
        } else {
          setTokenState('invalid');
        }
      } catch {
        if (!cancelled) setTokenState('invalid');
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [token]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!token) {
      setError('Invalid reset link');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }

    setLoading(true);

    try {
      await api.resetPassword(token, password);
      setSuccess(true);
      setTimeout(() => router.push('/login?reset=1'), 2000);
    } catch (err: unknown) {
      if (err instanceof ApiRequestError) {
        if (err.code === 'RESET_TOKEN_EXPIRED') {
          setTokenState('expired');
          return;
        }
        if (err.code === 'RESET_TOKEN_INVALID') {
          setTokenState('invalid');
          return;
        }
      }
      setError(err instanceof Error ? err.message : 'Failed to reset password');
    } finally {
      setLoading(false);
    }
  };

  const shell = (children: React.ReactNode) => (
    <div
      className="min-h-screen flex items-center justify-center p-4"
      style={{ background: '#0F1117' }}
    >
      <div className="w-full max-w-md">
        <div className="flex items-center gap-2 mb-8">
          <div
            className="w-9 h-9 rounded-lg flex items-center justify-center"
            style={{ background: '#00C9A7' }}
          >
            <GraduationCap className="w-5 h-5 text-white" />
          </div>
          <span className="text-white font-semibold text-lg">AI Teacher Assistant</span>
        </div>

        <div
          className="rounded-2xl p-8"
          style={{ background: '#1A1F2E', border: '1px solid #2A2F3E' }}
        >
          {children}
        </div>
      </div>
    </div>
  );

  if (tokenState === 'loading') {
    return shell(
      <div className="flex flex-col items-center py-8">
        <Loader2 className="w-8 h-8 animate-spin mb-4" style={{ color: '#00C9A7' }} />
        <p style={{ color: '#8B92A5' }}>Checking reset link…</p>
      </div>,
    );
  }

  if (tokenState === 'missing' || tokenState === 'invalid') {
    return shell(
      <>
        <h1 className="text-2xl font-bold text-white mb-2">Invalid reset link</h1>
        <p className="text-sm mb-6" style={{ color: '#8B92A5' }}>
          This password reset link is invalid or has already been used. Request a new link from
          the sign-in page.
        </p>
        <Link
          href="/login"
          className="block w-full py-3 rounded-lg font-semibold text-center text-white"
          style={{ background: '#00C9A7' }}
        >
          Back to sign in
        </Link>
      </>,
    );
  }

  if (tokenState === 'expired') {
    return shell(
      <>
        <h1 className="text-2xl font-bold text-white mb-2">Link expired</h1>
        <p className="text-sm mb-6" style={{ color: '#8B92A5' }}>
          Password reset links expire after 1 hour. Request a new link and try again.
        </p>
        <Link
          href="/login"
          className="block w-full py-3 rounded-lg font-semibold text-center text-white mb-3"
          style={{ background: '#00C9A7' }}
        >
          Request new link
        </Link>
        <p className="text-center text-sm" style={{ color: '#8B92A5' }}>
          Use &quot;Forgot password?&quot; on the sign-in page.
        </p>
      </>,
    );
  }

  if (success) {
    return shell(
      <>
        <h1 className="text-2xl font-bold text-white mb-2">Password updated</h1>
        <p className="text-sm mb-2" style={{ color: '#5eead4' }}>
          Your password has been reset successfully.
        </p>
        <p className="text-sm" style={{ color: '#8B92A5' }}>
          Redirecting you to sign in…
        </p>
      </>,
    );
  }

  return shell(
    <>
      <h1 className="text-2xl font-bold text-white mb-1">Reset password</h1>
      <p className="text-sm mb-8" style={{ color: '#8B92A5' }}>
        Choose a new password for your account
      </p>

      {error && (
        <div
          className="mb-5 p-3 rounded-lg text-sm"
          style={{
            background: 'rgba(239,68,68,0.1)',
            border: '1px solid rgba(239,68,68,0.3)',
            color: '#f87171',
          }}
        >
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label htmlFor="password" className="block text-sm font-medium mb-2" style={{ color: '#CBD5E1' }}>
            New password
          </label>
          <div className="relative">
            <input
              id="password"
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-3 pr-12 rounded-lg text-white placeholder-gray-500 outline-none"
              style={{ background: '#0F1117', border: '1px solid #2A2F3E' }}
              onFocus={(e) => (e.target.style.borderColor = '#00C9A7')}
              onBlur={(e) => (e.target.style.borderColor = '#2A2F3E')}
              placeholder="Min. 6 characters"
              required
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2"
              style={{ color: '#8B92A5' }}
            >
              {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
            </button>
          </div>
        </div>

        <div>
          <label
            htmlFor="confirmPassword"
            className="block text-sm font-medium mb-2"
            style={{ color: '#CBD5E1' }}
          >
            Confirm password
          </label>
          <input
            id="confirmPassword"
            type="password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            className="w-full px-4 py-3 rounded-lg text-white placeholder-gray-500 outline-none"
            style={{ background: '#0F1117', border: '1px solid #2A2F3E' }}
            onFocus={(e) => (e.target.style.borderColor = '#00C9A7')}
            onBlur={(e) => (e.target.style.borderColor = '#2A2F3E')}
            placeholder="Repeat password"
            required
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full py-3 rounded-lg font-semibold text-white transition-opacity disabled:opacity-50"
          style={{ background: '#00C9A7' }}
        >
          {loading ? 'Updating…' : 'Update password'}
        </button>
      </form>

      <div className="mt-6">
        <Link
          href="/login"
          className="block text-center text-sm hover:opacity-80 transition-opacity"
          style={{ color: '#8B92A5' }}
        >
          ← Back to sign in
        </Link>
      </div>
    </>,
  );
}

export default function ResetPassword() {
  return (
    <Suspense
      fallback={
        <div
          className="min-h-screen flex items-center justify-center"
          style={{ background: '#0F1117' }}
        >
          <Loader2 className="w-8 h-8 animate-spin text-teal-400" />
        </div>
      }
    >
      <ResetPasswordForm />
    </Suspense>
  );
}
