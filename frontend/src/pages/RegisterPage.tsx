import React, { useState } from 'react';
import {
  ShieldAlert,
  User,
  Mail,
  Lock,
  Eye,
  EyeOff,
  CheckCircle2,
  ArrowRight,
  Loader2,
  ShieldCheck,
  FlaskConical,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { AuthBrandPanel } from '../components/AuthBrandPanel';
import { AegisLogo } from '../components/AegisLogo';

interface RegisterPageProps {
  onNavigateLogin: () => void;
  onSuccessRegister: (username: string, message: string) => void;
}

export const RegisterPage: React.FC<RegisterPageProps> = ({
  onNavigateLogin,
  onSuccessRegister,
}) => {
  const { register } = useAuth();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const getPasswordStrength = (pwd: string) => {
    if (!pwd) return { label: '', color: 'text-[#64748B]', width: 'w-0', bar: 'bg-slate-200' };
    if (pwd.length < 6) {
      return {
        label: 'Too weak (min 6 chars)',
        color: 'text-[#DC2626]',
        width: 'w-1/4',
        bar: 'bg-[#DC2626]',
      };
    }

    let score = 0;
    if (pwd.length >= 8) score++;
    if (/[A-Z]/.test(pwd)) score++;
    if (/[0-9]/.test(pwd)) score++;
    if (/[^A-Za-z0-9]/.test(pwd)) score++;

    if (score <= 1) {
      return { label: 'Fair', color: 'text-[#D97706]', width: 'w-2/4', bar: 'bg-[#D97706]' };
    }
    return {
      label: 'Strong',
      color: 'text-[#15803D]',
      width: 'w-full',
      bar: 'bg-[#15803D]',
    };
  };

  const strength = getPasswordStrength(password);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!fullName.trim()) {
      setError('Please enter your full name.');
      return;
    }
    if (!email.trim() || !email.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }
    if (!username.trim() || username.trim().length < 3) {
      setError('Username must be at least 3 characters long.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Password and Confirm Password do not match.');
      return;
    }

    setIsSubmitting(true);
    try {
      const registeredUsername = username.trim().toLowerCase();
      await register({
        full_name: fullName.trim(),
        email: email.trim().toLowerCase(),
        username: registeredUsername,
        password: password,
        role: 'SECURITY_ANALYST',
      });
      onSuccessRegister(
        registeredUsername,
        'Registration successful. Please login with your registered credentials.'
      );
    } catch (err: any) {
      const msg = err.response?.data?.detail || 'Registration failed. Please check your inputs.';
      setError(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex bg-[#F7F9FC] text-[#1A2433]">
      {/* Split-screen Left Brand Panel */}
      <AuthBrandPanel />

      {/* Right Registration Form Canvas */}
      <main className="flex-1 flex flex-col justify-center items-center px-5 py-10 sm:px-10">
        {/* Mobile Brand Header */}
        <div className="lg:hidden mb-6 flex flex-col items-center text-center gap-2">
          <AegisLogo showTagline />
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#FDF0F6] border border-[#F3C7DC] text-[10px] font-semibold text-[#97144D]">
            <FlaskConical className="w-3 h-3" aria-hidden="true" />
            Academic Demo
          </span>
        </div>

        <div className="w-full max-w-lg aegis-card p-7 sm:p-9 animate-fade-in">
          <div className="space-y-2 mb-6">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#FDF0F6] border border-[#F3C7DC] text-[11px] font-semibold text-[#97144D]">
              <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Analyst Provisioning</span>
            </div>
            <h1 className="text-2xl font-extrabold text-[#10233F] font-heading tracking-tight">
              Create Analyst Account
            </h1>
            <p className="text-sm text-[#64748B]">
              Register for access to the Credit Card Fraud Detection System workspace.
            </p>
          </div>

          {error && (
            <div
              role="alert"
              className="mb-5 p-3.5 rounded-xl bg-red-50 border border-red-200 text-[#DC2626] text-xs font-medium flex items-start gap-2.5"
            >
              <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            {/* Full Name */}
            <div className="space-y-1.5">
              <label
                htmlFor="reg-fullname"
                className="block text-xs font-semibold text-[#1A2433]"
              >
                Full Name
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                  <User className="w-4 h-4 text-[#64748B]" aria-hidden="true" />
                </div>
                <input
                  id="reg-fullname"
                  name="full_name"
                  type="text"
                  autoComplete="name"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Enter your full name"
                  className="aegis-input w-full pl-10 pr-4 py-2.5 rounded-lg text-sm"
                />
              </div>
            </div>

            {/* Email & Username Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label
                  htmlFor="reg-email"
                  className="block text-xs font-semibold text-[#1A2433]"
                >
                  Email Address
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                    <Mail className="w-4 h-4 text-[#64748B]" aria-hidden="true" />
                  </div>
                  <input
                    id="reg-email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="analyst@example.com"
                    className="aegis-input w-full pl-10 pr-3.5 py-2.5 rounded-lg text-sm"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="reg-username"
                  className="block text-xs font-semibold text-[#1A2433]"
                >
                  Username
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                    <User className="w-4 h-4 text-[#64748B]" aria-hidden="true" />
                  </div>
                  <input
                    id="reg-username"
                    name="username"
                    type="text"
                    autoComplete="username"
                    required
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="analyst_id"
                    className="aegis-input w-full pl-10 pr-3.5 py-2.5 rounded-lg text-sm"
                  />
                </div>
              </div>
            </div>

            {/* Password */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label
                  htmlFor="reg-password"
                  className="block text-xs font-semibold text-[#1A2433]"
                >
                  Password
                </label>
                {password && (
                  <span className={`text-[11px] font-semibold ${strength.color}`}>
                    {strength.label}
                  </span>
                )}
              </div>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                  <Lock className="w-4 h-4 text-[#64748B]" aria-hidden="true" />
                </div>
                <input
                  id="reg-password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Create a strong password"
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
              {password && (
                <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${strength.width} ${strength.bar}`}
                  />
                </div>
              )}
            </div>

            {/* Confirm Password */}
            <div className="space-y-1.5">
              <label
                htmlFor="reg-confirm-password"
                className="block text-xs font-semibold text-[#1A2433]"
              >
                Confirm Password
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                  <Lock className="w-4 h-4 text-[#64748B]" aria-hidden="true" />
                </div>
                <input
                  id="reg-confirm-password"
                  name="confirm_password"
                  type={showConfirmPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter your password"
                  className="aegis-input w-full pl-10 pr-11 py-2.5 rounded-lg text-sm"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
                  className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-[#64748B] hover:text-[#10233F] transition-colors"
                >
                  {showConfirmPassword ? (
                    <EyeOff className="w-4 h-4" aria-hidden="true" />
                  ) : (
                    <Eye className="w-4 h-4" aria-hidden="true" />
                  )}
                </button>
              </div>
            </div>

            {/* Role Notice */}
            <div className="p-3 rounded-lg bg-[#F7F9FC] border border-[#E2E8F0] text-xs text-[#475569] flex items-center gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-[#97144D] shrink-0" aria-hidden="true" />
              <span>
                Default assigned role:{' '}
                <strong className="text-[#10233F] font-mono text-[11px]">SECURITY_ANALYST</strong>
              </span>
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
                  <span>Creating Analyst Account...</span>
                </>
              ) : (
                <>
                  <span>Register Analyst Account</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </>
              )}
            </button>
          </form>

          <div className="mt-6 pt-5 border-t border-[#E2E8F0] text-center">
            <p className="text-xs text-[#64748B]">
              Already have an account?{' '}
              <button
                type="button"
                onClick={onNavigateLogin}
                className="text-[#97144D] font-semibold hover:text-[#650D35] hover:underline transition-colors"
              >
                Login to SOC
              </button>
            </p>
          </div>
        </div>

        <footer className="mt-6 text-center text-[11px] text-[#64748B] max-w-md">
          Credit Card Fraud Detection System • Academic demonstration project.
        </footer>
      </main>
    </div>
  );
};
