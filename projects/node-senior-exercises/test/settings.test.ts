import { afterEach, expect, test } from 'vitest';
import { changeSettings, type Settings } from '../src/settings/merge-settings.ts';

const current: Settings = { greeting: 'Welcome', theme: { color: 'light', fontSize: 16 } };

afterEach(() => {
  // A solution that fails must not break the tests after it.
  delete (Object.prototype as Record<string, unknown>).isAdmin;
});

// #region tests
test('changes only what was sent, and leaves the old settings alone', () => {
  expect(changeSettings(current, '{ "theme": { "color": "dark" } }')).toEqual({
    greeting: 'Welcome',
    theme: { color: 'dark', fontSize: 16 },
  });
  expect(current.theme.color).toBe('light');
  expect(changeSettings(current, '{ "greeting": "Hi" }')).toEqual({ greeting: 'Hi', theme: current.theme });
});

test.each([
  '{ "__proto__": { "isAdmin": true } }',
  '{ "constructor": { "prototype": { "isAdmin": true } } }',
  '{ "theme": { "__proto__": { "isAdmin": true } } }',
])('refuses %s', (json) => {
  expect(() => changeSettings(current, json)).toThrow();
  expect(({} as { isAdmin?: boolean }).isAdmin).toBeUndefined();
});

const LONG = JSON.stringify({ greeting: 'x'.repeat(101) });
test.each(['{ "gretting": "Hi" }', LONG, '{ "theme": { "fontSize": 400 } }', '[]'])('refuses %s', (json) => {
  expect(() => changeSettings(current, json)).toThrow();
});
// #endregion tests
