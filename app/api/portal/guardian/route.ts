import { NextResponse } from 'next/server';
import {
  attendanceSummary,
  jsonDocuments,
  monthlyAttendance,
  num,
  requirePortalUser,
  safeRow,
  safeRows,
  type AttendanceRow,
} from '@/lib/portal-api';
import { portalsForNav } from '@/lib/portals';
import { permissionsFromRow, type GuardianPermissions } from '@/lib/guardian';
import type {
  PortalAttendance,
  PortalDocument,
  PortalGrade,
  PortalGuardianAnnouncement,
  PortalGuardianChild,
  PortalGuardianData,
  PortalInvoice,
  PortalPayment,
} from '@/lib/portal-types';

type ParentRow = {
  id: string;
  tenant_id: string | null;
  full_name: string | null;
  phone: string | null;
  email: string | null;
  occupation: string | null;
  address: string | null;
  is_guardian: boolean | null;
};

type LinkRow = {
  id: string;
  student_id: string;
  relationship: string | null;
  relationship_type?: string | null;
  is_primary: boolean | null;
  relationship_status?: string | null;
  receives_notifications?: boolean | null;
  can_view_academic_records?: boolean | null;
  can_view_financial_records?: boolean | null;
  can_pay_fees?: boolean | null;
  can_contact_institute?: boolean | null;
  emergency_contact?: boolean | null;
};

type ChildRow = {
  id: string;
  profile_id: string | null;
  student_code: string | null;
  full_name: string | null;
  email: string | null;
  phone: string | null;
  photo_url: string | null;
  class_id: string | null;
  program_id: string | null;
  status: string | null;
  student_level: string | null;
  enrollment_date: string | null;
  total_fees: number | null;
  paid_amount: number | null;
  outstanding_balance: number | null;
  attendance_percentage: number | null;
  average_grade: number | null;
  documents: unknown;
};

type ClassRow = { id: string; name: string | null; grade: string | null; program_id: string | null };
type ProgramRow = { id: string; name: string | null };
type ExamRow = { id: string; name: string };
type GradeRow = {
  id: string;
  exam_id: string | null;
  subject: string | null;
  score: number | null;
  max_score: number | null;
  percentage: number | null;
  grade: string | null;
  remarks: string | null;
  status: string | null;
  graded_at: string | null;
};
type InvoiceRow = {
  id: string;
  invoice_number: string;
  amount: number | null;
  total_amount: number | null;
  currency_code: string | null;
  exchange_rate: number | null;
  base_amount: number | null;
  base_paid_amount: number | null;
  base_outstanding_amount: number | null;
  base_currency_code: string | null;
  paid_amount: number | null;
  outstanding_amount: number | null;
  issue_date: string | null;
  due_date: string | null;
  status: string | null;
  description: string | null;
};
type PaymentRow = {
  id: string;
  payment_number: string;
  amount: number | null;
  currency_code: string | null;
  base_amount: number | null;
  base_currency_code: string | null;
  payment_date: string | null;
  payment_method: string | null;
  payment_type: string | null;
  status: string | null;
  reference_number: string | null;
  receipt_url: string | null;
};
type DocumentRow = {
  id: string;
  document_type: string | null;
  document_url: string;
  issue_date: string | null;
  expiry_date: string | null;
  issued_by: string | null;
  is_verified: boolean | null;
};
type AnnouncementRow = {
  id: string;
  title: string;
  content: string | null;
  type: string | null;
  priority: string | null;
  audience: string | null;
  publish_date: string | null;
  expiry_date: string | null;
  is_pinned: boolean | null;
  attachment_url: string | null;
  attachment_name: string | null;
};

const EMPTY_ATTENDANCE: PortalAttendance = {
  summary: attendanceSummary([]),
  recent: [],
  monthly: [],
};

function financeTotals(invoices: PortalInvoice[]) {
  const today = new Date().toISOString().slice(0, 10);
  return invoices.reduce(
    (acc, invoice) => {
      acc.billed += invoice.baseAmount;
      acc.paid += invoice.basePaidAmount;
      acc.outstanding += Math.max(0, invoice.baseOutstandingAmount);
      if (
        invoice.status === 'overdue' ||
        (invoice.dueDate && invoice.dueDate < today && invoice.baseOutstandingAmount > 0)
      ) {
        acc.overdue += Math.max(0, invoice.baseOutstandingAmount);
      }
      return acc;
    },
    { billed: 0, paid: 0, outstanding: 0, overdue: 0 }
  );
}

export async function GET() {
  // Same rule as student/teacher: anyone who may open Guardian in the nav
  // (guardians + CEO / Super Admin) can call this API. Unlinked accounts
  // still get an empty payload from the queries below.
  const auth = await requirePortalUser(
    (role) => portalsForNav(role).includes('guardian'),
    { allowGuardian: true }
  );
  if (!auth.ok) return NextResponse.json({ error: auth.error }, { status: auth.status });

  const { admin, user } = auth;
  const profile = {
    id: user.id,
    name: user.name || user.email || 'Guardian',
    email: user.email,
    phone: user.phone,
    avatarUrl: user.avatarUrl,
    role: user.role,
    tenantId: user.tenantId,
  };

  let guardian = await safeRow<ParentRow>(
    admin
      .from('parents')
      .select('id, tenant_id, full_name, phone, email, occupation, address, is_guardian')
      .eq('profile_id', user.id)
      .limit(1)
      .maybeSingle()
  );
  if (!guardian && user.email) {
    guardian = await safeRow<ParentRow>(
      admin
        .from('parents')
        .select('id, tenant_id, full_name, phone, email, occupation, address, is_guardian')
        .eq('email', user.email)
        .limit(1)
        .maybeSingle()
    );
  }

  const tenantId = guardian?.tenant_id || user.tenantId;
  const { data: tenantCurrency, error: tenantCurrencyError } = tenantId
    ? await admin.from('tenants').select('base_currency_code').eq('id', tenantId).maybeSingle()
    : { data: null, error: null };
  if (tenantCurrencyError) return NextResponse.json({ error: 'Unable to load organization currency.' }, { status: 503 });
  const baseCurrencyCode = tenantCurrency?.base_currency_code ?? 'AFN';

  const empty: PortalGuardianData = {
    portal: 'guardian',
    profile,
    baseCurrencyCode,
    guardian: null,
    children: [],
    announcements: [],
    summary: {
      children: 0,
      outstanding: 0,
      overdue: 0,
      averageAttendance: 0,
      averageGrade: 0,
    },
  };

  if (!guardian) return NextResponse.json(empty);

  const linksRaw = await safeRows<LinkRow>(
    admin
      .from('parent_students')
      .select(
        'id, student_id, relationship, relationship_type, is_primary, relationship_status, receives_notifications, can_view_academic_records, can_view_financial_records, can_pay_fees, can_contact_institute, emergency_contact'
      )
      .eq('parent_id', guardian.id)
  );
  // Only active links; inactive/revoked must not grant portal access.
  const links = linksRaw.filter(
    (link) => !link.relationship_status || link.relationship_status === 'active'
  );
  const studentIds = [...new Set(links.map((link) => link.student_id))];
  if (!studentIds.length) {
    return NextResponse.json({
      ...empty,
      guardian: {
        id: guardian.id,
        fullName: guardian.full_name,
        phone: guardian.phone,
        email: guardian.email,
        occupation: guardian.occupation,
        address: guardian.address,
        isGuardian: Boolean(guardian.is_guardian),
      },
    });
  }

  const announcementQuery = admin
    .from('announcements')
    .select(
      'id, title, content, type, priority, audience, publish_date, expiry_date, is_pinned, attachment_url, attachment_name'
    )
    .eq('status', 'published')
    .in('audience', ['all', 'parents', 'guardians'])
    .order('publish_date', { ascending: false })
    .limit(30);

  const [students, announcementRows] = await Promise.all([
    safeRows<ChildRow>(
      admin
        .from('students')
        .select(
          'id, profile_id, student_code, full_name, email, phone, photo_url, class_id, program_id, status, student_level, enrollment_date, total_fees, paid_amount, outstanding_balance, attendance_percentage, average_grade, documents'
        )
        .in('id', studentIds)
    ),
    safeRows<AnnouncementRow>(tenantId ? announcementQuery.eq('tenant_id', tenantId) : announcementQuery),
  ]);

  const classIds = [...new Set(
    students.map((row) => row.class_id).filter((value): value is string => Boolean(value))
  )];
  const programIds = [...new Set(
    students.map((row) => row.program_id).filter((value): value is string => Boolean(value))
  )];
  const [classRows, programRows] = await Promise.all([
    classIds.length
      ? safeRows<ClassRow>(
          admin.from('classes').select('id, name, grade, program_id').in('id', classIds)
        )
      : Promise.resolve([]),
    programIds.length
      ? safeRows<ProgramRow>(admin.from('programs').select('id, name').in('id', programIds))
      : Promise.resolve([]),
  ]);
  const classById = new Map(classRows.map((row) => [row.id, row]));
  const programById = new Map(programRows.map((row) => [row.id, row]));
  const linkByStudent = new Map(links.map((link) => [link.student_id, link]));

  const children: PortalGuardianChild[] = await Promise.all(
    students.map(async (student) => {
      const personIds = [student.id, student.profile_id].filter(
        (value): value is string => Boolean(value)
      );
      const [attendanceRows, gradeRows, invoiceRows, paymentRows, documentRows] =
        await Promise.all([
          safeRows<AttendanceRow>(
            admin
              .from('attendance')
              .select('id, person_id, date, status, check_in_time, check_out_time, late_minutes, remarks')
              .eq('person_type', 'student')
              .in('person_id', personIds)
              .order('date', { ascending: false })
              .limit(400)
          ),
          safeRows<GradeRow>(
            admin
              .from('grades')
              .select('id, exam_id, subject, score, max_score, percentage, grade, remarks, status, graded_at')
              .eq('student_id', student.id)
              .order('graded_at', { ascending: false })
              .limit(100)
          ),
          safeRows<InvoiceRow>(
            admin
              .from('invoices')
              .select('id, invoice_number, amount, total_amount, paid_amount, outstanding_amount, currency_code, exchange_rate, base_amount, base_paid_amount, base_outstanding_amount, base_currency_code, issue_date, due_date, status, description')
              .eq('student_id', student.id)
              .order('issue_date', { ascending: false })
              .limit(100)
          ),
          safeRows<PaymentRow>(
            admin
              .from('payments')
              .select('id, payment_number, amount, currency_code, base_amount, base_currency_code, payment_date, payment_method, payment_type, status, reference_number, receipt_url')
              .eq('student_id', student.id)
              .order('payment_date', { ascending: false })
              .limit(100)
          ),
          safeRows<DocumentRow>(
            admin
              .from('student_documents')
              .select('id, document_type, document_url, issue_date, expiry_date, issued_by, is_verified')
              .eq('student_id', student.id)
              .order('created_at', { ascending: false })
              .limit(50)
          ),
        ]);

      const examIds = [...new Set(
        gradeRows.map((row) => row.exam_id).filter((value): value is string => Boolean(value))
      )];
      const examRows = examIds.length
        ? await safeRows<ExamRow>(admin.from('exams').select('id, name').in('id', examIds))
        : [];
      const examById = new Map(examRows.map((row) => [row.id, row]));

      const results: PortalGrade[] = gradeRows.map((row) => ({
        id: row.id,
        examId: row.exam_id,
        examName: row.exam_id ? examById.get(row.exam_id)?.name ?? null : null,
        subject: row.subject,
        score: row.score == null ? null : num(row.score),
        maxScore: row.max_score == null ? null : num(row.max_score),
        percentage: row.percentage == null ? null : num(row.percentage),
        grade: row.grade,
        remarks: row.remarks,
        status: row.status,
        gradedAt: row.graded_at,
      }));

      const invoices: PortalInvoice[] = invoiceRows.map((row) => ({
        id: row.id,
        invoiceNumber: row.invoice_number,
        amount: num(row.amount),
        totalAmount: row.total_amount == null ? num(row.amount) : num(row.total_amount),
        paidAmount: num(row.paid_amount),
        outstandingAmount:
          row.outstanding_amount == null
            ? Math.max(0, (row.total_amount == null ? num(row.amount) : num(row.total_amount)) - num(row.paid_amount))
            : num(row.outstanding_amount),
        currencyCode: row.currency_code || 'AFN',
        baseAmount: num(row.base_amount ?? row.total_amount ?? row.amount),
        basePaidAmount: num(row.base_paid_amount ?? row.paid_amount),
        baseOutstandingAmount: num(row.base_outstanding_amount ?? row.outstanding_amount),
        baseCurrencyCode: row.base_currency_code || baseCurrencyCode,
        issueDate: row.issue_date,
        dueDate: row.due_date,
        status: row.status,
        description: row.description,
      }));

      const payments: PortalPayment[] = paymentRows.map((row) => ({
        id: row.id,
        paymentNumber: row.payment_number,
        amount: num(row.amount),
        currencyCode: row.currency_code || 'AFN',
        baseAmount: num(row.base_amount ?? row.amount),
        baseCurrencyCode: row.base_currency_code || baseCurrencyCode,
        paymentDate: row.payment_date,
        paymentMethod: row.payment_method,
        paymentType: row.payment_type,
        status: row.status,
        referenceNumber: row.reference_number,
        receiptUrl: row.receipt_url,
      }));

      const documents: PortalDocument[] = [
        ...jsonDocuments(student.documents),
        ...documentRows.map((row) => ({
          id: row.id,
          title: (row.document_type || 'document').replaceAll('_', ' '),
          documentType: row.document_type,
          url: row.document_url,
          issueDate: row.issue_date,
          expiryDate: row.expiry_date,
          issuedBy: row.issued_by,
          isVerified: Boolean(row.is_verified),
        })),
      ];

      const classRow = student.class_id ? classById.get(student.class_id) ?? null : null;
      const program = student.program_id
        ? programById.get(student.program_id) ?? null
        : classRow?.program_id
          ? programById.get(classRow.program_id) ?? null
          : null;
      const link = linkByStudent.get(student.id);
      const permissions: GuardianPermissions = permissionsFromRow(
        (link ?? {}) as unknown as Record<string, unknown>
      );
      const canAcademic = permissions.canViewAcademicRecords;
      const canFinancial = permissions.canViewFinancialRecords;

      const attendance: PortalAttendance =
        canAcademic && attendanceRows.length
          ? {
              summary: attendanceSummary(attendanceRows),
              recent: attendanceRows.slice(0, 60).map((row) => ({
                id: row.id,
                date: row.date,
                status: row.status,
                checkInTime: row.check_in_time,
                checkOutTime: row.check_out_time,
                lateMinutes: num(row.late_minutes),
                remarks: row.remarks,
              })),
              monthly: monthlyAttendance(attendanceRows),
            }
          : EMPTY_ATTENDANCE;

      const safeResults = canAcademic ? results : [];
      const safeInvoices = canFinancial ? invoices : [];
      const safePayments = canFinancial ? payments : [];
      const safeDocuments = canAcademic ? documents : [];

      return {
        id: student.id,
        studentCode: student.student_code || '—',
        fullName: student.full_name || 'Student',
        photoUrl: student.photo_url,
        email: student.email,
        phone: student.phone,
        className: classRow?.name ?? null,
        classGrade: classRow?.grade ?? null,
        programName: program?.name ?? null,
        status: student.status,
        studentLevel: student.student_level,
        relationship: link?.relationship_type || link?.relationship || null,
        isPrimary: Boolean(link?.is_primary),
        permissions,
        enrollmentDate: student.enrollment_date,
        attendancePercentage: canAcademic ? num(student.attendance_percentage) : 0,
        averageGrade: canAcademic ? num(student.average_grade) : 0,
        totalFees: canFinancial ? num(student.total_fees) : 0,
        paidAmount: canFinancial ? num(student.paid_amount) : 0,
        outstandingBalance: canFinancial ? num(student.outstanding_balance) : 0,
        attendance,
        results: safeResults,
        finance: {
          baseCurrencyCode,
          invoices: safeInvoices,
          payments: safePayments,
          totals: financeTotals(safeInvoices),
        },
        documents: safeDocuments,
      };
    })
  );

  children.sort((a, b) => a.fullName.localeCompare(b.fullName));

  const totals = children.reduce(
    (acc, child) => {
      acc.outstanding += Math.max(0, child.outstandingBalance);
      acc.overdue += child.finance.totals.overdue;
      acc.attendance += child.attendancePercentage;
      acc.grade += child.averageGrade;
      return acc;
    },
    { outstanding: 0, overdue: 0, attendance: 0, grade: 0 }
  );

  const announcements: PortalGuardianAnnouncement[] = announcementRows.map((row) => ({
    id: row.id,
    title: row.title,
    content: row.content,
    type: row.type,
    priority: row.priority,
    audience: row.audience,
    publishDate: row.publish_date,
    expiryDate: row.expiry_date,
    isPinned: Boolean(row.is_pinned),
    attachmentUrl: row.attachment_url,
    attachmentName: row.attachment_name,
  }));

  const data: PortalGuardianData = {
    portal: 'guardian',
    profile,
    baseCurrencyCode,
    guardian: {
      id: guardian.id,
      fullName: guardian.full_name,
      phone: guardian.phone,
      email: guardian.email,
      occupation: guardian.occupation,
      address: guardian.address,
      isGuardian: Boolean(guardian.is_guardian),
    },
    children,
    announcements,
    summary: {
      children: children.length,
      outstanding: totals.outstanding,
      overdue: totals.overdue,
      averageAttendance: children.length ? Math.round(totals.attendance / children.length) : 0,
      averageGrade: children.length ? Math.round(totals.grade / children.length) : 0,
    },
  };

  return NextResponse.json(data);
}
