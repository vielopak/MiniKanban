import test from 'node:test';
import assert from 'node:assert/strict';
import { createSessionService, GENERIC_LOGIN_ERROR } from '../src/services/auth/session.js';

test('logowanie zwraca sesję bez ujawniania błędu dostawcy', async () => {
  const service = createSessionService({ auth: { signInWithPassword: async (input) => ({ data: { session: { access_token: 'test' } }, error: null, input }) } });
  const session = await service.signIn('konto@example.test', 'sekret');
  assert.equal(session.access_token, 'test');
});

test('błąd logowania ma komunikat ogólny', async () => {
  const service = createSessionService({ auth: { signInWithPassword: async () => ({ data: { session: null }, error: new Error('konto nie istnieje') }) } });
  await assert.rejects(() => service.signIn('konto@example.test', 'zlehaslo'), { message: GENERIC_LOGIN_ERROR });
});

test('wylogowanie dotyczy tylko bieżącej sesji', async () => {
  let options;
  const service = createSessionService({ auth: { signOut: async (input) => { options = input; return { error: null }; } } });
  await service.signOut();
  assert.deepEqual(options, { scope: 'local' });
});

test('początkowa sesja jest dostarczana przez nasłuch zmian uwierzytelnienia', () => {
  let listener;
  const auth = {
    onAuthStateChange: (callback) => {
      listener = callback;
      return { data: { subscription: { unsubscribe() {} } } };
    },
  };
  const service = createSessionService({ auth });
  let received;

  service.onChange((session) => { received = session; });
  const initialSession = { user: { id: 'test-user' } };
  listener('INITIAL_SESSION', initialSession);

  assert.equal(received, initialSession);
});
