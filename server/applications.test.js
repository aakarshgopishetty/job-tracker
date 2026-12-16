import test from 'node:test';
import assert from 'node:assert/strict';
import { Application } from './models.js';
import { applicationRouter } from './applications.js';

const listHandler = applicationRouter.stack
  .find(layer => layer.route?.path === '/' && layer.route.methods.get)
  .route.stack[0].handle;

function mockFind(result) {
  const calls = {};
  Application.find = filter => {
    calls.filter = filter;
    return {
      sort(value) { calls.sort = value; return this; },
      skip(value) { calls.skip = value; return this; },
      limit(value) { calls.limit = value; return this; },
      then(resolve, reject) { return Promise.resolve(result).then(resolve, reject); }
    };
  };
  return calls;
}

function mockResponse() {
  return {
    statusCode: 200,
    status(code) { this.statusCode = code; return this; },
    json(body) { this.body = body; return this; }
  };
}

test('paginates application results with page and limit', async t => {
  const originalFind = Application.find;
  t.after(() => { Application.find = originalFind; });
  const results = [{ company: 'A' }];
  const calls = mockFind(results);
  const res = mockResponse();

  await listHandler({ userId: 'user-id', query: { page: '3', limit: '5' } }, res);

  assert.deepEqual(res.body, results);
  assert.deepEqual(calls.filter, { user: 'user-id' });
  assert.deepEqual(calls.sort, { appliedOn: -1 });
  assert.equal(calls.skip, 10);
  assert.equal(calls.limit, 5);
});

test('defaults page to 1 when limit is supplied alone', async t => {
  const originalFind = Application.find;
  t.after(() => { Application.find = originalFind; });
  const calls = mockFind([]);

  await listHandler({ userId: 'user-id', query: { limit: '5' } }, mockResponse());

  assert.equal(calls.skip, 0);
  assert.equal(calls.limit, 5);
});

test('rejects invalid pagination and requires limit when page is supplied', async t => {
  const originalFind = Application.find;
  t.after(() => { Application.find = originalFind; });
  const calls = mockFind([]);

  for (const query of [{ page: '0', limit: '5' }, { page: '2' }, { limit: 'nope' }]) {
    const res = mockResponse();
    await listHandler({ userId: 'user-id', query }, res);
    assert.equal(res.statusCode, 400);
    assert.equal(res.body.error, 'Page and limit must be positive integers');
  }
  assert.equal(calls.filter, undefined);
});
