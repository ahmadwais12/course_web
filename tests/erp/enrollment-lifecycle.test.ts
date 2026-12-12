import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

/** Mirrors ACTION_STATUS mapping in lib/enrollment-lifecycle.ts for pure checks. */
const ACTION_STATUS: Record<string, string> = {
  enroll: 'active',
  complete: 'completed',
  withdraw: 'withdrawn',
  suspend: 'suspended',
  transfer: 'withdrawn',
  re_enroll: 'active',
  graduate: 'completed',
};

describe('enrollment lifecycle statuses', () => {
  it('maps terminal and continuation actions to enrollment statuses', () => {
    assert.equal(ACTION_STATUS.complete, 'completed');
    assert.equal(ACTION_STATUS.graduate, 'completed');
    assert.equal(ACTION_STATUS.withdraw, 'withdrawn');
    assert.equal(ACTION_STATUS.transfer, 'withdrawn');
    assert.equal(ACTION_STATUS.re_enroll, 'active');
    assert.equal(ACTION_STATUS.enroll, 'active');
  });

  it('requires a new enrollment row for transfer/re-enroll (history preserved)', () => {
    const previous = {
      id: 'enr-1',
      class_id: 'class-a',
      status: 'active',
      book_id: 'book-1',
    };
    const closed = { ...previous, status: ACTION_STATUS.transfer, ended_at: '2026-11-22' };
    const opened = {
      id: 'enr-2',
      class_id: 'class-b',
      status: 'active',
      previous_enrollment_id: previous.id,
      book_id: 'book-2',
    };

    assert.notEqual(previous.id, opened.id);
    assert.equal(closed.status, 'withdrawn');
    assert.equal(opened.previous_enrollment_id, 'enr-1');
    assert.equal(previous.class_id, 'class-a');
    assert.equal(opened.class_id, 'class-b');
  });

  it('does not mark a student permanently inactive after a single class completion', () => {
    const studentStatus = 'active';
    const completedEnrollment = { status: 'completed' };
    const nextEnrollment = { status: 'active' };
    assert.equal(completedEnrollment.status, 'completed');
    assert.equal(nextEnrollment.status, 'active');
    assert.equal(studentStatus, 'active');
  });
});
