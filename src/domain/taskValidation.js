const HAS_LETTER_OR_NUMBER = /[\p{L}\p{N}]/u;
const ISO_DATE = /^(\d{4})-(\d{2})-(\d{2})$/;

export function validateTaskDraft({ title, description, dueDate = '' }) {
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
  return '';
}

export function normalizeTaskDraft({ title, description, dueDate = '' }) {
  const validationError = validateTaskDraft({ title, description, dueDate });
  if (validationError) throw new Error(validationError);
  return { title: title.trim(), description: description.trim(), due_date: dueDate || null };
}
