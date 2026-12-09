import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Mail,
  ShieldAlert,
  ShieldCheck,
  User as UserIcon,
  XCircle,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { apiRequest, ApiError, buildApiUrl } from '@/lib/api';
import { CodeBloomLogo } from '@/components/Illustrations';
import { CodeBloomMascot } from '@/components/Mascot';

function evaluatePasswordRules(password: string) {
  const rules = [
    { key: 'len', label: 'At least 8 characters', met: password.length >= 8 },
    { key: 'upper', label: 'At least 1 uppercase letter (A-Z)', met: /[A-Z]/.test(password) },
    { key: 'lower', label: 'At least 1 lowercase letter (a-z)', met: /[a-z]/.test(password) },
    { key: 'num', label: 'At least 1 number (0-9)', met: /[0-9]/.test(password) },
    { key: 'spec', label: 'At least 1 special character (!@#$%...)', met: /[^A-Za-z0-9]/.test(password) },
  ];
  const score = rules.filter((r) => r.met).length;
  return { rules, score, allMet: score === rules.length };
}

const PasswordRulesChecklist: React.FC<{ password: string }> = ({ password }) => {
  const { rules, score } = useMemo(() => evaluatePasswordRules(password), [password]);
  const barColor =
    score <= 2 ? 'bg-rose-500' : score <= 4 ? 'bg-amber-500' : 'bg-emerald-500';
  const label = score <= 2 ? 'Weak' : score <= 4 ? 'Moderate' : 'Strong';

  return (
    <div className="mt-2 p-3 rounded-xl bg-[#F9F6FF] border border-[#EDE6FF] space-y-2">
      <div className="flex items-center justify-between text-xs font-semibold">
        <span className="text-[#5B5E7B]">Password strength</span>
        <span className={score === 5 ? 'text-emerald-600' : score >= 3 ? 'text-amber-600' : 'text-rose-600'}>
          {label} ({score}/5)
        </span>
      </div>
      <div className="h-1.5 rounded-full bg-[#EDE6FF] overflow-hidden">
        <div
          className={`h-full transition-all duration-300 ${barColor}`}
          style={{ width: `${(score / 5) * 100}%` }}
        />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-1 pt-0.5">
        {rules.map((r) => (
          <div
            key={r.key}
            className={`flex items-center gap-1.5 text-[11px] ${
              r.met ? 'text-emerald-700 font-medium' : 'text-slate-500'
            }`}
          >
            {r.met ? (
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
            ) : (
              <XCircle className="w-3.5 h-3.5 text-slate-300 shrink-0" />
            )}
            <span>{r.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

export const LoginPage: React.FC = () => {
  const { login, loginWithToken } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [portal, setPortal] = useState<'student' | 'admin'>('student');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [googleConfigured, setGoogleConfigured] = useState<boolean | null>(null);
  const [googleConfigMsg, setGoogleConfigMsg] = useState('');

  useEffect(() => {
    const oauthToken = searchParams.get('oauth_token');
    const oauthError = searchParams.get('oauth_error');
    if (oauthToken) {
      void loginWithToken(oauthToken)
        .then(() => navigate('/', { replace: true }))
        .catch(() => {
          setError('Google sign-in session could not be verified. Please try signing in again.');
        });
    } else if (oauthError) {
      const errorMessages: Record<string, string> = {
        access_denied: 'Google sign-in was cancelled before completing.',
        google_cancelled: 'Google sign-in was cancelled.',
        invalid_state: 'Google OAuth security verification failed or expired. Please try again.',
        account_deactivated: 'This account has been deactivated by an administrator.',
        token_exchange_failed: 'Google token exchange failed. Verify GOOGLE_CLIENT_SECRET and Authorized Redirect URI.',
        missing_email: 'Google account did not return an email address.',
        google_not_configured: 'Google OAuth is not configured on the server (set GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET).',
      };
      setError(errorMessages[oauthError] || `Google Sign-In failed (${oauthError.replace(/_/g, ' ')}).`);
    }

    void apiRequest<{ configured: boolean; googleOAuthConfigured?: boolean; message: string }>('/auth/google/config')
      .then((res) => {
        setGoogleConfigured(Boolean(res.googleOAuthConfigured));
        setGoogleConfigMsg(res.message);
      })
      .catch(() => setGoogleConfigured(false));
  }, [loginWithToken, navigate, searchParams]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setInfo('');
    setSubmitting(true);
    try {
      await login(email, password, portal);
      navigate(portal === 'admin' ? '/admin' : '/');
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Unable to sign in.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setError('');
    setInfo('');
    if (googleConfigured) {
      window.location.href = buildApiUrl('/auth/google/start');
      return;
    }
    try {
      const cfg = await apiRequest<{ googleOAuthConfigured?: boolean; message: string }>('/auth/google/config');
      if (cfg.googleOAuthConfigured) {
        window.location.href = buildApiUrl('/auth/google/start');
        return;
      }
      setInfo(cfg.message);
    } catch {
      setInfo(
        googleConfigMsg ||
          'Google OAuth is not configured on the backend yet. Set GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, and GOOGLE_REDIRECT_URI in server .env.'
      );
    }
  };

  return (
    <div className="min-h-screen flex bg-[#FFF8F0] text-[#171936] relative overflow-hidden">
      <div className="hidden lg:flex lg:w-5/12 bg-[#181A3D] text-white p-10 flex-col justify-between relative overflow-hidden">
        <CodeBloomLogo />
        <div className="space-y-6 relative z-10">
          <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#272754] border border-white/10 text-[#C5C7EE] text-xs font-bold">
            Python-Only AI Learning Platform
          </span>
          <h1 className="text-4xl font-extrabold leading-tight">
            Let&apos;s <span className="text-[#9AB8F5]">Bloom</span> Your Coding Skills!
          </h1>
          <p className="text-[#A5A7D0] text-sm leading-relaxed">
            Master Python from absolute beginner to advanced level with structured W3Schools-grade notes,
            real Python execution, step-by-step visualization, Bug Detective, projects, and your AI Companion.
          </p>
          <div className="pt-2">
            <CodeBloomMascot
              expression="welcome"
              size="lg"
              message="Welcome to CodeBloom! Ready to start your Python journey?"
            />
          </div>
        </div>
        <div className="text-xs text-[#8F92BD] relative z-10">
          Learn • Code • Grow
        </div>
      </div>

      <div className="flex-1 flex items-center justify-center p-6 relative z-10">
        <div className="bloom-card w-full max-w-md p-7 sm:p-8">
          <div className="lg:hidden mb-5 flex justify-center">
            <div className="bg-[#181A3D] px-4 py-2 rounded-xl">
              <CodeBloomLogo />
            </div>
          </div>

          {/* Student Login vs Admin Login Portal Switch */}
          <div className="grid grid-cols-2 p-1 rounded-2xl bg-[#F4EEFF] border border-[#E9E2FF] mb-5">
            <button
              type="button"
              onClick={() => {
                setPortal('student');
                setError('');
              }}
              className={`py-2 rounded-xl text-xs sm:text-sm font-bold transition flex items-center justify-center gap-1.5 ${
                portal === 'student'
                  ? 'bg-gradient-to-r from-[#8B65F8] to-[#6540D7] text-white shadow-sm'
                  : 'text-[#5B5E7B] hover:text-[#171936]'
              }`}
            >
              <UserIcon className="w-4 h-4" />
              Student Login
            </button>
            <button
              type="button"
              onClick={() => {
                setPortal('admin');
                setError('');
              }}
              className={`py-2 rounded-xl text-xs sm:text-sm font-bold transition flex items-center justify-center gap-1.5 ${
                portal === 'admin'
                  ? 'bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-sm'
                  : 'text-[#5B5E7B] hover:text-[#171936]'
              }`}
            >
              <ShieldAlert className="w-4 h-4" />
              Admin Login
            </button>
          </div>

          <h2 className="text-2xl font-bold text-[#171936]">
            {portal === 'admin' ? 'Administrator Portal' : 'Sign in to CodeBloom'}
          </h2>
          <p className="text-sm text-[#5B5E7B] mt-1">
            {portal === 'admin'
              ? 'Restricted to configured CodeBloom administrators'
              : 'Continue your personalized Python learning path'}
          </p>

          {error && (
            <div className="mt-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm">
              {error}
            </div>
          )}
          {info && (
            <div className="mt-4 p-3 rounded-xl bg-[#F4EEFF] border border-[#E9E2FF] text-[#5B3CC4] text-xs font-medium">
              {info}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[#171936] mb-1.5">
                {portal === 'admin' ? 'Admin Email or Username' : 'Email or Username'}
              </label>
              <input
                type="text"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={portal === 'admin' ? 'Vedanti' : 'you@example.com'}
                className="w-full px-4 py-2.5 rounded-xl border border-[#E2D9FF] bg-white text-sm text-[#171936] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#7555D9]/30"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-semibold text-[#171936]">Password</label>
                {portal === 'student' && (
                  <Link to="/forgot-password" className="text-xs font-semibold text-[#6540D7] hover:underline">
                    Forgot password?
                  </Link>
                )}
              </div>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full pl-4 pr-11 py-2.5 rounded-xl border border-[#E2D9FF] bg-white text-sm text-[#171936] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#7555D9]/30"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-[#6540D7]"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-2.5 rounded-xl bloom-btn-primary text-sm disabled:opacity-60"
            >
              {submitting ? 'Signing in...' : portal === 'admin' ? 'Sign In as Admin' : 'Sign In as Student'}
            </button>
          </form>

          {portal === 'student' && (
            <>
              <div className="my-4 flex items-center gap-3">
                <div className="flex-1 h-px bg-[#EDE6FF]" />
                <span className="text-xs font-medium text-slate-400">or</span>
                <div className="flex-1 h-px bg-[#EDE6FF]" />
              </div>

              <button
                type="button"
                onClick={handleGoogleSignIn}
                className="w-full py-2.5 px-4 rounded-xl border border-[#E2D9FF] bg-white hover:bg-[#F9F6FF] text-sm font-semibold text-[#171936] flex items-center justify-center gap-2.5 transition"
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24">
                  <path
                    fill="#4285F4"
                    d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.37 24 12 24Z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.37 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
                  />
                </svg>
                Continue with Google
                {googleConfigured === false && (
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 border border-amber-200">
                    Setup Needed
                  </span>
                )}
              </button>

              <p className="mt-5 text-center text-sm text-[#5B5E7B]">
                New to Python?{' '}
                <Link to="/register" className="font-semibold text-[#6540D7] hover:underline">
                  Create student account
                </Link>
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export const RegisterPage: React.FC = () => {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    fullName: '',
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
    preferredLanguage: 'en' as 'en' | 'hi',
  });
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const pwEval = useMemo(() => evaluatePasswordRules(form.password), [form.password]);
  const passwordsMatch = form.password.length > 0 && form.password === form.confirmPassword;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!pwEval.allMet) {
      setError('Please meet all password strength requirements before continuing.');
      return;
    }
    if (!passwordsMatch) {
      setError('Password and Confirm Password must match.');
      return;
    }
    setSubmitting(true);
    try {
      const res = await register(form);
      if (res.devVerificationToken) {
        sessionStorage.setItem('codebloom_dev_verify_token', res.devVerificationToken);
      }
      navigate('/');
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Registration failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex bg-[#FFF8F0] text-[#171936] relative overflow-hidden">
      <div className="hidden lg:flex lg:w-5/12 bg-[#181A3D] text-white p-10 flex-col justify-between relative overflow-hidden">
        <CodeBloomLogo />
        <div className="space-y-6 relative z-10">
          <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#272754] border border-white/10 text-[#C5C7EE] text-xs font-bold">
            Free Student Workspace
          </span>
          <h1 className="text-4xl font-extrabold leading-tight">
            Build Real <span className="text-[#9AB8F5]">Python Mastery</span>
          </h1>
          <p className="text-[#A5A7D0] text-sm leading-relaxed">
            Unlock sequential Python modules, interactive code visualizers, AI tutoring, and verifiable certificates—all in one friendly workspace.
          </p>
          <CodeBloomMascot expression="happy" size="lg" message="Let's grow your Python skills together!" />
        </div>
        <div className="text-xs text-[#8F92BD] relative z-10">Interactive Sandbox • Learning DNA • Badges</div>
      </div>

      <div className="flex-1 flex items-center justify-center p-6 relative z-10">
        <div className="bloom-card w-full max-w-lg p-7 sm:p-8">
          <div className="lg:hidden mb-4 flex items-center justify-between gap-3">
            <div className="bg-[#181A3D] px-4 py-2 rounded-xl">
              <CodeBloomLogo />
            </div>
            <CodeBloomMascot expression="happy" size="xs" />
          </div>
          <h2 className="text-2xl font-bold text-[#171936]">Create Student Account</h2>
          <p className="text-sm text-[#5B5E7B] mt-1">
            Start your private, personalized Python learning journey
          </p>

          {error && (
            <div className="mt-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm">{error}</div>
          )}

          <form onSubmit={handleSubmit} className="mt-5 space-y-3.5">
            <div>
              <label className="block text-xs font-semibold text-[#171936] mb-1">Full Name</label>
              <input
                type="text"
                required
                value={form.fullName}
                onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                placeholder="Aarav Sharma"
                className="w-full px-4 py-2.5 rounded-xl border border-[#E2D9FF] bg-white text-sm text-[#171936] focus:outline-none focus:ring-2 focus:ring-[#7555D9]/30"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#171936] mb-1">Email Address</label>
              <input
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="vedanti@example.com"
                className="w-full px-4 py-2.5 rounded-xl border border-[#E2D9FF] bg-white text-sm text-[#171936] focus:outline-none focus:ring-2 focus:ring-[#7555D9]/30"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#171936] mb-1">Password</label>
              <div className="relative">
                <input
                  type={showPass ? 'text' : 'password'}
                  required
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  placeholder="Create a strong password"
                  className="w-full pl-4 pr-11 py-2.5 rounded-xl border border-[#E2D9FF] bg-white text-sm text-[#171936] focus:outline-none focus:ring-2 focus:ring-[#7555D9]/30"
                />
                <button
                  type="button"
                  onClick={() => setShowPass((v) => !v)}
                  aria-label="Toggle password visibility"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-[#6540D7]"
                >
                  {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              <PasswordRulesChecklist password={form.password} />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#171936] mb-1">
                Confirm Password
              </label>
              <input
                type={showPass ? 'text' : 'password'}
                required
                value={form.confirmPassword}
                onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
                placeholder="Re-enter password"
                className={`w-full px-4 py-2.5 rounded-xl border text-sm bg-white text-[#171936] focus:outline-none focus:ring-2 ${
                  form.confirmPassword.length > 0 && !passwordsMatch
                    ? 'border-rose-400 focus:ring-rose-500/30'
                    : 'border-[#E2D9FF] focus:ring-[#7555D9]/30'
                }`}
              />
              {form.confirmPassword.length > 0 && !passwordsMatch && (
                <p className="text-[11px] text-rose-600 mt-1">Passwords do not match yet.</p>
              )}
            </div>

            <button
              type="submit"
              disabled={submitting || !pwEval.allMet || !passwordsMatch}
              className="w-full py-2.5 rounded-xl bloom-btn-primary text-sm disabled:opacity-50"
            >
              {submitting ? 'Creating Student Account...' : 'Start Learning Python'}
            </button>
          </form>

          <div className="my-4 flex items-center gap-3">
            <div className="flex-1 h-px bg-[#EDE6FF]" />
            <span className="text-xs font-medium text-slate-400">or</span>
            <div className="flex-1 h-px bg-[#EDE6FF]" />
          </div>

          <button
            type="button"
            onClick={async () => {
              setError('');
              try {
                const cfg = await apiRequest<{ googleOAuthConfigured?: boolean; message: string }>('/auth/google/config');
                if (cfg.googleOAuthConfigured) {
                  window.location.href = buildApiUrl('/auth/google/start');
                } else {
                  setError(cfg.message);
                }
              } catch {
                setError('Google Sign-In is awaiting GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET configuration in server .env.');
              }
            }}
            className="w-full py-2.5 px-4 rounded-xl border border-[#E2D9FF] bg-white hover:bg-[#F9F6FF] text-sm font-semibold text-[#171936] flex items-center justify-center gap-2 transition"
          >
            Continue with Google
          </button>

          <p className="mt-5 text-center text-sm text-[#5B5E7B]">
            Already have an account?{' '}
            <Link to="/login" className="font-semibold text-[#6540D7] hover:underline">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export const ForgotPasswordPage: React.FC = () => {
  const [email, setEmail] = useState('');
  const [token, setToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [step, setStep] = useState<'request' | 'reset' | 'done'>('request');
  const [info, setInfo] = useState('');
  const [error, setError] = useState('');

  const handleRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      const res = await apiRequest<{ message: string; devResetToken?: string }>('/auth/forgot-password', {
        method: 'POST',
        body: JSON.stringify({ email }),
      });
      setInfo(res.message);
      if (res.devResetToken) setToken(res.devResetToken);
      setStep('reset');
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Request failed.');
    }
  };

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      const res = await apiRequest<{ message: string }>('/auth/reset-password', {
        method: 'POST',
        body: JSON.stringify({ token, newPassword }),
      });
      setInfo(res.message);
      setStep('done');
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Reset failed.');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#FFF8F0] text-[#171936] p-6">
      <div className="bloom-card w-full max-w-md p-8">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2 text-[#6540D7] font-bold text-sm">
            <KeyRound className="w-4 h-4" /> Account Recovery
          </div>
          <CodeBloomMascot expression="thinking" size="xs" />
        </div>
        <h2 className="text-2xl font-bold text-[#171936]">Reset Password</h2>

        {error && <div className="mt-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm">{error}</div>}
        {info && <div className="mt-4 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-sm">{info}</div>}

        {step === 'request' && (
          <form onSubmit={handleRequest} className="mt-5 space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[#171936] mb-1">
                Registered Email
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-[#E2D9FF] bg-white text-sm text-[#171936]"
              />
            </div>
            <button className="w-full py-2.5 rounded-xl bloom-btn-primary text-sm">
              Generate Reset Token
            </button>
          </form>
        )}

        {step === 'reset' && (
          <form onSubmit={handleReset} className="mt-5 space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[#171936] mb-1">Reset Token</label>
              <input
                type="text"
                required
                value={token}
                onChange={(e) => setToken(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-[#E2D9FF] bg-white text-sm font-mono text-[#171936]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#171936] mb-1">
                New Strong Password
              </label>
              <input
                type="password"
                required
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-[#E2D9FF] bg-white text-sm text-[#171936]"
              />
              <PasswordRulesChecklist password={newPassword} />
            </div>
            <button className="w-full py-2.5 rounded-xl bloom-btn-primary text-sm">
              Update Password
            </button>
          </form>
        )}

        {step === 'done' && (
          <div className="mt-5">
            <Link
              to="/login"
              className="block text-center w-full py-2.5 rounded-xl bloom-btn-primary text-sm"
            >
              Return to Sign In
            </Link>
          </div>
        )}
      </div>
    </div>
  );
};

export const ProfileSettingsPage: React.FC = () => {
  const { user, refreshUser } = useAuth();
  const [fullName, setFullName] = useState(user?.full_name || '');
  const [username, setUsername] = useState(user?.username || '');
  const [bio, setBio] = useState(user?.bio || '');
  const [avatarUrl, setAvatarUrl] = useState(user?.avatar_url || '');
  const [lang, setLang] = useState<'en' | 'hi'>(user?.preferred_language || 'en');
  const [verifyToken, setVerifyToken] = useState(sessionStorage.getItem('codebloom_dev_verify_token') || '');
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');
  const [saving, setSaving] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg('');
    setErr('');
    setSaving(true);
    try {
      await apiRequest('/auth/profile', {
        method: 'PATCH',
        body: JSON.stringify({ fullName, username, bio, avatarUrl, preferredLanguage: lang }),
      });
      await refreshUser();
      setMsg('Profile and account preferences updated.');
    } catch (e) {
      setErr(e instanceof ApiError ? e.message : 'Failed to update profile.');
    } finally {
      setSaving(false);
    }
  };

  const handleVerifyEmail = async () => {
    setMsg('');
    setErr('');
    try {
      const res = await apiRequest<{ message: string }>('/auth/verify-email', {
        method: 'POST',
        body: JSON.stringify({ token: verifyToken }),
      });
      await refreshUser();
      setMsg(res.message);
    } catch (e) {
      setErr(e instanceof ApiError ? e.message : 'Verification failed.');
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="bloom-card p-6 sm:p-8">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-11 h-11 rounded-2xl bg-[#E9E2FF] text-[#7555D9] flex items-center justify-center">
            <UserIcon className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-[#171936] dark:text-white">Student Profile & Account Settings</h1>
            <p className="text-sm text-slate-500">Manage your personal details, avatar photo, and preferences</p>
          </div>
        </div>

        {msg && <div className="mb-4 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm">{msg}</div>}
        {err && <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm">{err}</div>}

        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1">Full Name</label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-[#E9E2FF] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1">Username</label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-[#E9E2FF] text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1">Profile Photo URL</label>
              <input
                type="url"
                value={avatarUrl}
                onChange={(e) => setAvatarUrl(e.target.value)}
                placeholder="https://..."
                className="w-full px-4 py-2.5 rounded-xl border border-[#E9E2FF] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1">Preferred Language</label>
              <select
                value={lang}
                onChange={(e) => setLang(e.target.value as 'en' | 'hi')}
                className="w-full px-4 py-2.5 rounded-xl border border-[#E9E2FF] text-sm bg-white"
              >
                <option value="en">English</option>
                <option value="hi">हिन्दी (Hindi)</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1">Bio / Learning Goal</label>
            <textarea
              rows={3}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Tell us what you want to build with Python..."
              className="w-full px-4 py-2.5 rounded-xl border border-[#E9E2FF] text-sm"
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="px-6 py-2.5 rounded-xl bg-[#7555D9] hover:bg-[#5534B5] text-white font-semibold text-sm shadow-sm transition"
          >
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </form>
      </div>

      <div className="bloom-card p-6">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div className="flex items-center gap-3">
            <Mail className="w-5 h-5 text-[#7555D9]" />
            <div>
              <div className="font-bold text-[#171936] dark:text-white text-sm">Email Verification ({user?.email})</div>
              <div className="text-xs text-slate-500">
                {user?.email_verified ? 'Your email address is verified.' : 'Enter your verification token to verify your email.'}
              </div>
            </div>
          </div>
          {user?.email_verified ? (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-semibold">
              <CheckCircle2 className="w-4 h-4" /> Verified
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 text-amber-700 text-xs font-semibold">
              <ShieldCheck className="w-4 h-4" /> Pending Verification
            </span>
          )}
        </div>

        {!user?.email_verified && (
          <div className="mt-4 flex flex-col sm:flex-row gap-3">
            <input
              type="text"
              value={verifyToken}
              onChange={(e) => setVerifyToken(e.target.value)}
              placeholder="Paste verification token..."
              className="flex-1 px-4 py-2 rounded-xl border border-[#E9E2FF] text-sm font-mono"
            />
            <button
              onClick={handleVerifyEmail}
              className="px-5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white text-sm font-semibold"
            >
              Verify Email
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
