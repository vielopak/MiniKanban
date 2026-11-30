import { normalizeTaskDraft } from '../../domain/taskValidation.js';
import { TASK_STATUSES } from '../../domain/tasks.js';

const TASK_FIELDS = 'id,title,description,status,due_date,reminder_days,reminder_active,created_at,updated_at,version';

function requireTaskClient(client) {
  if (typeof client?.from !== 'function') throw new Error('Klient zadań jest niedostępny.');
  return client;
}

export function createTaskService(client) {
  const database = requireTaskClient(client);

  return {
    client,
    async listTasks() {
      const { data, error } = await database
        .from('tasks')
        .select(TASK_FIELDS)
        .eq('hidden', false);
      if (error) throw error;
      if (!Array.isArray(data)) throw new Error('Nie udało się odczytać zadań.');
      return data;
    },
    async createTask(draft) {
      const task = normalizeTaskDraft(draft);
      const { data, error } = await database
        .from('tasks')
        .insert(task)
        .select(TASK_FIELDS)
        .single();
      if (error) throw error;
      if (!data) throw new Error('Nie udało się zapisać zadania.');
      return data;
    },
    async updateTask(id, draft, expectedVersion) {
      const task = normalizeTaskDraft(draft);
      if (!TASK_STATUSES.includes(draft.status)) throw new Error('Wybierz poprawny status.');
      if (!Number.isSafeInteger(expectedVersion) || expectedVersion < 1) throw new Error('Nie można zapisać nieaktualnej wersji zadania.');
      const { data, error } = await database.rpc('update_task_if_version', {
        task_id: id,
        expected_version: expectedVersion,
        new_title: task.title,
        new_description: task.description,
        new_due_date: task.due_date,
        new_status: draft.status,
        new_reminder_days: task.reminder_days,
        new_reminder_active: task.reminder_active,
      });
      if (error) throw error;
      if (!Array.isArray(data) || data.length === 0) {
        const conflict = new Error(data === null
          ? 'Nie udało się zaktualizować zadania.'
          : 'Zadanie zmieniło się na innym urządzeniu. Odczytaj aktualną wersję przed ponownym zapisem.');
        if (data === null) throw conflict;
        conflict.code = 'TASK_VERSION_CONFLICT';
        throw conflict;
      }
      return data[0];
    },
    async deleteTask(id) {
      const { data, error } = await database
        .from('tasks')
        .delete()
        .eq('id', id)
        .select('id')
        .single();
      if (error) throw error;
      if (!data) throw new Error('Nie udało się usunąć zadania.');
      return data;
    },
  };
}

export function subscribeToTaskChanges(client, onChange, onStatus = () => {}) {
  if (typeof client?.channel !== 'function') throw new Error('Synchronizacja zadań jest niedostępna.');
  const channelName = `tasks-${globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random().toString(36).slice(2)}`}`;
  const channel = client.channel(channelName)
    .on('postgres_changes', { event: '*', schema: 'public', table: 'tasks' }, onChange)
    .subscribe((status) => onStatus(status));
  return () => { void client.removeChannel(channel); };
}
