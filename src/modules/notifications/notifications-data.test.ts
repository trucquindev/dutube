import assert from 'node:assert/strict';
import { test } from 'node:test';
import { markNotificationsRead, readNotifications } from './notifications-data';

test('notification read state is scoped to the user and deduplicated', () => {
  const memory = new Map<string,string>();
  const target = new EventTarget();
  Object.assign(globalThis, { window: { dispatchEvent: (event: Event) => target.dispatchEvent(event) }, localStorage: { getItem: (key: string) => memory.get(key) ?? null, setItem: (key: string, value: string) => memory.set(key, value) } });
  markNotificationsRead('first', ['one', 'one']);
  markNotificationsRead('first', ['two']);
  assert.deepEqual(readNotifications('first'), ['one', 'two']);
  assert.deepEqual(readNotifications('second'), []);
});
