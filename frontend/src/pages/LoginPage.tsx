import React, { useState, useEffect } from 'react';
import {
  ShieldAlert,
  Lock,
  User,
  Eye,
  EyeOff,
  ArrowRight,
  Loader2,
  KeyRound,
  CheckCircle2,
  FlaskConical,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { AuthBrandPanel } from '../components/AuthBrandPanel';
import { AegisLogo } from '../components/AegisLogo';

interface LoginPageProps {
  onNavigateRegister: () => void;
  onSuccessLogin: () => void;
  successNotice?: string | null;
  defaultUsername?: string | null;
}

export const LoginPage: React.FC<LoginPageProps> = ({
  onNavigateRegister,
  onSuccessLogin,
  successNotice,
  defaultUsername,
}) => {
  const { login } = useAuth();

  const [usernameOrEmail, setUsernameOrEmail] = useState(
    defaultUsername || localStorage.getItem('fraudguard_last_username') || ''
  );
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);

  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (defaultUsername) {
      setUsernameOrEmail(defaultUsername);
    }
  }, [defaultUsername]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!usernameOrEmail.trim()) {
      setError('Please enter your email or username.');
      return;
    }
    if (!password) {
      setError('Please enter your password.');
      return;
    }

    setIsSubmitting(true);
    try {
      await login(
        {
          username_or_email: usernameOrEmail.trim(),
          password: password,
        },
        rememberMe
      );
      onSuccessLogin();
    } catch (err: any) {
      const msg = err.response?.data?.detail || 'Login failed. Please check your credentials.';
      setError(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex bg-[#F7F9FC] text-[#1A2433]">
      {/* Split-screen Left Brand Panel */}
      <AuthBrandPanel />

      {/* Right Authentication Form Canvas */}
      <main className="flex-1 flex flex-col justify-center items-center px-5 py-10 sm:px-10 relative">
        {/* Top Mobile Brand Header */}
        <div className="lg:hidden mb-7 flex flex-col items-center text-center gap-2">
          <AegisLogo showTagline />
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#FDF0F6] border border-[#F3C7DC] text-[10px] font-semibold text-[#97144D]">
            <FlaskConical className="w-3 h-3" aria-hidden="true" />
            Academic Demo
          </span>
        </div>

        <div className="w-full max-w-md aegis-card p-7 sm:p-9 animate-fade-in">
          {/* Card Header */}
          <div className="space-y-2 mb-6">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#FDF0F6] border border-[#F3C7DC] text-[11px] font-semibold text-[#97144D]">
              <KeyRound className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Analyst Authentication Gateway</span>
            </div>
            <h1 className="text-2xl font-extrabold text-[#10233F] font-heading tracking-tight">
              Sign in to Dashboard
            </h1>
            <p className="text-sm text-[#64748B]">
              Access the Credit Card Fraud Detection System monitoring and risk analysis workspace.
            </p>
          </div>

          {/* Registration Success Notice */}
          {successNotice && (
            <div
              role="status"
              className="mb-5 p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-[#15803D] text-xs font-medium flex items-start gap-2.5"
            >
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{successNotice}</span>
            </div>
          )}

          {/* Validation Error Banner */}
          {error && (
            <div
              role="alert"
              className="mb-5 p-3.5 rounded-xl bg-red-50 border border-red-200 text-[#DC2626] text-xs font-medium flex items-start gap-2.5"
            >
              <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}

          {/* Login Form */}
          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            {/* Username / Email */}
            <div className="space-y-1.5">
              <label
                htmlFor="login-username"
                className="block text-xs font-semibold text-[#1A2433]"
              >
                Email or Username
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                  <User className="w-4 h-4 text-[#64748B]" aria-hidden="true" />
                </div>
                <input
                  id="login-username"
                  name="username_or_email"
                  type="text"
                  autoComplete="username"
                  required
                  value={usernameOrEmail}
                  onChange={(e) => setUsernameOrEmail(e.target.value)}
                  placeholder="analyst@example.com"
                  className="aegis-input w-full pl-10 pr-4 py-2.5 rounded-lg text-sm"
                />
              </div>
            </div>

            {/* Password */}
            <div className="space-y-1.5">
              <label
                htmlFor="login-password"
                className="block text-xs font-semibold text-[#1A2433]"
              >
                Password
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                  <Lock className="w-4 h-4 text-[#64748B]" aria-hidden="true" />
                </div>
                <input
                  id="login-password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="aegis-input w-full pl-10 pr-11 py-2.5 rounded-lg text-sm"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-[#64748B] hover:text-[#10233F] transition-colors"
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" aria-hidden="true" />
                  ) : (
                    <Eye className="w-4 h-4" aria-hidden="true" />
                  )}
                </button>
              </div>
            </div>

            {/* Remember Me */}
            <div className="flex items-center justify-between pt-1">
              <label className="inline-flex items-center gap-2 text-xs text-[#475569] cursor-pointer select-none">
                <input
                  id="login-remember"
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="w-4 h-4 rounded border-slate-300 text-[#97144D] accent-[#97144D] focus:ring-[#97144D]"
                />
                <span>Remember active session</span>
              </label>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isSubmitting}
              className="aegis-btn-primary w-full mt-2 py-2.5 px-4 rounded-lg font-semibold text-sm flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                  <span>Authenticating Analyst...</span>
                </>
              ) : (
                <>
                  <span>Access SOC Dashboard</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </>
              )}
            </button>
          </form>

          {/* Register Link */}
          <div className="mt-6 pt-5 border-t border-[#E2E8F0] text-center">
            <p className="text-xs text-[#64748B]">
              Don&apos;t have an analyst account?{' '}
              <button
                type="button"
                onClick={onNavigateRegister}
                className="text-[#97144D] font-semibold hover:text-[#650D35] hover:underline transition-colors"
              >
                Register Account
              </button>
            </p>
          </div>
        </div>

        {/* Footer Security Notice */}
        <footer className="mt-6 text-center text-[11px] text-[#64748B] max-w-md space-y-1">
          <p>Encrypted JWT Session Protection • Credit Card Fraud Detection System</p>
          <p className="text-[#94A3B8]">
            Academic demonstration project. Do not enter real banking credentials.
          </p>
        </footer>
      </main>
    </div>
  );
};
