import assert from 'node:assert/strict';
import { test } from 'node:test';
import { clearSession, saveSession, storedAccessToken, storedRefreshToken, storedUser, subscribeAuth } from './session';

const memory = new Map<string,string>();
const target = new EventTarget();
Object.assign(globalThis, { window: { dispatchEvent: (event: Event) => target.dispatchEvent(event), addEventListener: target.addEventListener.bind(target), removeEventListener: target.removeEventListener.bind(target) }, localStorage: { getItem: (key:string) => memory.get(key) ?? null, setItem: (key:string,value:string) => memory.set(key,value), removeItem: (key:string) => memory.delete(key) } });

test('persists and notifies rotated session credentials', () => {
  let notifications = 0;
  const unsubscribe = subscribeAuth(() => notifications++);
  saveSession({ access_token: 'new-access', refresh_token: 'new-refresh', user: { id: 'user' } });
  assert.equal(storedAccessToken(), 'new-access');
  assert.equal(storedRefreshToken(), 'new-refresh');
  assert.deepEqual(storedUser(), { id: 'user' });
  assert.equal(notifications, 1);
  clearSession();
  assert.equal(storedAccessToken(), undefined);
  assert.equal(storedRefreshToken(), undefined);
  assert.equal(storedUser(), undefined);
  assert.equal(notifications, 2);
  unsubscribe();
});
