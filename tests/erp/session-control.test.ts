import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { forceLoginUrl, getSessionControlState } from '@/lib/session-control';

describe('forced session controls', () => {
  it('allows a valid session with no pending controls', () => {
    assert.equal(getSessionControlState({
      forceLogoutAt: null, requireReauth: false, requireReauthAt: null, lastCredentialCheckAt: null, isActive: true, tokenIssuedAt: Date.now(),
    }), 'active');
  });

  it('rejects tokens issued before force logout and accepts a later login', () => {
    const logoutAt = '2026-12-01T10:00:00.000Z';
    assert.equal(getSessionControlState({
      forceLogoutAt: logoutAt, requireReauth: false, requireReauthAt: null, lastCredentialCheckAt: null, isActive: true,
      tokenIssuedAt: Date.parse('2026-12-01T09:59:00.000Z'),
    }), 'FORCE_LOGOUT');
    assert.equal(getSessionControlState({
      forceLogoutAt: logoutAt, requireReauth: false, requireReauthAt: null, lastCredentialCheckAt: null, isActive: true,
      tokenIssuedAt: Date.parse('2026-12-01T10:01:00.000Z'),
    }), 'active');
  });

  it('requires credential verification and preserves the protected destination', () => {
    assert.equal(getSessionControlState({
      forceLogoutAt: null, requireReauth: true, requireReauthAt: '2026-12-01T10:00:00.000Z',
      lastCredentialCheckAt: '2026-12-01T09:00:00.000Z', isActive: true, tokenIssuedAt: Date.now(),
    }), 'FORCE_LOGIN_REQUIRED');
    const url = forceLoginUrl(new URL('https://example.test/reports/weekly?range=30'));
    assert.equal(url.pathname, '/login');
    assert.equal(url.searchParams.get('reason'), 'force_login');
    assert.equal(url.searchParams.get('callbackUrl'), '/reports/weekly?range=30');
    assert.equal(getSessionControlState({
      forceLogoutAt: null, requireReauth: true, requireReauthAt: '2026-12-01T10:00:00.000Z',
      lastCredentialCheckAt: '2026-12-01T10:01:00.000Z', isActive: true, tokenIssuedAt: Date.now(),
    }), 'active');
  });

  it('automatically requires sign-in when the configured interval expires', () => {
    const common = {
      forceLogoutAt: null,
      requireReauth: false,
      requireReauthAt: null,
      lastCredentialCheckAt: '2026-12-01T10:00:00.000Z',
      isActive: true,
      tokenIssuedAt: Date.parse('2026-12-01T10:00:00.000Z'),
      forceLoginAfterMinutes: 60,
      now: Date.parse('2026-12-01T11:00:00.000Z'),
    };
    assert.equal(getSessionControlState(common), 'FORCE_LOGIN_REQUIRED');
    assert.equal(getSessionControlState({ ...common, forceLoginAfterMinutes: 0 }), 'active');
  });
});
