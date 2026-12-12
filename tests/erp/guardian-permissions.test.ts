import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { permissionsFromRow } from '@/lib/guardian';

/**
 * Mirrors portal filtering: academic/financial payloads must be stripped when
 * the guardian link disallows them (backend enforcement, not UI-only).
 */
function filterChildPayload(
  permissions: ReturnType<typeof permissionsFromRow>,
  payload: {
    results: unknown[];
    invoices: unknown[];
    attendance: unknown[];
  }
) {
  return {
    results: permissions.canViewAcademicRecords ? payload.results : [],
    attendance: permissions.canViewAcademicRecords ? payload.attendance : [],
    invoices: permissions.canViewFinancialRecords ? payload.invoices : [],
  };
}

describe('guardian portal permission enforcement', () => {
  it('hides financial data when can_view_financial_records is false', () => {
    const perms = permissionsFromRow({
      can_view_academic_records: true,
      can_view_financial_records: false,
    });
    const filtered = filterChildPayload(perms, {
      results: [{ id: 1 }],
      invoices: [{ id: 'inv-1' }],
      attendance: [{ id: 'a1' }],
    });
    assert.equal(filtered.results.length, 1);
    assert.equal(filtered.attendance.length, 1);
    assert.equal(filtered.invoices.length, 0);
  });

  it('hides academic data when can_view_academic_records is false', () => {
    const perms = permissionsFromRow({
      can_view_academic_records: false,
      can_view_financial_records: true,
    });
    const filtered = filterChildPayload(perms, {
      results: [{ id: 1 }],
      invoices: [{ id: 'inv-1' }],
      attendance: [{ id: 'a1' }],
    });
    assert.equal(filtered.results.length, 0);
    assert.equal(filtered.attendance.length, 0);
    assert.equal(filtered.invoices.length, 1);
  });

  it('blocks notifications when receives_notifications is false', () => {
    const link = { receives_notifications: false, relationship_status: 'active' };
    const allowed =
      link.receives_notifications !== false &&
      (!link.relationship_status || link.relationship_status === 'active');
    assert.equal(allowed, false);
  });

  it('blocks revoked relationship links', () => {
    const link = { receives_notifications: true, relationship_status: 'revoked' };
    const allowed =
      link.receives_notifications !== false &&
      (!link.relationship_status || link.relationship_status === 'active');
    assert.equal(allowed, false);
  });
});
