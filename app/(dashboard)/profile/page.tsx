'use client';

import React, { useEffect, useRef, useState } from 'react';
import {
  Camera,
  LockKeyhole,
  Mail,
  ShieldCheck,
  Trash2,
  UserRound,
} from 'lucide-react';
import {
  ErrorBanner,
  InputField,
  PasswordField,
  PortButton,
} from '@/components/ports';
import { toast } from '@/components/ui/Toast';
import NetworkStatusBadge from '@/components/NetworkStatusBadge';
import { createClient } from '@/lib/supabase/client';

type Profile = {
  id: string;
  name: string;
  email: string;
  role: string;
  phone?: string | null;
  avatarUrl?: string | null;
};

function initialsFrom(name?: string, email?: string) {
  const source = (name || email || 'U').trim();
  const parts = source.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  return source.slice(0, 2).toUpperCase();
}

function CardHeader({
  icon: Icon,
  title,
  description,
}: {
  icon: React.ElementType;
  title: string;
  description: string;
}) {
  return (
    <div className="flex items-start gap-3 border-b border-border p-5 sm:p-6">
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-muted text-foreground/70">
        <Icon size={18} />
      </span>
      <div className="min-w-0">
        <h2 className="text-base font-bold tracking-tight">{title}</h2>
        <p className="mt-0.5 text-sm font-medium text-muted-foreground">{description}</p>
      </div>
    </div>
  );
}

export default function ProfilePage() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [avatarBusy, setAvatarBusy] = useState(false);
  const [coverDrag, setCoverDrag] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordBusy, setPasswordBusy] = useState(false);
  const [passwordError, setPasswordError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch('/api/auth/sync', { method: 'POST' });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Failed to load profile');
        if (cancelled) return;
        setProfile({
          id: data.id,
          name: data.name || '',
          email: data.email || '',
          role: data.role || 'user',
          phone: data.phone || '',
          avatarUrl: data.avatarUrl || null,
        });
        setName(data.name || '');
        setPhone(data.phone || '');
      } catch (err) {
        if (!cancelled) {
          const message = err instanceof Error ? err.message : 'Failed to load profile';
          setError(message);
          toast.error(message);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const dirty =
    !!profile && (name.trim() !== (profile.name || '').trim() || phone.trim() !== (profile.phone || '').trim());

  const handleSave = async () => {
    if (!profile || saving) return;
    if (!name.trim()) {
      const message = 'Name is required';
      setError(message);
      toast.error(message);
      return;
    }
    setSaving(true);
    setError(null);
    try {
      const res = await fetch(`/api/users/${profile.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          full_name: name.trim(),
          phone: phone.trim() || null,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to save profile');
      setProfile((prev) => (prev ? { ...prev, name: name.trim(), phone: phone.trim() } : prev));
      toast.success('Profile updated');
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to save profile';
      setError(message);
      toast.error(message);
    } finally {
      setSaving(false);
    }
  };

  const handleDiscard = () => {
    if (!profile) return;
    setName(profile.name || '');
    setPhone(profile.phone || '');
    setError(null);
  };

  const uploadAvatar = async (file: File) => {
    if (avatarBusy) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      toast.error('Use a JPG, PNG, or WebP image');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error('Image must be 5MB or smaller');
      return;
    }
    setAvatarBusy(true);
    try {
      const body = new FormData();
      body.append('file', file);
      const res = await fetch('/api/profile/avatar', { method: 'POST', body });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to upload photo');
      setProfile((prev) => (prev ? { ...prev, avatarUrl: data.url } : prev));
      toast.success('Photo updated');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to upload photo');
    } finally {
      setAvatarBusy(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const removeAvatar = async () => {
    if (avatarBusy || !profile?.avatarUrl) return;
    setAvatarBusy(true);
    try {
      const res = await fetch('/api/profile/avatar', { method: 'DELETE' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to remove photo');
      setProfile((prev) => (prev ? { ...prev, avatarUrl: null } : prev));
      toast.success('Photo removed');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to remove photo');
    } finally {
      setAvatarBusy(false);
    }
  };

  const handlePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile || passwordBusy) return;
    setPasswordError(null);

    if (!currentPassword || !newPassword || !confirmPassword) {
      setPasswordError('Fill in your current password and the new password twice.');
      return;
    }
    if (newPassword.length < 8) {
      setPasswordError('New password must be at least 8 characters.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordError('New password and confirmation do not match.');
      return;
    }
    if (newPassword === currentPassword) {
      setPasswordError('New password must be different from the current one.');
      return;
    }

    setPasswordBusy(true);
    try {
      const supabase = createClient();
      const { error: verifyError } = await supabase.auth.signInWithPassword({
        email: profile.email,
        password: currentPassword,
      });
      if (verifyError) {
        setPasswordError('Current password is incorrect.');
        return;
      }
      const { error: updateError } = await supabase.auth.updateUser({ password: newPassword });
      if (updateError) throw updateError;
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      toast.success('Password updated');
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to update password';
      setPasswordError(message);
      toast.error(message);
    } finally {
      setPasswordBusy(false);
    }
  };

  const openFilePicker = () => fileInputRef.current?.click();

  return (
    <div className="mx-auto max-w-6xl">
      {/* Banner */}
      <section className="relative overflow-hidden rounded-2xl bg-[#142033] px-6 py-10 text-white sm:px-10 sm:py-12">
        <div
          aria-hidden
          className="pointer-events-none absolute -end-24 -top-24 h-64 w-64 rounded-full bg-[#88b6ff]/20 blur-3xl"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-[0.15]"
          style={{
            backgroundImage:
              'linear-gradient(to right, rgba(255,255,255,0.14) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.14) 1px, transparent 1px)',
            backgroundSize: '44px 44px',
            maskImage: 'radial-gradient(ellipse at 85% 0%, black 25%, transparent 70%)',
            WebkitMaskImage: 'radial-gradient(ellipse at 85% 0%, black 25%, transparent 70%)',
          }}
        />
        <div className="relative">
          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#88b6ff]">
            Your account
          </p>
          <h1 className="mt-1 text-3xl font-black tracking-tight sm:text-4xl">Profile</h1>
          <p className="mt-2 max-w-xl text-sm font-medium text-white/60">
            Update your photo, name, contact number, and password.
          </p>
        </div>
      </section>

      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="min-w-0 space-y-6">
          {/* Account details */}
          <section className="overflow-hidden rounded-2xl border border-border bg-card shadow-card">
            <CardHeader
              icon={UserRound}
              title="Account details"
              description="This information appears across programs and invoices."
            />
            <div className="space-y-4 p-5 sm:p-6">
              {error && <ErrorBanner message={error} />}
              <div className="grid gap-4 sm:grid-cols-2">
                <InputField
                  label="Full name"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  disabled={loading}
                  placeholder="Your full name"
                />
                <InputField
                  label="Email"
                  required
                  value={profile?.email || ''}
                  disabled
                  hint="Contact your administrator to change your sign-in email."
                />
                <InputField
                  label="Phone"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  disabled={loading}
                  placeholder="Optional"
                />
                <InputField
                  label="Role"
                  value={profile?.role ? profile.role.replace(/_/g, ' ') : ''}
                  disabled
                  className="capitalize"
                  hint="Your role is managed by the system administrator."
                />
              </div>
            </div>
          </section>

          {/* Security */}
          <section className="overflow-hidden rounded-2xl border border-border bg-card shadow-card">
            <CardHeader
              icon={LockKeyhole}
              title="Security"
              description="Leave the password fields empty if you do not want to change it."
            />
            <form onSubmit={handlePassword} className="space-y-4 p-5 sm:p-6">
              {passwordError && <ErrorBanner message={passwordError} />}
              <PasswordField
                label="Current password"
                autoComplete="current-password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                disabled={loading || passwordBusy}
                placeholder="••••••••"
              />
              <div className="grid gap-4 sm:grid-cols-2">
                <PasswordField
                  label="New password"
                  autoComplete="new-password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  disabled={loading || passwordBusy}
                  hint="At least 8 characters."
                />
                <PasswordField
                  label="Confirm new password"
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  disabled={loading || passwordBusy}
                />
              </div>
              <div className="flex justify-end">
                <PortButton variant="primary" type="submit" disabled={loading || passwordBusy}>
                  {passwordBusy ? 'Updating…' : 'Update password'}
                </PortButton>
              </div>
            </form>
          </section>

          {/* Save bar */}
          <div className="sticky bottom-4 z-10 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-card/95 px-4 py-3 shadow-float backdrop-blur">
            <p className="text-xs font-semibold text-muted-foreground">
              {dirty ? 'You have unsaved changes.' : 'All changes saved.'}
            </p>
            <div className="flex items-center gap-2">
              <PortButton
                variant="ghost"
                onClick={handleDiscard}
                disabled={!dirty || saving}
              >
                Discard
              </PortButton>
              <PortButton
                variant="primary"
                onClick={handleSave}
                disabled={loading || saving || !dirty}
              >
                {saving ? 'Saving…' : 'Save changes'}
              </PortButton>
            </div>
          </div>
        </div>

        {/* Identity card */}
        <aside className="order-first h-fit rounded-2xl border border-border bg-card p-6 text-center shadow-card lg:order-none">
          <div
            className={`relative mx-auto h-32 w-32 rounded-full ${coverDrag ? 'ring-2 ring-[#88b6ff] ring-offset-2 ring-offset-card' : ''}`}
            onDragOver={(e) => {
              e.preventDefault();
              setCoverDrag(true);
            }}
            onDragLeave={() => setCoverDrag(false)}
            onDrop={(e) => {
              e.preventDefault();
              setCoverDrag(false);
              const file = e.dataTransfer.files?.[0];
              if (file) void uploadAvatar(file);
            }}
          >
            <div className="flex h-full w-full items-center justify-center overflow-hidden rounded-full border border-border bg-muted text-2xl font-black text-foreground/70">
              {profile?.avatarUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={profile.avatarUrl}
                  alt={name || 'Profile photo'}
                  className="h-full w-full object-cover"
                />
              ) : (
                initialsFrom(name, profile?.email)
              )}
            </div>
            <button
              type="button"
              onClick={openFilePicker}
              disabled={avatarBusy || loading}
              aria-label="Change photo"
              className="absolute -end-1 bottom-1 flex h-9 w-9 items-center justify-center rounded-full border border-border bg-card text-foreground/80 shadow-sm transition hover:bg-muted disabled:opacity-60"
            >
              <Camera size={16} />
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) void uploadAvatar(file);
              }}
            />
          </div>

          {avatarBusy && (
            <p className="mt-2 text-[11px] font-bold uppercase tracking-wide text-muted-foreground">
              Uploading…
            </p>
          )}

          <p className="mt-4 truncate text-base font-black">{name || profile?.name || '—'}</p>
          <p className="mt-0.5 flex items-center justify-center gap-1.5 truncate text-xs font-medium text-muted-foreground">
            <Mail size={12} />
            {profile?.email || '—'}
          </p>
          <p className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-border bg-muted/50 px-3 py-1 text-[11px] font-bold capitalize text-foreground/75">
            <ShieldCheck size={12} />
            {profile?.role ? profile.role.replace(/_/g, ' ') : 'user'}
          </p>

          <div className="mt-3 flex justify-center">
            <NetworkStatusBadge showLabel />
          </div>

          <div className="mt-5 rounded-xl border border-dashed border-border bg-muted/25 px-3 py-3 text-[11px] font-medium leading-relaxed text-muted-foreground">
            Click the photo or drop an image here to update it. JPG, PNG, or WebP — up to 5MB.
          </div>

          <div className="mt-4 flex items-center justify-center gap-2">
            <button
              type="button"
              onClick={removeAvatar}
              disabled={avatarBusy || !profile?.avatarUrl}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg px-2.5 text-xs font-bold text-destructive transition hover:bg-destructive/10 disabled:pointer-events-none disabled:opacity-40"
            >
              <Trash2 size={14} />
              Remove
            </button>
            <PortButton
              variant="secondary"
              onClick={openFilePicker}
              disabled={avatarBusy || loading}
              className="h-9 text-xs"
            >
              Change photo
            </PortButton>
          </div>
        </aside>
      </div>
    </div>
  );
}
