import { useEffect, useMemo, useRef, useState } from 'react';
import { groupTasksByStatus, TASK_STATUSES } from '../../domain/tasks.js';
import { validateTaskDraft } from '../../domain/taskValidation.js';
import { localDateKey, remindersToShow } from '../../domain/reminders/reminders.js';
import { markRemindersDisplayed, readDisplayedReminders } from '../../services/reminder-display/displayedReminders.js';
import { subscribeToTaskChanges } from '../../services/tasks/tasks.js';

function formatDate(value) {
  if (!value) return null;
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) return value.split('-').reverse().join('.');
  return new Intl.DateTimeFormat('pl-PL', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(value));
}

function TaskDetails({ task, onBack, onEdit, onDelete, deleting, deleteError }) {
  return (
    <section className="task-detail-view" aria-labelledby="task-detail-title">
      <button className="button-ghost back-button" type="button" onClick={onBack}>← Wróć do tablicy</button>
      <article className="glass task-detail">
        <p className="eyebrow">{task.status}</p>
        <h1 id="task-detail-title">{task.title}</h1>
        {task.description && <p className="task-detail-description">{task.description}</p>}
        <dl className="task-metadata">
          {task.due_date && <div><dt>Termin</dt><dd>{formatDate(task.due_date)}</dd></div>}
          <div><dt>Przypomnienie</dt><dd>{task.reminder_days == null ? 'Nie ustawiono' : `${task.reminder_active ? 'Aktywne' : 'Nieaktywne'} · ${task.reminder_days} ${task.reminder_days === 1 ? 'dzień' : 'dni'} przed terminem`}</dd></div>
          <div><dt>Utworzono</dt><dd>{formatDate(task.created_at)}</dd></div>
          <div><dt>Ostatnia zmiana</dt><dd>{formatDate(task.updated_at)}</dd></div>
        </dl>
        {deleteError && <p className="form-error" role="alert">{deleteError}</p>}
        <div className="task-detail-actions">
          <button className="button-primary" type="button" onClick={onEdit}>Edytuj</button>
          <button className="button-danger" type="button" onClick={onDelete} disabled={deleting}>{deleting ? 'Usuwanie…' : 'Usuń zadanie'}</button>
        </div>
      </article>
    </section>
  );
}

function TaskEditForm({ task, onSave, onCancel, onReload }) {
  const [draft, setDraft] = useState({
    title: task.title,
    description: task.description,
    dueDate: task.due_date || '',
    status: task.status,
    reminderDays: task.reminder_days,
    reminderActive: Boolean(task.reminder_active),
    previousReminderActive: Boolean(task.reminder_active),
  });
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const saveInFlight = useRef(false);
  const [conflict, setConflict] = useState(false);

  async function submit(event) {
    event.preventDefault();
    if (saveInFlight.current) return;
    const validationError = validateTaskDraft(draft);
    if (validationError) {
      setError(validationError);
      return;
    }
    setError('');
    saveInFlight.current = true;
    setSaving(true);
    try {
      await onSave(draft);
    } catch (saveError) {
      if (saveError?.code === 'TASK_VERSION_CONFLICT') {
        setConflict(true);
        setError(saveError.message);
      } else setError('Nie udało się zapisać zmian. Sprawdź połączenie i spróbuj ponownie.');
    } finally {
      saveInFlight.current = false;
      setSaving(false);
    }
  }

  return (
    <section className="glass task-edit" aria-labelledby="task-edit-title">
      <h1 id="task-edit-title">Edytuj zadanie</h1>
      <form onSubmit={submit}>
        <label htmlFor="edit-task-title">Temat</label>
        <input id="edit-task-title" name="title" value={draft.title} onChange={(event) => setDraft((current) => ({ ...current, title: event.target.value }))} required disabled={saving} />
        <label htmlFor="edit-task-description">Opis</label>
        <textarea id="edit-task-description" name="description" value={draft.description} onChange={(event) => setDraft((current) => ({ ...current, description: event.target.value }))} required disabled={saving} />
        <label htmlFor="edit-task-due-date">Termin (opcjonalnie)</label>
        <input id="edit-task-due-date" name="dueDate" type="date" value={draft.dueDate} onChange={(event) => setDraft((current) => ({ ...current, dueDate: event.target.value }))} disabled={saving} />
        <label htmlFor="edit-task-status">Status</label>
        <select id="edit-task-status" name="status" value={draft.status} onChange={(event) => setDraft((current) => ({ ...current, status: event.target.value }))} disabled={saving}>
          {TASK_STATUSES.map((status) => <option key={status} value={status}>{status}</option>)}
        </select>
        <label htmlFor="edit-reminder-days">Przypomnij (dni przed terminem)</label>
        <input id="edit-reminder-days" name="reminderDays" type="number" min="0" step="1" value={draft.reminderDays ?? ''} onChange={(event) => setDraft((current) => ({ ...current, reminderDays: event.target.value === '' ? null : Number(event.target.value) }))} disabled={saving || !draft.dueDate} />
        <label className="checkbox-label"><input type="checkbox" checked={draft.reminderActive} onChange={(event) => setDraft((current) => ({ ...current, reminderActive: event.target.checked }))} disabled={saving || (!draft.dueDate && !draft.reminderActive) || (draft.dueDate < localDateKey() && !draft.reminderActive) || (draft.status === 'Wykonane' && !draft.reminderActive)} /> Aktywne</label>
        <p className="field-hint">Aktywację włączysz dla zadania z dzisiejszym lub przyszłym terminem. Dezaktywacja jest zawsze dostępna.</p>
        {error && <p className="form-error" role="alert">{error}</p>}
        {conflict && <button className="button-ghost" type="button" onClick={onReload}>Odczytaj aktualną wersję</button>}
        <div className="task-create-actions">
          <button className="button-primary" type="submit" disabled={saving}>{saving ? 'Zapisywanie…' : 'Zapisz zmiany'}</button>
          <button className="button-ghost" type="button" onClick={onCancel} disabled={saving}>Anuluj</button>
        </div>
      </form>
    </section>
  );
}

export function BoardScreen({ username, userId, service, onSignOut, signOutError, onClearSignOutError }) {
  const [tasks, setTasks] = useState([]);
  const [selectedTaskId, setSelectedTaskId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reload, setReload] = useState(0);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [draft, setDraft] = useState({ title: '', description: '', dueDate: '', reminderDays: null, reminderActive: false });
  const [createError, setCreateError] = useState('');
  const [saving, setSaving] = useState(false);
  const saveInFlight = useRef(false);
  const [editingTaskId, setEditingTaskId] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState('');
  const [realtimeStatus, setRealtimeStatus] = useState('SUBSCRIBED');
  const [reminders, setReminders] = useState([]);
  const [reminderStorageError, setReminderStorageError] = useState('');
  const [reminderClock, setReminderClock] = useState(0);
  const editDraftOpen = useRef(false);
  const deleteInFlight = useRef(false);
  const columns = useMemo(() => groupTasksByStatus(tasks), [tasks]);
  const selectedTask = tasks.find((task) => task.id === selectedTaskId);

  async function submitNewTask(event) {
    event.preventDefault();
    if (saveInFlight.current) return;
    const validationError = validateTaskDraft(draft);
    if (validationError) {
      setCreateError(validationError);
      return;
    }
    setCreateError('');
    saveInFlight.current = true;
    setSaving(true);
    try {
      const created = await service.createTask(draft);
      setTasks((current) => [...current, created]);
      setError('');
      setDraft({ title: '', description: '', dueDate: '', reminderDays: null, reminderActive: false });
      setShowCreateForm(false);
    } catch {
      setCreateError('Nie udało się zapisać zadania. Sprawdź połączenie i spróbuj ponownie.');
    } finally {
      saveInFlight.current = false;
      setSaving(false);
    }
  }

  function cancelNewTask() {
    if (saving) return;
    setCreateError('');
    setDraft({ title: '', description: '', dueDate: '', reminderDays: null, reminderActive: false });
    setShowCreateForm(false);
  }

  async function saveTaskChanges(draft) {
    const updated = await service.updateTask(selectedTask.id, draft, selectedTask.version);
    setTasks((current) => current.map((task) => task.id === updated.id ? updated : task));
    setEditingTaskId(null);
  }

  async function deleteSelectedTask() {
    if (deleteInFlight.current || !selectedTask) return;
    deleteInFlight.current = true;
    if (!window.confirm('Czy na pewno chcesz usunąć to zadanie?')) {
      deleteInFlight.current = false;
      return;
    }
    setDeleteError('');
    setDeleting(true);
    try {
      await service.deleteTask(selectedTask.id);
      setTasks((current) => current.filter((task) => task.id !== selectedTask.id));
      setSelectedTaskId(null);
      setEditingTaskId(null);
    } catch {
      setDeleteError('Nie udało się usunąć zadania. Sprawdź połączenie i spróbuj ponownie.');
    } finally {
      deleteInFlight.current = false;
      setDeleting(false);
    }
  }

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

  useEffect(() => subscribeToTaskChanges(service.client, () => {
    if (!editDraftOpen.current) setReload((count) => count + 1);
  }, setRealtimeStatus), [service]);

  useEffect(() => {
    editDraftOpen.current = Boolean(editingTaskId);
  }, [editingTaskId]);

  useEffect(() => {
    const refreshClock = () => setReminderClock((value) => value + 1);
    const timer = window.setInterval(refreshClock, 60_000);
    window.addEventListener('focus', refreshClock);
    return () => { window.clearInterval(timer); window.removeEventListener('focus', refreshClock); };
  }, []);

  useEffect(() => {
    if (!userId || loading || error) return;
    const today = localDateKey();
    try {
      const shownToday = readDisplayedReminders(userId, today);
      const candidates = remindersToShow(tasks, shownToday, today);
      const pending = candidates.filter((task) => !reminders.some((shown) => shown.id === task.id));
      markRemindersDisplayed(userId, pending.map((task) => task.id), today);
      const next = pending.map((task) => ({ id: task.id, title: task.title, dueDate: task.due_date }));
      if (next.length) setReminders((current) => [...current, ...next.filter((item) => !current.some((shown) => shown.id === item.id))]);
      setReminderStorageError('');
    } catch {
      setReminderStorageError('Nie można korzystać z lokalnej pamięci przypomnień. Nowe przypomnienia są wstrzymane.');
    }
  }, [userId, tasks, loading, error, reminderClock, reminders]);

  return (
    <main className="board-page">
      <div className="board-shell">
        <header className="board-header">
          <div>
            <p className="eyebrow">MiniKanban</p>
            <h1>Twoje zadania{username ? ` (${username})` : ''}</h1>
          </div>
          <div className="board-header-actions">
            <button className="button-primary" type="button" onClick={() => { setCreateError(''); setShowCreateForm(true); }} disabled={showCreateForm}>Dodaj zadanie</button>
            <button className="button-ghost signout-button" type="button" onClick={async () => {
              onClearSignOutError();
              await onSignOut();
            }}>Wyloguj</button>
          </div>
        </header>

        {signOutError && <p className="form-error board-error" role="alert">{signOutError}</p>}
        {reminderStorageError && <p className="form-error board-error" role="alert">{reminderStorageError}</p>}
        {reminders.length > 0 && <section className="glass reminder-list" aria-label="Przypomnienia">
          <h2>Przypomnienia</h2>
          {reminders.map((reminder) => <article className="reminder-item" key={reminder.id}>
            <p><strong>{reminder.title}</strong> · termin {formatDate(reminder.dueDate)}</p>
            <button className="button-ghost" type="button" onClick={() => setReminders((current) => current.filter((item) => item.id !== reminder.id))} aria-label={`Zamknij przypomnienie: ${reminder.title}`}>Zamknij</button>
          </article>)}
        </section>}
        {realtimeStatus !== 'SUBSCRIBED' && <p className="form-error board-error" role="status">Synchronizacja jest chwilowo niedostępna. Trwa ponawianie połączenia…</p>}
        {showCreateForm && (
          <section className="glass task-create" aria-labelledby="task-create-title">
            <h2 id="task-create-title">Nowe zadanie</h2>
            <form onSubmit={submitNewTask}>
              <label htmlFor="new-task-title">Temat</label>
              <input id="new-task-title" name="title" value={draft.title} onChange={(event) => setDraft((current) => ({ ...current, title: event.target.value }))} required disabled={saving} />
              <label htmlFor="new-task-description">Opis</label>
              <textarea id="new-task-description" name="description" value={draft.description} onChange={(event) => setDraft((current) => ({ ...current, description: event.target.value }))} required disabled={saving} />
              <label htmlFor="new-task-due-date">Termin (opcjonalnie)</label>
              <input id="new-task-due-date" name="dueDate" type="date" value={draft.dueDate} onChange={(event) => setDraft((current) => ({ ...current, dueDate: event.target.value }))} disabled={saving} />
              <label htmlFor="new-reminder-days">Przypomnij (dni przed terminem)</label>
              <input id="new-reminder-days" name="reminderDays" type="number" min="0" step="1" value={draft.reminderDays ?? ''} onChange={(event) => setDraft((current) => ({ ...current, reminderDays: event.target.value === '' ? null : Number(event.target.value) }))} disabled={saving || !draft.dueDate} />
              <label className="checkbox-label"><input type="checkbox" checked={draft.reminderActive} onChange={(event) => setDraft((current) => ({ ...current, reminderActive: event.target.checked }))} disabled={saving || !draft.dueDate || draft.dueDate < localDateKey()} /> Aktywne</label>
              <p className="field-hint">Możesz aktywować przypomnienie dla zadania z dzisiejszym lub przyszłym terminem.</p>
              {createError && <p className="form-error" role="alert">{createError}</p>}
              <div className="task-create-actions">
                <button className="button-primary" type="submit" disabled={saving}>{saving ? 'Zapisywanie…' : 'Zapisz zadanie'}</button>
                <button className="button-ghost" type="button" onClick={cancelNewTask} disabled={saving}>Anuluj</button>
              </div>
            </form>
          </section>
        )}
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
        {!loading && !error && selectedTask && editingTaskId === selectedTask.id && (
          <TaskEditForm task={selectedTask} onSave={saveTaskChanges} onCancel={() => setEditingTaskId(null)} onReload={() => { setEditingTaskId(null); setReload((count) => count + 1); }} />
        )}
        {!loading && !error && selectedTask && editingTaskId !== selectedTask.id && (
          <TaskDetails
            task={selectedTask}
            onBack={() => { setSelectedTaskId(null); setDeleteError(''); }}
            onEdit={() => setEditingTaskId(selectedTask.id)}
            onDelete={deleteSelectedTask}
            deleting={deleting}
            deleteError={deleteError}
          />
        )}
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
                        <button className="task-card" type="button" onClick={() => { setSelectedTaskId(task.id); setEditingTaskId(null); setDeleteError(''); }}>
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
