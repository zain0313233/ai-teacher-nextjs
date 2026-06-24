'use client';

import { useEffect, useState } from 'react';
import { BookOpen } from 'lucide-react';
import { api } from '@/lib/api';

const TEAL = '#00C9A7';
const BORDER = '#2A3050';
const MUTED = '#7B86A0';
const TEXT = '#E8ECF4';
const ERR = '#FF5B5B';
const RESEND_COOLDOWN_SEC = 60;

interface EmailVerificationFormProps {
  userId: string;
  email: string;
  onVerified?: () => void;
  compact?: boolean;
}

export default function EmailVerificationForm({
  userId,
  email,
  onVerified,
  compact = false,
}: EmailVerificationFormProps) {
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [cooldown, setCooldown] = useState(0);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setInterval(() => {
      setCooldown((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [cooldown]);

  const verifyOtp = async () => {
    setError('');
    setSuccess('');
    setLoading(true);
    try {
      await api.verifyEmail(userId, otp);
      sessionStorage.removeItem('pendingVerification');
      setSuccess('Email verified! You can sign in now.');
      onVerified?.();
    } catch (err: any) {
      setError(err.message || 'Invalid OTP');
    } finally {
      setLoading(false);
    }
  };

  const resendOtp = async () => {
    if (cooldown > 0) return;
    setError('');
    setSuccess('');
    setLoading(true);
    try {
      await api.resendOtp(userId);
      setSuccess('A new code was sent to your email.');
      setCooldown(RESEND_COOLDOWN_SEC);
    } catch (err: any) {
      setError(err.message || 'Failed to resend code');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={compact ? '' : 'fade-up'} style={compact ? undefined : { width: '100%' }}>
      {!compact && (
        <>
          <div
            style={{
              width: 48,
              height: 48,
              borderRadius: '50%',
              background: 'rgba(0,201,167,0.12)',
              border: `2px solid ${TEAL}`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: 16,
            }}
          >
            <BookOpen size={22} color={TEAL} />
          </div>
          <h2 style={{ color: TEXT, fontSize: 20, fontWeight: 700, marginBottom: 6 }}>
            Verify Your Email
          </h2>
        </>
      )}
      <p style={{ color: MUTED, fontSize: 13, marginBottom: 20 }}>
        Enter the 6-digit code sent to <strong style={{ color: TEXT }}>{email}</strong>
      </p>

      {error && (
        <div
          style={{
            background: 'rgba(255,91,91,0.1)',
            border: `1px solid ${ERR}`,
            borderRadius: 8,
            padding: '10px 14px',
            color: ERR,
            fontSize: 13,
            marginBottom: 16,
          }}
        >
          {error}
        </div>
      )}
      {success && (
        <div
          style={{
            background: 'rgba(0,201,167,0.1)',
            border: `1px solid ${TEAL}`,
            borderRadius: 8,
            padding: '10px 14px',
            color: TEAL,
            fontSize: 13,
            marginBottom: 16,
          }}
        >
          {success}
        </div>
      )}

      <input
        type="text"
        inputMode="numeric"
        autoComplete="one-time-code"
        value={otp}
        onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
        maxLength={6}
        placeholder="000000"
        style={{
          width: '100%',
          background: '#0F1117',
          border: `2px solid ${otp.length === 6 ? TEAL : BORDER}`,
          borderRadius: 10,
          padding: '14px 0',
          fontSize: 28,
          letterSpacing: '0.5em',
          textAlign: 'center',
          color: TEXT,
          outline: 'none',
          boxSizing: 'border-box',
          transition: 'border-color 0.2s',
        }}
      />

      <button
        type="button"
        onClick={verifyOtp}
        disabled={loading || otp.length !== 6}
        style={{
          width: '100%',
          background: otp.length === 6 ? TEAL : BORDER,
          color: otp.length === 6 ? '#0F1117' : MUTED,
          border: 'none',
          borderRadius: 10,
          padding: '13px 0',
          fontWeight: 700,
          fontSize: 15,
          cursor: otp.length === 6 ? 'pointer' : 'not-allowed',
          marginTop: 16,
          marginBottom: 10,
          transition: 'all 0.2s',
          opacity: loading ? 0.7 : 1,
        }}
      >
        {loading ? 'Verifying…' : 'Verify Email'}
      </button>
      <button
        type="button"
        onClick={resendOtp}
        disabled={loading || cooldown > 0}
        style={{
          width: '100%',
          background: 'transparent',
          border: `1.5px solid ${BORDER}`,
          borderRadius: 10,
          padding: '11px 0',
          color: MUTED,
          fontSize: 14,
          cursor: cooldown > 0 ? 'not-allowed' : 'pointer',
          opacity: cooldown > 0 ? 0.6 : 1,
        }}
      >
        {cooldown > 0 ? `Resend code in ${cooldown}s` : 'Resend code'}
      </button>
    </div>
  );
}
