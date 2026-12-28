import assert from 'node:assert/strict';
import { test } from 'node:test';
import { authorize } from '../lib/auth.js';

function requestWithAuth(header) {
  const headers = new Headers();
  if (header !== undefined) {
    headers.set('authorization', header);
  }
  return new Request('https://example.test/', { headers });
}

function basicAuth(username, password) {
  return `Basic ${Buffer.from(`${username}:${password}`, 'utf8').toString('base64')}`;
}

test('authorize returns 503 when DASHBOARD_PASSWORD is missing or empty', async () => {
  const request = requestWithAuth(basicAuth('anyone', 'secret'));

  const missing = await authorize(request, undefined);
  assert.equal(missing.status, 503);

  const empty = await authorize(request, '');
  assert.equal(empty.status, 503);

  const notAString = await authorize(request, null);
  assert.equal(notAString.status, 503);
});

test('authorize returns 401 when Authorization is missing or the password is wrong', async () => {
  const missingHeader = await authorize(requestWithAuth(), 'correct-password');
  assert.equal(missingHeader.status, 401);
  assert.match(missingHeader.headers.get('www-authenticate') ?? '', /Basic/i);

  const wrongPassword = await authorize(
    requestWithAuth(basicAuth('user', 'wrong-password')),
    'correct-password',
  );
  assert.equal(wrongPassword.status, 401);

  const malformed = await authorize(requestWithAuth('Bearer token'), 'correct-password');
  assert.equal(malformed.status, 401);
});

test('authorize returns null when the Basic Auth password matches, with any username', async () => {
  const password = 'correct-password';

  const first = await authorize(requestWithAuth(basicAuth('alice', password)), password);
  assert.equal(first, null);

  const second = await authorize(requestWithAuth(basicAuth('bob', password)), password);
  assert.equal(second, null);

  const emptyUsername = await authorize(requestWithAuth(basicAuth('', password)), password);
  assert.equal(emptyUsername, null);
});
