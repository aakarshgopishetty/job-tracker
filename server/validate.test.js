import test from 'node:test';
import assert from 'node:assert';
import { credentialsError, pickFields } from './validate.js';

test('rejects bad credentials', () => {
  assert.ok(credentialsError({ email: 'x', password: '12345678' }));
  assert.ok(credentialsError({ email: 'a@b.com', password: '123' }));
  assert.ok(credentialsError({ email: { $ne: null }, password: '12345678' }));
});
test('accepts good credentials', () => assert.equal(credentialsError({ email: 'a@b.com', password: '12345678' }), null));
test('drops protected fields', () => assert.deepEqual(pickFields({ company: 'A', user: 'other' }), { company: 'A' }));
