'use client';

import { useCallback, useEffect, useState } from 'react';
import { Clock3, ShieldCheck } from 'lucide-react';
import { PageSkeleton, ErrorBanner, InputField, PageHeader, PortButton, SectionPanel, Skeleton, Dropdown } from '@/components/ports';
import { toast } from '@/components/ui/Toast';

type Unit = 'minutes' | 'hours' | 'days';
const UNIT_MINUTES: Record<Unit, number> = { minutes: 1, hours: 60, days: 1440 };
const UNIT_OPTIONS = [
  { value: 'minutes', label: 'Minutes' },
  { value: 'hours', label: 'Hours' },
  { value: 'days', label: 'Days' },
];

function fromMinutes(minutes: number): { amount: string; unit: Unit } {
  if (minutes > 0 && minutes % 1440 === 0) return { amount: String(minutes / 1440), unit: 'days' };
  if (minutes > 0 && minutes % 60 === 0) return { amount: String(minutes / 60), unit: 'hours' };
  return { amount: String(minutes), unit: 'minutes' };
}

export default function SessionManagementPage() {
  const [amount, setAmount] = useState('0');
  const [unit, setUnit] = useState<Unit>('minutes');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/admin/session-policy');
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Could not load session policy');
      const value = fromMinutes(Number(data.forceLoginAfterMinutes) || 0);
      setAmount(value.amount);
      setUnit(value.unit);
      setError(null);
    } catch (e) {
      const message = e instanceof Error ? e.message : 'Could not load session policy';
      setError(message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void load(); }, [load]);

  const save = async () => {
    const value = Number(amount);
    if (!Number.isInteger(value) || value < 0) {
      setError('Enter a whole number greater than or equal to zero.');
      return;
    }
    setSaving(true);
    setError(null);
    try {
      const response = await fetch('/api/admin/session-policy', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ forceLoginAfterMinutes: value * UNIT_MINUTES[unit] }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Could not save session policy');
      toast.success('Session policy saved');
      await load();
    } catch (e) {
      const message = e instanceof Error ? e.message : 'Could not save session policy';
      setError(message);
      toast.error(message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <PageSkeleton />;
  return (
    <div className="min-w-0 space-y-4 animate-fade-up">
      <PageHeader
        title="Session Management"
        description="Choose how long users can stay signed in before they must verify their credentials again."
        pill={loading ? 'LOADING…' : 'SECURITY'}
        pillTone={loading ? 'neutral' : 'live'}
        actions={<PortButton variant="primary" onClick={() => void save()} disabled={loading || saving}>
          {saving ? 'Saving…' : 'Save policy'}
        </PortButton>}
      />
      {error && <ErrorBanner message={error} />}
      <SectionPanel title="Require sign-in again" description="This policy applies to users in this institute and is checked on each request.">
        {loading ? <Skeleton className="h-28 w-full" /> : (
          <div className="grid gap-5 md:grid-cols-[minmax(0,1fr)_minmax(180px,0.7fr)] md:items-end">
            <InputField
              label="Force login after"
              type="number"
              min={0}
              step={1}
              value={amount}
              onChange={(event) => setAmount(event.target.value)}
              hint="Set to 0 to disable automatic re-authentication. Manual Force Login actions still take effect."
            />
            <Dropdown label="Time unit" value={unit} onChange={(value) => setUnit(value as Unit)} options={UNIT_OPTIONS} />
          </div>
        )}
      </SectionPanel>
      <SectionPanel title="How this works" description="The timer starts from the user's most recent successful sign-in.">
        <div className="flex items-start gap-3 text-sm text-muted-foreground">
          <div className="rounded-xl bg-primary/10 p-2 text-primary"><ShieldCheck size={18} /></div>
          <p className="m-0">When the interval expires, the next page or API request ends the session and sends the user to sign in again. Their requested page is restored after a successful sign-in.</p>
          <Clock3 size={18} className="hidden shrink-0 sm:block" />
        </div>
      </SectionPanel>
    </div>
  );
}
