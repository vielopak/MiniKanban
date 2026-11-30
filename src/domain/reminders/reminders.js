export function localDateKey(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function reminderIsEligible(task, today = localDateKey()) {
  if (!task.reminder_active || !task.due_date || task.status === 'Wykonane') return false;
  if (!Number.isSafeInteger(task.reminder_days) || task.reminder_days < 0 || task.due_date < today) return false;
  const due = new Date(`${task.due_date}T00:00:00`);
  due.setDate(due.getDate() - task.reminder_days);
  return today >= localDateKey(due) && today <= task.due_date;
}

export function remindersToShow(tasks, displayedToday, today = localDateKey()) {
  return tasks.filter((task) => !displayedToday.has(task.id) && reminderIsEligible(task, today));
}
