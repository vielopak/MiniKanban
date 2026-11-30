import React, { useEffect, useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { LoginScreen } from './features/auth/LoginScreen.jsx';
import { BoardScreen } from './features/board/BoardScreen.jsx';
import { createSessionService } from './services/auth/session.js';
import { createTaskService } from './services/tasks/tasks.js';
import { createSupabaseClient } from './services/supabase/client.js';
import './styles/main.css';

function App() {
  const [session, setSession] = useState(undefined);
  const { service, taskService, configurationError } = useMemo(() => {
    try {
      const client = createSupabaseClient(import.meta.env.VITE_SUPABASE_URL, import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY);
      return { service: createSessionService(client), taskService: createTaskService(client), configurationError: '' };
    } catch {
      return { service: null, taskService: null, configurationError: 'Nie można połączyć aplikacji z usługą logowania. Spróbuj ponownie później.' };
    }
  }, []);
  const [startupError, setStartupError] = useState('');
  const [sessionCheck, setSessionCheck] = useState(0);
  const [logoutError, setLogoutError] = useState('');

  useEffect(() => {
    if (!service) return undefined;
    let active = true;
    setStartupError('');
    setSession(undefined);
    return service.onChange((nextSession) => {
      if (active) setSession(nextSession);
    });
  }, [service, sessionCheck]);

  if (configurationError || startupError) {
    return <main className="page"><section className="glass auth-card"><h1>Usługa niedostępna</h1><p role="alert">{configurationError || startupError}</p><button type="button" onClick={() => service ? setSessionCheck((count) => count + 1) : window.location.reload()}>Spróbuj ponownie</button></section></main>;
  }

  if (session === undefined) return <main className="page"><section className="glass auth-card"><p>Sprawdzanie sesji…</p></section></main>;

  if (!session) return <LoginScreen onLogin={(email, password) => service.signIn(email, password)} />;

  const username = session.user?.email?.split('@')[0] || '';

  return <BoardScreen username={username} userId={session.user.id} service={taskService} onSignOut={async () => {
    try {
      await service.signOut();
    } catch {
      setLogoutError('Nie udało się wylogować. Spróbuj ponownie.');
    }
  }} signOutError={logoutError} onClearSignOutError={() => setLogoutError('')} />;
}

createRoot(document.getElementById('root')).render(<App />);
