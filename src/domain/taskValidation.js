const HAS_LETTER_OR_NUMBER = /[\p{L}\p{N}]/u;
const ISO_DATE = /^(\d{4})-(\d{2})-(\d{2})$/;

export function validateTaskDraft({ title, description, dueDate = '', reminderDays = null, reminderActive = false, previousReminderActive = false, status = 'Nowe' }) {
  const cleanTitle = typeof title === 'string' ? title.trim() : '';
  const cleanDescription = typeof description === 'string' ? description.trim() : '';

  if (!cleanTitle || !cleanDescription) return 'Wpisz temat i opis zadania.';
  if (!HAS_LETTER_OR_NUMBER.test(cleanTitle) || !HAS_LETTER_OR_NUMBER.test(cleanDescription)) {
    return 'Temat i opis muszą zawierać co najmniej jedną literę lub cyfrę.';
  }
  if (dueDate) {
    const match = ISO_DATE.exec(dueDate);
    if (!match) return 'Wybierz poprawny termin.';
    const [, year, month, day] = match.map(Number);
    const date = new Date(Date.UTC(year, month - 1, day));
    if (date.getUTCFullYear() !== year || date.getUTCMonth() !== month - 1 || date.getUTCDate() !== day) {
      return 'Wybierz poprawny termin.';
    }
  }
  if (reminderActive && !previousReminderActive) {
    if (!dueDate) return 'Aktywne przypomnienie wymaga terminu.';
    if (!Number.isSafeInteger(reminderDays) || reminderDays < 0) return 'Wybierz poprawną liczbę dni przypomnienia.';
    const now = new Date();
    const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    if (dueDate < today) return 'Nie można aktywować przypomnienia po terminie.';
    if (status === 'Wykonane') return 'Nie można aktywować przypomnienia dla wykonanego zadania.';
  } else if (reminderDays !== null && reminderDays !== undefined && (!Number.isSafeInteger(reminderDays) || reminderDays < 0)) {
    return 'Wybierz poprawną liczbę dni przypomnienia.';
  }
  return '';
}

export function normalizeTaskDraft({ title, description, dueDate = '', reminderDays = null, reminderActive = false, previousReminderActive = false, status = 'Nowe' }) {
  const validationError = validateTaskDraft({ title, description, dueDate, reminderDays, reminderActive, previousReminderActive, status });
  if (validationError) throw new Error(validationError);
  return {
    title: title.trim(), description: description.trim(), due_date: dueDate || null,
    reminder_days: reminderDays === '' || reminderDays === undefined ? null : reminderDays,
    reminder_active: Boolean(reminderActive),
  };
}
