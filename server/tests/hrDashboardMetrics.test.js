import test from 'node:test';
import assert from 'node:assert/strict';
import { getHREmployeeSummaryCounts } from '../utils/hrDashboardMetrics.js';

test('builds employee summary counts from employee profile data', async () => {
  const result = await getHREmployeeSummaryCounts({
    countEmployees: async () => 12,
    countActiveEmployees: async () => 10,
    countInactiveEmployees: async () => 2,
  });

  assert.deepEqual(result, { total: 12, active: 10, inactive: 2 });
});
