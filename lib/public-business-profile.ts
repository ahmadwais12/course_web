import { createSupabaseAdminClient } from '@/lib/supabase/admin';
import { coverUrlFromRow } from '@/lib/business';
import { getBusinessBySlugForPreview, getPublicBusinessBySlug, type PublicBusiness } from '@/lib/public-business';

export type PublicBranch = {
  id: string;
  name: string;
  slug: string;
  isActive: boolean;
  coverUrl: string | null;
  logoUrl: string | null;
};

export type ProfileProgram = {
  id: string;
  name: string;
  code: string | null;
  description: string | null;
  duration: string | null;
  status: string | null;
};

export type ProfileClass = {
  id: string;
  name: string;
  grade: string | null;
  year: string | null;
};

export type ProfileSlot = {
  id: string;
  day: number;
  start: string;
  end: string;
  subject: string;
  className: string;
  room: string | null;
  teacher: string | null;
};

export type ProfileStaff = {
  id: string;
  name: string;
  designation: string | null;
  department: string | null;
  photoUrl: string | null;
};

export type PublicBusinessProfile = {
  business: PublicBusiness;
  branches: PublicBranch[];
  gallery: string[];
  counts: {
    branches: number;
    programs: number;
    classes: number;
    subjects: number;
    students: number;
    staff: number;
  };
  programs: ProfileProgram[];
  classes: ProfileClass[];
  timetable: ProfileSlot[];
  staff: ProfileStaff[];
};

export const DAY_NAMES = [
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
  'Sunday',
] as const;

type Row = Record<string, unknown>;

function str(value: unknown): string | null {
  const text = String(value ?? '').trim();
  return text ? text : null;
}

function hhmm(value: unknown): string {
  const raw = String(value ?? '');
  return /^\d{2}:\d{2}/.test(raw) ? raw.slice(0, 5) : raw;
}

async function safeRows(
  query: PromiseLike<{ data: unknown; error: { message?: string } | null }>
): Promise<Row[]> {
  try {
    const { data, error } = await query;
    if (error) return [];
    return Array.isArray(data) ? (data as Row[]) : [];
  } catch {
    return [];
  }
}

function settingsGallery(settings: unknown): string[] {
  if (!settings || typeof settings !== 'object') return [];
  const gallery = (settings as Record<string, unknown>).gallery;
  if (!Array.isArray(gallery)) return [];
  return gallery.map((item) => str(item)).filter((item): item is string => Boolean(item));
}

export async function getPublicBusinessProfile(
  slug: string
): Promise<PublicBusinessProfile | null> {
  const business = await getPublicBusinessBySlug(slug);
  if (!business) return null;
  return buildProfile(business);
}

export async function getPublicBusinessProfileForPreview(
  slug: string
): Promise<PublicBusinessProfile | null> {
  const business = await getBusinessBySlugForPreview(slug);
  if (!business) return null;
  return buildProfile(business);
}

async function buildProfile(business: PublicBusiness): Promise<PublicBusinessProfile> {
  const empty: PublicBusinessProfile = {
    business,
    branches: [],
    gallery: [],
    counts: { branches: 0, programs: 0, classes: 0, subjects: 0, students: 0, staff: 0 },
    programs: [],
    classes: [],
    timetable: [],
    staff: [],
  };

  try {
    const admin = createSupabaseAdminClient();

    const branchRows = await safeRows(
      admin
        .from('tenants')
        .select('id, name, slug, is_active, logo_url, settings')
        .eq('parent_tenant_id', business.id)
        .order('name')
    );

    const branches: PublicBranch[] = branchRows.map((row) => ({
      id: String(row.id),
      name: String(row.name || row.slug || 'Branch'),
      slug: String(row.slug || ''),
      isActive: row.is_active !== false,
      coverUrl: coverUrlFromRow({
        cover_url: (row as { cover_url?: string | null }).cover_url ?? null,
        settings: (row.settings as Record<string, unknown> | null) ?? null,
      }),
      logoUrl: str(row.logo_url),
    }));

    const activeBranchIds = branches.filter((branch) => branch.isActive).map((b) => b.id);
    const scope = [business.id, ...activeBranchIds];

    const [classRows, programRows, timetableRows, subjectRows, roomRows, staffRows, studentCount] =
      await Promise.all([
        safeRows(
          admin
            .from('classes')
            .select('id, tenant_id, name, grade, year, active')
            .in('tenant_id', scope)
            .order('name')
        ),
        safeRows(
          admin
            .from('programs')
            .select('id, name, code, description, duration, status, tenant_id')
            .in('tenant_id', scope)
            .order('name')
        ),
        safeRows(
          admin
            .from('timetables')
            .select(
              'id, tenant_id, class_id, subject_id, teacher_id, room_id, day_of_week, start_time, end_time, is_active'
            )
            .in('tenant_id', scope)
            .eq('is_active', true)
            .order('day_of_week')
            .order('start_time')
        ),
        safeRows(
          admin
            .from('subjects')
            .select('id, name')
            .in('tenant_id', scope)
            .order('name')
        ),
        safeRows(
          admin
            .from('rooms')
            .select('id, name, building')
            .in('tenant_id', scope)
            .order('name')
        ),
        safeRows(
          admin
            .from('staff')
            .select('id, full_name, designation, department, photo_url, status')
            .in('tenant_id', scope)
            .order('full_name')
            .limit(60)
        ),
        (async () => {
          try {
            const { count } = await admin
              .from('students')
              .select('id', { count: 'exact', head: true })
              .in('tenant_id', scope);
            return count ?? 0;
          } catch {
            return 0;
          }
        })(),
      ]);

    const classes: ProfileClass[] = classRows
      .filter((row) => row.active !== false)
      .map((row) => ({
        id: String(row.id),
        name: String(row.name || 'Class'),
        grade: str(row.grade),
        year: str(row.year),
      }));
    const classById = new Map(classes.map((item) => [item.id, item]));

    const programs: ProfileProgram[] = programRows.map((row) => ({
      id: String(row.id),
      name: String(row.name || 'Program'),
      code: str(row.code),
      description: str(row.description),
      duration: str(row.duration),
      status: str(row.status),
    }));

    const subjectById = new Map(
      subjectRows.map((row) => [String(row.id), String(row.name || 'Subject')])
    );
    const roomById = new Map(roomRows.map((row) => [String(row.id), String(row.name || '')]));

    const teacherIds = [
      ...new Set(
        timetableRows
          .map((row) => str(row.teacher_id))
          .filter((id): id is string => Boolean(id))
      ),
    ];
    const teacherById = new Map<string, string>();
    if (teacherIds.length) {
      const teacherRows = await safeRows(
        admin.from('users').select('id, full_name').in('id', teacherIds)
      );
      for (const row of teacherRows) {
        teacherById.set(String(row.id), String(row.full_name || ''));
      }
    }

    const staff: ProfileStaff[] = staffRows
      .filter((row) => row.status == null || row.status === 'active')
      .map((row) => ({
        id: String(row.id),
        name: String(row.full_name || 'Staff member'),
        designation: str(row.designation),
        department: str(row.department),
        photoUrl: str(row.photo_url),
      }));

    const timetable: ProfileSlot[] = timetableRows.map((row) => {
      const classId = str(row.class_id) ?? '';
      const teacherId = str(row.teacher_id) ?? '';
      return {
        id: String(row.id),
        day: Number(row.day_of_week) || 1,
        start: hhmm(row.start_time),
        end: hhmm(row.end_time),
        subject: subjectById.get(str(row.subject_id) ?? '') || 'Subject',
        className: classById.get(classId)?.name || 'Class',
        room: roomById.get(str(row.room_id) ?? '') || null,
        teacher: teacherById.get(teacherId) || null,
      };
    });

    const gallery = [
      ...new Set(
        [
          coverUrlFromRow(business),
          business.logo_url,
          ...settingsGallery(business.settings),
          ...branches.flatMap((branch) => [
            branch.coverUrl,
            branch.logoUrl,
            ...settingsGallery(
              branchRows.find((row) => String(row.id) === branch.id)?.settings ?? null
            ),
          ]),
        ].filter((src): src is string => Boolean(src))
      ),
    ];

    return {
      business,
      branches,
      gallery,
      counts: {
        branches: activeBranchIds.length,
        programs: programs.length,
        classes: classes.length,
        subjects: subjectById.size,
        students: studentCount,
        staff: staff.length,
      },
      programs,
      classes,
      timetable,
      staff,
    };
  } catch {
    return empty;
  }
}
