const GENERIC_LOGIN_ERROR = 'Nie udało się zalogować. Sprawdź dane i spróbuj ponownie.';

function requireAuthClient(client) {
  if (!client?.auth) throw new Error('Klient uwierzytelniania jest niedostępny.');
  return client.auth;
}

export function createSessionService(client) {
  const auth = requireAuthClient(client);

  return {
    async getSession() {
      const { data, error } = await auth.getSession();
      if (error) throw error;
      return data.session;
    },

    onChange(callback) {
      const { data } = auth.onAuthStateChange((_event, session) => callback(session));
      return () => data.subscription.unsubscribe();
    },

    async signIn(email, password) {
      const { data, error } = await auth.signInWithPassword({ email, password });
      if (error || !data.session) throw new Error(GENERIC_LOGIN_ERROR);
      return data.session;
    },

    async signOut() {
      const { error } = await auth.signOut({ scope: 'local' });
      if (error) throw error;
    },
  };
}

export { GENERIC_LOGIN_ERROR };
