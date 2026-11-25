import test from 'node:test';
import assert from 'node:assert/strict';
import { createSupabaseClient } from '../src/services/supabase/client.js';

test('klient wymaga adresu i klucza publicznego', () => {
  assert.throws(() => createSupabaseClient('', 'sb_publishable_test'));
  assert.throws(() => createSupabaseClient('https://example.invalid', 'sb_secret_test'));
  assert.ok(createSupabaseClient('https://example.invalid', 'sb_publishable_test'));
});
