import { useEffect, useMemo, useState } from 'react';
import { groupTasksByStatus, TASK_STATUSES } from '../../domain/tasks.js';

function formatDate(value) {
  if (!value) return null;
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) return value.split('-').reverse().join('.');
  return new Intl.DateTimeFormat('pl-PL', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(value));
}

function TaskDetails({ task, onBack }) {
  return (
    <section className="task-detail-view" aria-labelledby="task-detail-title">
      <button className="button-ghost back-button" type="button" onClick={onBack}>← Wróć do tablicy</button>
      <article className="glass task-detail">
        <p className="eyebrow">{task.status}</p>
        <h1 id="task-detail-title">{task.title}</h1>
        {task.description && <p className="task-detail-description">{task.description}</p>}
        <dl className="task-metadata">
          {task.due_date && <div><dt>Termin</dt><dd>{formatDate(task.due_date)}</dd></div>}
          <div><dt>Utworzono</dt><dd>{formatDate(task.created_at)}</dd></div>
          <div><dt>Ostatnia zmiana</dt><dd>{formatDate(task.updated_at)}</dd></div>
        </dl>
      </article>
    </section>
  );
}

export function BoardScreen({ service, onSignOut, signOutError, onClearSignOutError }) {
  const [tasks, setTasks] = useState([]);
  const [selectedTaskId, setSelectedTaskId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reload, setReload] = useState(0);
  const columns = useMemo(() => groupTasksByStatus(tasks), [tasks]);
  const selectedTask = tasks.find((task) => task.id === selectedTaskId);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    service.listTasks().then((items) => {
      if (active) setTasks(items);
    }).catch(() => {
      if (active) setError('Nie udało się wczytać tablicy. Sprawdź połączenie i spróbuj ponownie.');
    }).finally(() => {
      if (active) setLoading(false);
    });
    return () => { active = false; };
  }, [service, reload]);

  return (
    <main className="board-page">
      <div className="board-shell">
        <header className="board-header">
          <div>
            <p className="eyebrow">MiniKanban</p>
            <h1>Twoje zadania</h1>
          </div>
          <button className="button-ghost signout-button" type="button" onClick={async () => {
            onClearSignOutError();
            await onSignOut();
          }}>Wyloguj</button>
        </header>

        {signOutError && <p className="form-error board-error" role="alert">{signOutError}</p>}
        {loading && <section className="glass board-message" role="status">Wczytywanie tablicy…</section>}
        {!loading && error && (
          <section className="glass board-message" role="alert">
            <p>{error}</p>
            <button type="button" onClick={() => setReload((count) => count + 1)}>Spróbuj ponownie</button>
          </section>
        )}
        {!loading && !error && tasks.length === 0 && (
          <section className="glass board-empty" aria-labelledby="board-empty-title">
            <h2 id="board-empty-title">Nie masz jeszcze zadań</h2>
            <p>Gdy dodasz zadania, pojawią się w odpowiednich kolumnach tablicy.</p>
          </section>
        )}
        {!loading && !error && selectedTask && <TaskDetails task={selectedTask} onBack={() => setSelectedTaskId(null)} />}
        {!loading && !error && !selectedTask && (
          <div className="board-columns" aria-label="Kolumny tablicy zadań">
            {TASK_STATUSES.map((status) => (
              <section className="glass board-column" key={status} aria-labelledby={`column-${status}`}>
                <div className="column-heading">
                  <h2 id={`column-${status}`}>{status}</h2>
                  <span className="task-count">{columns[status].length}</span>
                </div>
                {columns[status].length === 0 ? (
                  <p className="column-empty">Brak zadań w tym etapie.</p>
                ) : (
                  <ul className="task-list">
                    {columns[status].map((task) => (
                      <li key={task.id}>
                        <button className="task-card" type="button" onClick={() => setSelectedTaskId(task.id)}>
                          <span className="task-card-title">{task.title}</span>
                          {task.description && <span className="task-card-description">{task.description}</span>}
                          {task.due_date && <span className="task-card-date">Termin: {formatDate(task.due_date)}</span>}
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
