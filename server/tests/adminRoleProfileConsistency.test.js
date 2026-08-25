import test from 'node:test';
import assert from 'node:assert/strict';
import { validateRoleAssignment } from '../utils/roleProfileConsistency.js';

test('allows admin role without an employee profile', () => {
  const result = validateRoleAssignment({ role: 'admin', existingEmployeeProfile: null });

  assert.equal(result.allowed, true);
  assert.equal(result.message, undefined);
});

test('allows staff roles when an employee profile exists', () => {
  const result = validateRoleAssignment({ role: 'manager', existingEmployeeProfile: { user: 'user-1' } });

  assert.equal(result.allowed, true);
});

test('blocks staff roles when no employee profile exists', () => {
  const result = validateRoleAssignment({ role: 'hr', existingEmployeeProfile: null });

  assert.equal(result.allowed, false);
  assert.match(result.message, /employee profile/i);
});
