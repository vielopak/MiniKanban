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
  };
}
