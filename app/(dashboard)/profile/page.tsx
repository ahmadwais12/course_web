'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Camera, Pencil, Save, Trash2 } from 'lucide-react';
import {
  ErrorBanner,
  InputField,
  PageHeader,
  PageSkeleton,
  PasswordField,
  PhoneField,
  PortButton,
  SectionPanel,
  StatusChip,
} from '@/components/ports';
import { toast } from '@/components/ui/Toast';
import { createClient } from '@/lib/supabase/client';
import { roleLabel } from '@/lib/rbac';

type Profile = {
  id: string;
  name: string;
  email: string;
  role: string;
  phone: string;
  address: string;
  avatarUrl?: string | null;
  isActive: boolean;
};

function initialsFrom(name?: string, email?: string) {
  const source = (name || email || 'U').trim();
  const parts = source.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  return source.slice(0, 2).toUpperCase();
}

export default function ProfilePage() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editing, setEditing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [avatarBusy, setAvatarBusy] = useState(false);
  const [photoDrag, setPhotoDrag] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordBusy, setPasswordBusy] = useState(false);
  const [passwordError, setPasswordError] = useState<string | null>(null);

  const applyProfile = (data: Profile) => {
    setProfile({
      id: data.id,
      name: data.name || '',
      email: data.email || '',
      role: data.role || 'user',
      phone: data.phone || '',
      address: data.address || '',
      avatarUrl: data.avatarUrl || null,
      isActive: data.isActive !== false,
    });
    setName(data.name || '');
    setPhone(data.phone || '');
    setAddress(data.address || '');
  };

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch('/api/profile');
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Failed to load profile');
        if (cancelled) return;
        applyProfile(data as Profile);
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

  const startEditing = () => {
    setEditing(true);
    setError(null);
  };

  const handleSave = async () => {
    if (!profile || saving || !editing) return;
    if (!name.trim()) {
      const message = 'Name is required';
      setError(message);
      toast.error(message);
      return;
    }
    setSaving(true);
    setError(null);
    try {
      const res = await fetch('/api/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          full_name: name.trim(),
          phone: phone.trim() || null,
          address: address.trim() || null,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to save profile');
      applyProfile(data as Profile);
      setEditing(false);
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
    setAddress(profile.address || '');
    setError(null);
    setEditing(false);
  };

  const uploadAvatar = async (file: File) => {
    if (avatarBusy || !editing) return;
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
    if (avatarBusy || !editing || !profile?.avatarUrl) return;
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

  const openFilePicker = () => {
    if (!editing) return;
    fileInputRef.current?.click();
  };
  const displayName = name || profile?.name || 'Your profile';

  if (loading) {
    return (
      <div className="flex w-full min-w-0 flex-col gap-4">
        <PageSkeleton />
      </div>
    );
  }

  return (
    <div className="flex w-full min-w-0 flex-col gap-5 text-slate-950 dark:text-slate-50">
      <PageHeader
        title="Profile"
        description="Manage your photo, contact details, and password."
        moreMenu={false}
        actions={
          editing ? (
            <>
              <PortButton variant="ghost" onClick={handleDiscard} disabled={saving}>
                Cancel
              </PortButton>
              <PortButton variant="primary" onClick={handleSave} disabled={saving}>
                <Save size={16} />
                {saving ? 'Saving…' : 'Save profile'}
              </PortButton>
            </>
          ) : (
            <PortButton variant="primary" onClick={startEditing}>
              <Pencil size={16} />
              Update profile
            </PortButton>
          )
        }
      />

      {error && <ErrorBanner message={error} />}

      <SectionPanel
        className={`w-full overflow-hidden ${photoDrag ? 'ring-2 ring-[#88b6ff] ring-offset-2 ring-offset-background' : ''}`}
        bodyClassName="p-0 sm:p-0"
      >
        <div className="h-1.5 w-full bg-[#88b6ff]" />
        <div
          className="flex w-full min-w-0 flex-col gap-5 bg-gradient-to-r from-[#88b6ff]/10 via-transparent to-transparent p-4 sm:flex-row sm:items-center sm:justify-between sm:p-6"
          onDragOver={(e) => {
            if (!editing) return;
            e.preventDefault();
            setPhotoDrag(true);
          }}
          onDragLeave={() => setPhotoDrag(false)}
          onDrop={(e) => {
            e.preventDefault();
            setPhotoDrag(false);
            if (!editing) return;
            const file = e.dataTransfer.files?.[0];
            if (file) void uploadAvatar(file);
          }}
        >
          <div className="flex min-w-0 items-center gap-4 sm:gap-5">
            <div className="relative shrink-0">
              <div className="flex h-24 w-24 items-center justify-center overflow-hidden rounded-2xl border-2 border-[#88b6ff]/50 bg-muted text-2xl font-black text-slate-800 shadow-sm dark:text-slate-100 sm:h-28 sm:w-28">
                {profile?.avatarUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={profile.avatarUrl}
                    alt={displayName}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  initialsFrom(name, profile?.email)
                )}
              </div>
              {editing ? (
                <button
                  type="button"
                  onClick={openFilePicker}
                  disabled={avatarBusy}
                  aria-label="Change photo"
                  className="absolute -end-1 -bottom-1 flex h-9 w-9 items-center justify-center rounded-full border border-border bg-card text-slate-700 shadow-sm transition hover:bg-muted disabled:opacity-60 dark:text-slate-200"
                >
                  <Camera size={16} />
                </button>
              ) : null}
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

            <div className="min-w-0">
              <p className="m-0 text-[11px] font-bold uppercase tracking-[0.16em] text-slate-600 dark:text-slate-300">
                Signed-in account
              </p>
              <h2 className="mt-1 mb-0 truncate text-2xl font-black tracking-tight sm:text-3xl">
                {displayName}
              </h2>
              <p className="mt-1 mb-0 truncate text-sm font-medium text-slate-600 dark:text-slate-300">
                {profile?.email || '—'}
              </p>
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <StatusChip label={roleLabel(profile?.role || 'user')} tone="blue" />
                <StatusChip
                  label={profile?.isActive ? 'Active' : 'Inactive'}
                  tone={profile?.isActive ? 'green' : 'gray'}
                />
              </div>
            </div>
          </div>

          {editing ? (
            <div className="flex flex-wrap items-center gap-2 sm:justify-end">
              <PortButton variant="secondary" onClick={openFilePicker} disabled={avatarBusy}>
                {avatarBusy ? 'Uploading…' : 'Change photo'}
              </PortButton>
              <PortButton
                variant="ghost"
                onClick={removeAvatar}
                disabled={avatarBusy || !profile?.avatarUrl}
              >
                <Trash2 size={14} />
                Remove photo
              </PortButton>
            </div>
          ) : null}
        </div>
      </SectionPanel>

      <div className="grid w-full min-w-0 grid-cols-1 gap-5 xl:grid-cols-2">
        <SectionPanel
          className="w-full"
          title="Account details"
          description={
            editing
              ? 'Change your name, phone, and address, then save.'
              : 'Click Update profile to change these details.'
          }
        >
          <div className="grid w-full min-w-0 gap-4 sm:grid-cols-2">
            <InputField
              label="Full name"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              disabled={!editing || saving}
              placeholder="Your full name"
            />
            <InputField
              label="Email"
              value={profile?.email || ''}
              disabled
              hint="Ask an administrator to change your sign-in email."
            />
            <PhoneField
              label="Phone"
              value={phone}
              onChange={setPhone}
              disabled={!editing || saving}
              placeholder="Optional"
            />
            <InputField
              label="Role"
              value={roleLabel(profile?.role || 'user')}
              disabled
              hint="Your role is managed by an administrator."
            />
            <InputField
              label="Address"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              disabled={!editing || saving}
              placeholder="Optional"
              containerClassName="sm:col-span-2"
            />
          </div>
        </SectionPanel>

        <SectionPanel
          className="w-full"
          title="Password"
          description="Enter your current password, then choose a new one."
        >
          <form onSubmit={handlePassword} className="flex w-full min-w-0 flex-col gap-4">
            {passwordError && <ErrorBanner message={passwordError} />}
            <PasswordField
              label="Current password"
              autoComplete="current-password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              disabled={passwordBusy}
              placeholder="••••••••"
            />
            <div className="grid w-full min-w-0 gap-4 sm:grid-cols-2">
              <PasswordField
                label="New password"
                autoComplete="new-password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                disabled={passwordBusy}
                hint="At least 8 characters."
              />
              <PasswordField
                label="Confirm new password"
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                disabled={passwordBusy}
              />
            </div>
            <div className="flex justify-end">
              <PortButton variant="primary" type="submit" disabled={passwordBusy}>
                {passwordBusy ? 'Updating…' : 'Update password'}
              </PortButton>
            </div>
          </form>
        </SectionPanel>
      </div>
    </div>
  );
}
