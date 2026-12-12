import type { createSupabaseAdminClient } from '@/lib/supabase/admin';
import { createInAppNotification } from '@/lib/notify';

type AdminClient = ReturnType<typeof createSupabaseAdminClient>;

export type GuardianNotifyChannel =
  | 'attendance'
  | 'academic'
  | 'payment'
  | 'announcement'
  | 'enrollment'
  | 'general';

type LinkRow = {
  parent_id: string;
  receives_notifications: boolean | null;
  relationship_status: string | null;
  can_view_academic_records: boolean | null;
  can_view_financial_records: boolean | null;
};

type ParentRow = {
  id: string;
  profile_id: string | null;
  full_name: string | null;
};

type SettingsRow = {
  user_id: string;
  email_notifications?: boolean | null;
  sms_notifications?: boolean | null;
  push_notifications?: boolean | null;
  attendance_notifications?: boolean | null;
  payment_notifications?: boolean | null;
  academic_notifications?: boolean | null;
  announcement_notifications?: boolean | null;
};

function channelAllowedBySettings(
  settings: SettingsRow | null | undefined,
  channel: GuardianNotifyChannel
): boolean {
  if (!settings) return true;
  if (settings.push_notifications === false && settings.email_notifications === false) {
    // treat as “mute all in-app operational” only if push explicitly false — still allow in-app
  }
  switch (channel) {
    case 'attendance':
      return settings.attendance_notifications !== false;
    case 'payment':
      return settings.payment_notifications !== false;
    case 'academic':
    case 'enrollment':
      return settings.academic_notifications !== false;
    case 'announcement':
      return settings.announcement_notifications !== false;
    default:
      return true;
  }
}

function channelAllowedByLink(link: LinkRow, channel: GuardianNotifyChannel): boolean {
  if (link.receives_notifications === false) return false;
  if (link.relationship_status && link.relationship_status !== 'active') return false;
  if (channel === 'academic' || channel === 'attendance' || channel === 'enrollment') {
    return link.can_view_academic_records !== false;
  }
  if (channel === 'payment') {
    return link.can_view_financial_records !== false;
  }
  return true;
}

/** Resolve auth user ids for guardians linked to a student who should receive this channel. */
export async function listGuardianNotifierIds(
  admin: AdminClient,
  studentId: string,
  channel: GuardianNotifyChannel = 'general'
): Promise<{ userIds: string[]; tenantId: string | null }> {
  const { data: student } = await admin
    .from('students')
    .select('id, tenant_id, full_name')
    .eq('id', studentId)
    .maybeSingle();
  const tenantId = (student as { tenant_id?: string | null } | null)?.tenant_id ?? null;

  const { data: links } = await admin
    .from('parent_students')
    .select(
      'parent_id, receives_notifications, relationship_status, can_view_academic_records, can_view_financial_records'
    )
    .eq('student_id', studentId);

  const eligibleLinks = ((links ?? []) as LinkRow[]).filter((link) =>
    channelAllowedByLink(link, channel)
  );
  if (!eligibleLinks.length) return { userIds: [], tenantId };

  const parentIds = [...new Set(eligibleLinks.map((l) => l.parent_id))];
  const { data: parents } = await admin
    .from('parents')
    .select('id, profile_id, full_name')
    .in('id', parentIds);

  const profileIds = ((parents ?? []) as ParentRow[])
    .map((p) => p.profile_id)
    .filter((id): id is string => Boolean(id));

  if (!profileIds.length) return { userIds: [], tenantId };

  const { data: settings } = await admin
    .from('notification_settings')
    .select(
      'user_id, email_notifications, sms_notifications, push_notifications, attendance_notifications, payment_notifications, academic_notifications, announcement_notifications'
    )
    .in('user_id', profileIds);

  const settingsByUser = new Map(
    ((settings ?? []) as SettingsRow[]).map((row) => [row.user_id, row])
  );

  const userIds = profileIds.filter((userId) =>
    channelAllowedBySettings(settingsByUser.get(userId), channel)
  );

  return { userIds: [...new Set(userIds)], tenantId };
}

export async function notifyGuardiansForStudent(opts: {
  admin: AdminClient;
  studentId: string;
  title: string;
  message: string;
  channel?: GuardianNotifyChannel;
  priority?: 'low' | 'normal' | 'high' | 'urgent';
  actionUrl?: string | null;
  data?: Record<string, unknown> | null;
}) {
  const channel = opts.channel ?? 'general';
  const { userIds, tenantId } = await listGuardianNotifierIds(
    opts.admin,
    opts.studentId,
    channel
  );

  const results = [];
  for (const userId of userIds) {
    results.push(
      await createInAppNotification({
        admin: opts.admin,
        userId,
        tenantId,
        title: opts.title,
        message: opts.message,
        type: channel === 'payment' ? 'financial' : channel === 'attendance' ? 'attendance' : 'academic',
        priority: opts.priority ?? 'normal',
        actionUrl: opts.actionUrl ?? '/guardian',
        data: { ...(opts.data ?? {}), student_id: opts.studentId, channel },
      })
    );
  }
  return { notified: results.filter((r) => r.id).length, attempted: userIds.length };
}

/** Attendance threshold: notify when recent absence rate exceeds threshold (default 25%). */
export async function maybeNotifyAttendanceDrop(opts: {
  admin: AdminClient;
  studentId: string;
  studentName?: string | null;
  lookbackDays?: number;
  thresholdPercent?: number;
}) {
  const lookback = opts.lookbackDays ?? 30;
  const threshold = opts.thresholdPercent ?? 25;
  const since = new Date();
  since.setDate(since.getDate() - lookback);
  const sinceStr = since.toISOString().slice(0, 10);

  const { data: student } = await opts.admin
    .from('students')
    .select('id, profile_id, full_name')
    .eq('id', opts.studentId)
    .maybeSingle();
  const personIds = [
    opts.studentId,
    (student as { profile_id?: string | null } | null)?.profile_id,
  ].filter(Boolean) as string[];

  const { data: rows } = await opts.admin
    .from('attendance')
    .select('status')
    .eq('person_type', 'student')
    .in('person_id', personIds)
    .gte('date', sinceStr)
    .limit(200);

  const list = (rows ?? []) as { status: string | null }[];
  if (list.length < 5) return { notified: false, rate: 0 };

  const absent = list.filter((r) => String(r.status).toLowerCase() === 'absent').length;
  const rate = Math.round((absent / list.length) * 100);
  if (rate < threshold) return { notified: false, rate };

  const name =
    opts.studentName ||
    (student as { full_name?: string | null } | null)?.full_name ||
    'Student';
  await notifyGuardiansForStudent({
    admin: opts.admin,
    studentId: opts.studentId,
    channel: 'attendance',
    priority: 'high',
    title: 'Attendance alert',
    message: `${name}'s absence rate is ${rate}% over the last ${lookback} days (threshold ${threshold}%).`,
    actionUrl: '/guardian/attendance',
    data: { absence_rate: rate, lookback_days: lookback },
  });
  return { notified: true, rate };
}
