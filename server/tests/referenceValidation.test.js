import test from 'node:test';
import assert from 'node:assert/strict';
import { validateDepartmentDesignationLink, validateUserReference } from '../utils/referenceValidation.js';

test('accepts a designation that belongs to the selected department', async () => {
  const result = await validateDepartmentDesignationLink({
    departmentId: '507f1f77bcf86cd799439011',
    designationId: '507f1f77bcf86cd799439012',
    departmentLookup: () => ({ _id: '507f1f77bcf86cd799439011' }),
    designationLookup: () => ({ _id: '507f1f77bcf86cd799439012', department: '507f1f77bcf86cd799439011' }),
  });

  assert.equal(result.valid, true);
});

test('rejects a designation that belongs to another department', async () => {
  const result = await validateDepartmentDesignationLink({
    departmentId: '507f1f77bcf86cd799439011',
    designationId: '507f1f77bcf86cd799439012',
    departmentLookup: () => ({ _id: '507f1f77bcf86cd799439011' }),
    designationLookup: () => ({ _id: '507f1f77bcf86cd799439012', department: '507f1f77bcf86cd799439013' }),
  });

  assert.equal(result.valid, false);
  assert.match(result.message, /does not belong/i);
});

test('rejects a missing user reference', async () => {
  const result = await validateUserReference({
    userId: '507f1f77bcf86cd799439021',
    userLookup: () => null,
  });

  assert.equal(result.valid, false);
  assert.match(result.message, /not found/i);
});
