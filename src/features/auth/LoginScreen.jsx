import React, { useState } from 'react';
import { GENERIC_LOGIN_ERROR } from '../../services/auth/session.js';

export function LoginScreen({ onLogin }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setError('');
    setIsSubmitting(true);
    try {
      await onLogin(email, password);
    } catch {
      setError(GENERIC_LOGIN_ERROR);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="page">
      <section className="glass auth-card" aria-labelledby="login-title">
        <p className="eyebrow">MiniKanban</p>
        <h1 id="login-title">Zaloguj się</h1>
        <p>Użyj konta testowego utworzonego przez właściciela.</p>
        <form onSubmit={submit} noValidate>
          <label htmlFor="email">E-mail</label>
          <input id="email" name="email" type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} required disabled={isSubmitting} />
          <label htmlFor="password">Hasło</label>
          <input id="password" name="password" type="password" autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} required disabled={isSubmitting} />
          {error && <p className="form-error" role="alert">{error}</p>}
          <button type="submit" disabled={isSubmitting}>{isSubmitting ? 'Logowanie…' : 'Zaloguj'}</button>
        </form>
      </section>
    </main>
  );
}
