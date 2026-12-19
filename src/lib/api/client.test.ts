import assert from 'node:assert/strict';
import { test } from 'node:test';
import { get, post } from './client';
import { saveSession, storedAccessToken, storedRefreshToken } from './session';

const memory = new Map<string,string>();
const target = new EventTarget();
Object.assign(globalThis, { window: { dispatchEvent: (event: Event) => target.dispatchEvent(event), addEventListener: target.addEventListener.bind(target), removeEventListener: target.removeEventListener.bind(target) }, localStorage: { getItem: (key:string) => memory.get(key) ?? null, setItem: (key:string,value:string) => memory.set(key,value), removeItem: (key:string) => memory.delete(key) } });

test('refreshes once for concurrent requests and retries with the new token', async () => {
  saveSession({ access_token: 'expired', refresh_token: 'refresh' });
  let refreshes = 0;
  globalThis.fetch = async (input, init) => {
    const url = String(input);
    if (url.endsWith('/auth/refresh')) {
      refreshes++;
      return new Response(JSON.stringify({ access_token: 'new-access', refresh_token: 'new-refresh' }), { status: 200 });
    }
    if ((init?.headers as Record<string,string>).Authorization === 'Bearer expired') return new Response('{}', { status: 401 });
    return new Response(JSON.stringify({ ok: true }), { status: 200 });
  };
  const result = await Promise.all([get('/one'), get('/two')]);
  assert.deepEqual(result, [{ ok: true }, { ok: true }]);
  assert.equal(refreshes, 1);
  assert.equal(storedAccessToken(), 'new-access');
  assert.equal(storedRefreshToken(), 'new-refresh');
});

test('does not refresh login failures and clears invalid refresh sessions', async () => {
  saveSession({ access_token: 'expired', refresh_token: 'invalid' });
  let refreshes = 0;
  globalThis.fetch = async (input) => {
    if (String(input).endsWith('/auth/refresh')) { refreshes++; return new Response('{}', { status: 401 }); }
    return new Response('{}', { status: 401 });
  };
  await assert.rejects(post('/auth/login', {}), (error: unknown) => (error as {status:number}).status === 401);
  assert.equal(refreshes, 0);
  await assert.rejects(get('/secure'), (error: unknown) => (error as {status:number}).status === 401);
  assert.equal(refreshes, 1);
  assert.equal(storedAccessToken(), undefined);
});

test('reuses a token refreshed by another tab instead of rotating it again', async () => {
  saveSession({ access_token: 'current', refresh_token: 'refresh' });
  let refreshes = 0;
  globalThis.fetch = async (input, init) => {
    if (String(input).endsWith('/auth/refresh')) { refreshes++; return new Response('{}', { status: 401 }); }
    if ((init?.headers as Record<string,string>).Authorization === 'Bearer expired') {
      saveSession({ access_token: 'current', refresh_token: 'new-refresh' });
      return new Response('{}', { status: 401 });
    }
    return new Response(JSON.stringify({ ok: true }), { status: 200 });
  };
  await assert.doesNotReject(get('/secure', 'expired'));
  assert.equal(refreshes, 0);
});

test('preserves the session when Identity is unavailable and reports the refresh failure', async () => {
  saveSession({ access_token: 'expired', refresh_token: 'valid-refresh' });
  globalThis.fetch = async (input) => String(input).endsWith('/auth/refresh') ? new Response('{}', { status: 502 }) : new Response('{}', { status: 401 });
  await assert.rejects(get('/secure'), (error: unknown) => (error as {status:number;code:string}).status === 502 && (error as {code:string}).code === 'AUTH_REFRESH_UNAVAILABLE');
  assert.equal(storedAccessToken(), 'expired');
  assert.equal(storedRefreshToken(), 'valid-refresh');
});

test('does not clear credentials when another tab refreshes during an invalid response', async () => {
  saveSession({ access_token: 'expired', refresh_token: 'old-refresh' });
  globalThis.fetch = async (input, init) => {
    if (String(input).endsWith('/auth/refresh')) {
      setTimeout(() => saveSession({ access_token: 'tab-access', refresh_token: 'tab-refresh' }), 25);
      return new Response('{}', { status: 401 });
    }
    return (init?.headers as Record<string,string>).Authorization === 'Bearer tab-access' ? new Response('{"ok":true}', { status: 200 }) : new Response('{}', { status: 401 });
  };
  await assert.doesNotReject(get('/secure'));
  assert.equal(storedAccessToken(), 'tab-access');
  assert.equal(storedRefreshToken(), 'tab-refresh');
});
