import { normalizeTaskDraft } from '../../domain/taskValidation.js';
import { TASK_STATUSES } from '../../domain/tasks.js';

const TASK_FIELDS = 'id,title,description,status,due_date,created_at,updated_at';

function requireTaskClient(client) {
  if (typeof client?.from !== 'function') throw new Error('Klient zadań jest niedostępny.');
  return client;
}

export function createTaskService(client) {
  const database = requireTaskClient(client);

  return {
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
    async updateTask(id, draft) {
      const task = normalizeTaskDraft(draft);
      if (!TASK_STATUSES.includes(draft.status)) throw new Error('Wybierz poprawny status.');
      const { data, error } = await database
        .from('tasks')
        .update({ ...task, status: draft.status })
        .eq('id', id)
        .select(TASK_FIELDS)
        .single();
      if (error) throw error;
      if (!data) throw new Error('Nie udało się zaktualizować zadania.');
      return data;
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
