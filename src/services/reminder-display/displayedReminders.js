const KEY_PREFIX = 'minikanban:reminder-displayed:';

function storageFor(storage) {
  const target = storage ?? globalThis.localStorage;
  if (!target) throw new Error('Lokalna pamięć przypomnień jest niedostępna.');
  return target;
}

export function readDisplayedReminders(userId, today, storage) {
  const target = storageFor(storage);
  const raw = target.getItem(`${KEY_PREFIX}${userId}`);
  if (!raw) return new Set();
  const parsed = JSON.parse(raw);
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) throw new Error('Nie można odczytać lokalnej pamięci przypomnień.');
  return new Set(Object.entries(parsed).filter(([, date]) => date === today).map(([id]) => id));
}

export function markRemindersDisplayed(userId, taskIds, today, storage) {
  if (!taskIds.length) return;
  const target = storageFor(storage);
  const key = `${KEY_PREFIX}${userId}`;
  const raw = target.getItem(key);
  const previous = raw ? JSON.parse(raw) : {};
  if (!previous || typeof previous !== 'object' || Array.isArray(previous)) throw new Error('Nie można odczytać lokalnej pamięci przypomnień.');
  const parsed = Object.fromEntries(Object.entries(previous).filter(([, date]) => date === today));
  for (const taskId of taskIds) parsed[taskId] = today;
  target.setItem(key, JSON.stringify(parsed));
}
