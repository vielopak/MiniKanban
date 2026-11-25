export const TASK_STATUSES = ['Nowe', 'Realizowane', 'Wykonane'];

export function sortTasks(tasks) {
  return [...tasks].sort((left, right) => {
    if (left.due_date && right.due_date) {
      const dueOrder = left.due_date.localeCompare(right.due_date);
      if (dueOrder !== 0) return dueOrder;
    } else if (left.due_date) {
      return -1;
    } else if (right.due_date) {
      return 1;
    }

    return new Date(right.updated_at).getTime() - new Date(left.updated_at).getTime();
  });
}

export function groupTasksByStatus(tasks) {
  const sorted = sortTasks(tasks);
  return Object.fromEntries(TASK_STATUSES.map((status) => [
    status,
    sorted.filter((task) => task.status === status),
  ]));
}
