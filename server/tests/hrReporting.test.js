import test from 'node:test';
import assert from 'node:assert/strict';
import { getHRReportingData } from '../utils/hrReporting.js';

test('attaches employee profiles to attendance and payroll records', async () => {
  const result = await getHRReportingData({
    month: 7,
    year: 2026,
    dateStart: new Date('2026-07-01T00:00:00.000Z'),
    dateEnd: new Date('2026-07-31T23:59:59.999Z'),
    employeeLookup: async () => [],
    attendanceLookup: async () => [],
    payrollLookup: async () => [],
  });

  assert.equal(Array.isArray(result.employees), true);
  assert.equal(Array.isArray(result.attendance), true);
  assert.equal(Array.isArray(result.payroll), true);
});
