import test from 'node:test';
import assert from 'node:assert/strict';
import { getDashboardPathForRole } from './dashboardRoutes.js';

test('returns the correct dashboard route for each role', () => {
  assert.equal(getDashboardPathForRole('admin'), '/admin/dashboard');
  assert.equal(getDashboardPathForRole('hr'), '/hr/dashboard');
  assert.equal(getDashboardPathForRole('manager'), '/manager/dashboard');
  assert.equal(getDashboardPathForRole('employee'), '/employee/dashboard');
  assert.equal(getDashboardPathForRole('guest'), '/dashboard');
});
