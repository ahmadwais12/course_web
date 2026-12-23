'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  ArrowRight,
  BookOpenCheck,
  CalendarCheck2,
  LockKeyhole,
  WalletCards,
} from 'lucide-react';
import BrandLogo from '@/components/BrandLogo';
import ThemeToggle from '@/components/ThemeToggle';
import LanguageSelector from '@/components/LanguageSelector';
import { createClient } from '@/lib/supabase/client';
import { clearSessionBackup, persistSessionBackup, restoreBrowserSession } from '@/lib/auth-session';
import { APP_NAME } from '@/lib/branding';
import { useLanguage } from '@/context/LanguageContext';
import { usePermissions } from '@/context/PermissionsContext';
import { toast } from '@/components/ui/Toast';
import { cn } from '@/lib/utils';
import { PageSkeleton, Dropdown, ErrorBanner, InputField, PasswordField, PortButton } from '@/components/ports';

type AuthMode = 'login' | 'signup';
type SignupRole = 'superadmin' | 'admin';

const SIGNUP_ROLES: { id: SignupRole; label: string }[] = [
  { id: 'superadmin', label: 'Super Admin' },
  { id: 'admin', label: 'Admin' },
];

function validatePassword(password: string): string | null {
  // Same rules as course_team signup_screen.dart
  if (password.length < 8) return 'Password must be at least 8 characters';
  if (!/[A-Z]/.test(password)) return 'Password must contain at least one uppercase letter';
  if (!/[0-9]/.test(password)) return 'Password must contain at least one number';
  return null;
}

export default function LoginPage() {
  const router = useRouter();
  const { lang, setLang } = useLanguage();
  const { refresh: refreshPermissions } = usePermissions();
  const supabase = useMemo(() => createClient(), []);

  const [mode, setMode] = useState<AuthMode>('login');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<SignupRole>('admin');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [checking, setChecking] = useState(true);
  const [redirectAfterLogin, setRedirectAfterLogin] = useState<string | null>(null);
  const [sessionNotice, setSessionNotice] = useState<string | null>(null);

  useEffect(() => {
    const query = new URLSearchParams(window.location.search);
    const reason = query.get('reason');
    if (reason === 'force_logout') setSessionNotice('Your session was ended by an administrator. Please sign in again.');
    if (reason === 'force_login') setSessionNotice('Please verify your credentials to continue.');
    const callback = query.get('callbackUrl');
    if (callback?.startsWith('/') && !callback.startsWith('//')) setRedirectAfterLogin(callback);
  }, []);

  useEffect(() => {
    const check = async () => {
      const reason = new URLSearchParams(window.location.search).get('reason');
      if (reason === 'force_logout' || reason === 'force_login') {
        clearSessionBackup();
        await supabase.auth.signOut({ scope: 'local' });
        setChecking(false);
        return;
      }
      const session = await restoreBrowserSession(supabase);
      if (session?.user) {
        persistSessionBackup(session);
        const callback = new URLSearchParams(window.location.search).get('callbackUrl');
        const dest = callback?.startsWith('/') && !callback.startsWith('//') ? callback : '/portal';
        router.replace(dest);
        return;
      }
      setChecking(false);
    };
    check();
  }, [router, supabase]);

  const switchMode = (next: AuthMode) => {
    setMode(next);
    setError(null);
    setSuccess(null);
  };

  const signIn = async () => {
    const trimmedEmail = email.trim();
    const { error: authError } = await supabase.auth.signInWithPassword({
      email: trimmedEmail,
      password,
    });
    if (authError) {
      void fetch('/api/users/login-history', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          event_type: 'failed_login',
          email: trimmedEmail,
          details: { source: 'login_form', message: authError.message },
        }),
      });
      throw authError;
    }

    await fetch('/api/auth/sync', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ record_login: true }),
    });
    const { data: { session } } = await supabase.auth.getSession();
    persistSessionBackup(session);
    await refreshPermissions();

    router.replace(redirectAfterLogin ?? '/portal');
  };

  /** Matches course_team `SignupScreen._signUp` (+ optional profiles row like registration). */
  const signUp = async () => {
    if (fullName.trim().length < 3) {
      throw new Error('Full name must be at least 3 characters');
    }
    const passwordError = validatePassword(password);
    if (passwordError) throw new Error(passwordError);

    // Map web role ids to course_team profile role values
    const profileRole = role === 'superadmin' ? 'super_admin' : 'admin';

    const { data, error: authError } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: {
        data: {
          full_name: fullName.trim(),
          role,
        },
      },
    });
    if (authError) throw authError;

    const user = data.user;
    if (user) {
      // Same pattern as course_team registration / account creation
      const { error: profileError } = await supabase.from('users').insert({
        id: user.id,
        full_name: fullName.trim(),
        email: email.trim(),
        role: profileRole,
        is_active: true,
        created_at: new Date().toISOString(),
      });
      // Ignore duplicate/profile-policy failures; auth user is already created
      if (profileError && !profileError.message.toLowerCase().includes('duplicate')) {
        console.warn('Profile insert skipped:', profileError.message);
      }

      if (data.session) {
        await fetch('/api/auth/sync', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
        });
      }
    }

    setSuccess('Account created successfully. You can now sign in.');
    toast.success('Account created successfully');
    setMode('login');
    setPassword('');
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    setLoading(true);
    try {
      if (mode === 'signup') {
        await signUp();
      } else {
        await signIn();
      }
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Something went wrong';
      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  if (checking) {
    return (
      <div
        className="min-h-screen flex items-center justify-center bg-background text-foreground"
        suppressHydrationWarning
      >
        <div className="w-full max-w-3xl px-4">
          <PageSkeleton />
        </div>
      </div>
    );
  }

  return (
      <div className="min-h-screen bg-[#f5f7fb] text-foreground dark:bg-[#070b12]">
        <div className="grid min-h-screen lg:grid-cols-2">
          <main className="order-2 flex min-h-screen flex-col px-5 py-6 sm:px-10 lg:order-1 lg:px-14 xl:px-20">
            <header className="flex items-center justify-between gap-3">
              <Link
                href="/"
                className="inline-flex items-center gap-2 rounded-lg px-2 py-2 text-sm font-semibold text-muted-foreground transition hover:bg-black/[0.04] hover:text-foreground dark:hover:bg-white/[0.06]"
              >
                <ArrowLeft size={16} />
                Home
              </Link>
              <div className="flex items-center gap-2">
                <LanguageSelector currentLang={lang} onLanguageChange={setLang} variant="outline" />
                <ThemeToggle />
              </div>
            </header>

            <div className="login-form-panel flex flex-1 items-center justify-center py-10">
              <div className="w-full max-w-md">
                <div className="mb-7">
                  <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#0e7c6b] dark:text-[#75dec8]">
                    {APP_NAME}
                  </p>
                  <h1 className="mt-2 text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
                    {mode === 'login' ? 'Welcome back' : 'Create your account'}
                  </h1>
                  <p className="mt-2 text-sm leading-6 text-muted-foreground">
                    {mode === 'login'
                      ? 'Sign in with your institute account to continue.'
                      : `Set up your ${APP_NAME} account to get started.`}
                  </p>
                </div>

                <div className="mb-4 flex gap-1 rounded-xl border border-border bg-muted/70 p-1">
                  <button
                    type="button"
                    onClick={() => switchMode('login')}
                    className={cn(
                      'flex-1 rounded-lg px-4 py-2.5 text-sm font-semibold transition-all',
                      mode === 'login'
                        ? 'bg-card text-foreground shadow-sm ring-1 ring-border'
                        : 'text-muted-foreground hover:text-foreground'
                    )}
                  >
                    Sign in
                  </button>
                  <button
                    type="button"
                    onClick={() => switchMode('signup')}
                    className={cn(
                      'flex-1 rounded-lg px-4 py-2.5 text-sm font-semibold transition-all',
                      mode === 'signup'
                        ? 'bg-card text-foreground shadow-sm ring-1 ring-border'
                        : 'text-muted-foreground hover:text-foreground'
                    )}
                  >
                    Create account
                  </button>
                </div>

                <form
                  onSubmit={onSubmit}
                  className="space-y-5 rounded-2xl border border-border bg-card p-5 shadow-[0_18px_55px_rgba(20,32,51,.07)] sm:p-7 dark:shadow-[0_18px_55px_rgba(0,0,0,.25)]"
                >
                  {sessionNotice && (
                    <div role="status" className="rounded-xl border border-primary/30 bg-primary/5 px-4 py-3 text-sm text-foreground">
                      {sessionNotice}
                    </div>
                  )}
                  {mode === 'signup' && (
                    <InputField
                      label="Full Name"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="John Doe"
                      minLength={3}
                    />
                  )}

                  <InputField
                    label="Email"
                    required
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@institute.com"
                  />

                  {mode === 'signup' && (
                    <Dropdown
                      label="Role"
                      required
                      value={role}
                      onChange={(value) => setRole(value as SignupRole)}
                      options={SIGNUP_ROLES.map((r) => ({ value: r.id, label: r.label }))}
                      placeholder="Select a role"
                    />
                  )}

                  <PasswordField
                    label="Password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    minLength={mode === 'signup' ? 8 : 6}
                    hint={
                      mode === 'signup'
                        ? 'Min 8 characters, 1 uppercase letter, and 1 number'
                        : undefined
                    }
                  />

                  {error && <ErrorBanner message={error} />}
                  {success && (
                    <div className="rounded-xl border border-border bg-accent px-4 py-3 text-sm font-medium text-primary">
                      {success}
                    </div>
                  )}

                  <PortButton variant="primary" type="submit" disabled={loading} className="w-full">
                    {loading ? 'Please wait...' : mode === 'signup' ? 'Create account' : 'Sign in'}
                    {!loading ? <ArrowRight size={15} /> : null}
                  </PortButton>
                </form>

                <p className="mt-6 text-center text-sm text-muted-foreground">
                  {mode === 'login' ? (
                    <>
                      Don&apos;t have an account?{' '}
                      <button type="button" onClick={() => switchMode('signup')} className="font-semibold text-[#0e7c6b] hover:underline dark:text-[#75dec8]">
                        Create one
                      </button>
                    </>
                  ) : (
                    <>
                      Already have an account?{' '}
                      <button type="button" onClick={() => switchMode('login')} className="font-semibold text-[#0e7c6b] hover:underline dark:text-[#75dec8]">
                        Sign in
                      </button>
                    </>
                  )}
                </p>
              </div>
            </div>

            <p className="pt-2 text-center text-xs text-muted-foreground lg:text-start">
              Secure access for your institute team.
            </p>
          </main>

          <aside className="relative order-1 isolate flex min-h-[38vh] items-center overflow-hidden bg-[#081c24] px-6 py-12 text-white sm:px-10 lg:order-2 lg:min-h-screen lg:px-14 xl:px-20">
            <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_82%_16%,rgba(42,191,160,.2),transparent_38%),radial-gradient(ellipse_at_15%_85%,rgba(53,116,151,.2),transparent_42%),linear-gradient(145deg,#081c24,#102b35_55%,#0d222c)]" />
            <div aria-hidden className="pointer-events-none absolute -right-28 -top-28 h-[34rem] w-[34rem] rounded-full border border-white/[0.07]" />
            <div aria-hidden className="pointer-events-none absolute -right-12 -top-12 h-[25rem] w-[25rem] rounded-full border border-white/[0.06]" />
            <div className="relative mx-auto w-full max-w-xl py-2 lg:py-12">
              <div className="inline-flex rounded-2xl border border-white/10 bg-white/[0.06] px-5 py-4 shadow-2xl backdrop-blur-sm sm:px-6">
                <BrandLogo size={58} showName={false} themeOverride="dark" />
              </div>

              <p className="mt-9 text-xs font-bold uppercase tracking-[0.2em] text-[#75dec8]">
                Your institute, connected
              </p>
              <h2 className="mt-4 max-w-lg text-3xl font-semibold leading-[1.08] tracking-[-0.045em] sm:text-5xl">
                One clear workspace for education teams.
              </h2>
              <p className="mt-5 max-w-lg text-sm leading-7 text-white/65 sm:text-base">
                Keep the daily work of your institute organized, connected, and easy to follow.
              </p>

              <div className="mt-9 grid gap-3 sm:grid-cols-2">
                {[
                  { icon: BookOpenCheck, title: 'Academics in sync', description: 'Courses, classes, and student progress.' },
                  { icon: CalendarCheck2, title: 'Daily operations', description: 'Attendance, schedules, and staff.' },
                  { icon: WalletCards, title: 'Clear finances', description: 'Invoices, payments, and reporting.' },
                  { icon: LockKeyhole, title: 'Access with care', description: 'Role-based access for every team.' },
                ].map(({ icon: Icon, title, description }) => (
                  <div key={title} className="flex gap-3 rounded-xl border border-white/10 bg-white/[0.045] p-4">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#75dec8]/10 text-[#75dec8]"><Icon size={17} /></span>
                    <span><span className="block text-sm font-semibold text-white">{title}</span><span className="mt-1 block text-xs leading-5 text-white/55">{description}</span></span>
                  </div>
                ))}
              </div>
            </div>
          </aside>
        </div>
      </div>
  );
}
