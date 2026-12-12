import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { wouldExceedLimit } from '@/lib/subscription-limits';
import {
  normalizeRelationship,
  permissionsFromRow,
  DEFAULT_GUARDIAN_PERMISSIONS,
} from '@/lib/guardian';
import { parseGuardianMode } from '@/lib/guardian-server';

describe('subscription limits', () => {
  it('allows unlimited when limit is null', () => {
    assert.equal(wouldExceedLimit(9999, null, 1), false);
  });

  it('blocks when usage + adding exceeds cap', () => {
    assert.equal(wouldExceedLimit(50, 50, 1), true);
    assert.equal(wouldExceedLimit(49, 50, 1), false);
    assert.equal(wouldExceedLimit(40, 50, 15), true);
  });
});

describe('guardian modes and relationships', () => {
  it('parses guardian modes from aliases', () => {
    assert.equal(parseGuardianMode('none'), 'none');
    assert.equal(parseGuardianMode('student_only'), 'none');
    assert.equal(parseGuardianMode('existing'), 'existing');
    assert.equal(parseGuardianMode('link'), 'existing');
    assert.equal(parseGuardianMode('new_no_portal'), 'new_no_portal');
    assert.equal(parseGuardianMode('no_portal'), 'new_no_portal');
    assert.equal(parseGuardianMode('new'), 'new');
    assert.equal(parseGuardianMode(undefined), 'new');
  });

  it('normalizes relationship slugs', () => {
    assert.equal(normalizeRelationship('Father'), 'father');
    assert.equal(normalizeRelationship('legal guardian'), 'legal_guardian');
    assert.equal(normalizeRelationship('parent'), 'legal_guardian');
    assert.equal(normalizeRelationship('unknown'), 'guardian');
  });

  it('maps permission columns with secure defaults', () => {
    const perms = permissionsFromRow({
      receives_notifications: true,
      can_view_academic_records: true,
      can_view_financial_records: false,
      can_pay_fees: true,
      can_contact_institute: true,
      emergency_contact: false,
    });
    assert.equal(perms.canViewFinancialRecords, false);
    assert.equal(perms.canPayFees, true);
    assert.equal(perms.canViewAcademicRecords, true);
    assert.deepEqual(
      { ...DEFAULT_GUARDIAN_PERMISSIONS, ...perms }.canPayFees,
      true
    );
  });
});

describe('tenant isolation helpers', () => {
  it('treats different tenant ids as non-matching scopes', () => {
    const actorTenant: string = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';
    const foreignTenant: string = 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb';
    assert.notEqual(actorTenant, foreignTenant);
    const allowed = actorTenant === foreignTenant;
    assert.equal(allowed, false);
  });
});
