'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { GraduationCap, Eye, EyeOff } from 'lucide-react';
import { useState } from 'react';
import { api } from '@/lib/api';

export default function Login() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showForgotPassword, setShowForgotPassword] = useState(false);
  const [forgotEmail, setForgotEmail] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await api.login(email, password);
      
      // Role-based redirect
      const userRole = response.user?.role || response.role;
      
      if (userRole === 'ADMIN') {
        router.push('/admin/dashboard');
      } else if (userRole === 'TEACHER') {
        router.push('/teacher');
      } else {
        router.push('/dashboard'); // USER/Student
      }
    } catch (err: any) {
      setError(err.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async () => {
    setError('');
    setLoading(true);

    try {
      await api.forgotPassword(forgotEmail);
      alert('Password reset link sent to your email!');
      setShowForgotPassword(false);
    } catch (err: any) {
      setError(err.message || 'Failed to send reset link');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div
        className="min-h-screen flex items-center justify-center p-4"
        style={{ background: '#0F1117' }}
      >
        <div className="w-full max-w-md">
          {/* Logo */}
          <div className="flex items-center gap-2 mb-8">
            <div className="w-9 h-9 rounded-lg flex items-center justify-center" style={{ background: '#00C9A7' }}>
              <GraduationCap className="w-5 h-5 text-white" />
            </div>
            <span className="text-white font-semibold text-lg">AI Teacher Assistant</span>
          </div>

          <div className="rounded-2xl p-8" style={{ background: '#1A1F2E', border: '1px solid #2A2F3E' }}>
            <h1 className="text-2xl font-bold text-white mb-1">Welcome Back</h1>
            <p className="text-sm mb-8" style={{ color: '#8B92A5' }}>Sign in to your account</p>

            {error && (
              <div className="mb-5 p-3 rounded-lg text-sm" style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)', color: '#f87171' }}>
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label htmlFor="email" className="block text-sm font-medium mb-2" style={{ color: '#CBD5E1' }}>
                  Email Address
                </label>
                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-4 py-3 rounded-lg text-white placeholder-gray-500 outline-none transition-colors"
                  style={{ background: '#0F1117', border: '1px solid #2A2F3E' }}
                  onFocus={(e) => e.target.style.borderColor = '#00C9A7'}
                  onBlur={(e) => e.target.style.borderColor = '#2A2F3E'}
                  placeholder="you@example.com"
                  required
                />
              </div>

              <div>
                <label htmlFor="password" className="block text-sm font-medium mb-2" style={{ color: '#CBD5E1' }}>
                  Password
                </label>
                <div className="relative">
                  <input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full px-4 py-3 pr-12 rounded-lg text-white placeholder-gray-500 outline-none transition-colors"
                    style={{ background: '#0F1117', border: '1px solid #2A2F3E' }}
                    onFocus={(e) => e.target.style.borderColor = '#00C9A7'}
                    onBlur={(e) => e.target.style.borderColor = '#2A2F3E'}
                    placeholder="••••••••"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 transition-colors"
                    style={{ color: '#8B92A5' }}
                  >
                    {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" className="w-4 h-4 rounded accent-teal-400" />
                  <span className="text-sm" style={{ color: '#8B92A5' }}>Remember me</span>
                </label>
                <button
                  type="button"
                  onClick={() => setShowForgotPassword(true)}
                  className="text-sm font-medium transition-opacity hover:opacity-80"
                  style={{ color: '#00C9A7' }}
                >
                  Forgot password?
                </button>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 rounded-lg font-semibold text-white transition-opacity disabled:opacity-50"
                style={{ background: '#00C9A7' }}
              >
                {loading ? 'Signing In...' : 'Sign In'}
              </button>
            </form>

            <p className="mt-6 text-center text-sm" style={{ color: '#8B92A5' }}>
              Don't have an account?{' '}
              <Link href="/signup" className="font-medium hover:opacity-80 transition-opacity" style={{ color: '#00C9A7' }}>
                Sign up
              </Link>
            </p>

            <div className="mt-4">
              <Link href="/" className="block text-center text-sm hover:opacity-80 transition-opacity" style={{ color: '#8B92A5' }}>
                ← Back to home
              </Link>
            </div>
          </div>
        </div>
      </div>

      {showForgotPassword && (
        <div className="fixed inset-0 flex items-center justify-center p-4 z-50" style={{ background: 'rgba(0,0,0,0.7)' }}>
          <div className="rounded-2xl p-8 w-full max-w-md" style={{ background: '#1A1F2E', border: '1px solid #2A2F3E' }}>
            <h2 className="text-2xl font-bold text-white mb-2">Reset Password</h2>
            <p className="text-sm mb-6" style={{ color: '#8B92A5' }}>
              Enter your email and we'll send you a reset link
            </p>

            <div className="mb-6">
              <label htmlFor="forgotEmail" className="block text-sm font-medium mb-2" style={{ color: '#CBD5E1' }}>
                Email Address
              </label>
              <input
                id="forgotEmail"
                type="email"
                value={forgotEmail}
                onChange={(e) => setForgotEmail(e.target.value)}
                className="w-full px-4 py-3 rounded-lg text-white placeholder-gray-500 outline-none"
                style={{ background: '#0F1117', border: '1px solid #2A2F3E' }}
                onFocus={(e) => e.target.style.borderColor = '#00C9A7'}
                onBlur={(e) => e.target.style.borderColor = '#2A2F3E'}
                placeholder="you@example.com"
              />
            </div>

            <button
              onClick={handleForgotPassword}
              disabled={loading}
              className="w-full py-3 rounded-lg font-semibold text-white transition-opacity disabled:opacity-50 mb-3"
              style={{ background: '#00C9A7' }}
            >
              {loading ? 'Sending...' : 'Send Reset Link'}
            </button>

            <button
              onClick={() => setShowForgotPassword(false)}
              className="w-full py-3 rounded-lg font-semibold transition-colors"
              style={{ background: '#0F1117', color: '#8B92A5', border: '1px solid #2A2F3E' }}
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </>
  );
}
