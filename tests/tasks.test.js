import test from 'node:test';
import assert from 'node:assert/strict';
import { groupTasksByStatus, sortTasks, TASK_STATUSES } from '../src/domain/tasks.js';
import { normalizeTaskDraft, validateTaskDraft } from '../src/domain/taskValidation.js';
import { createTaskService } from '../src/services/tasks/tasks.js';
import { subscribeToTaskChanges } from '../src/services/tasks/tasks.js';

const tasks = [
  { id: 'late', status: 'Nowe', due_date: '2026-12-12', updated_at: '2026-11-25T10:00:00Z' },
  { id: 'no-date-old', status: 'Nowe', due_date: null, updated_at: '2026-11-25T09:00:00Z' },
  { id: 'early', status: 'Nowe', due_date: '2026-12-01', updated_at: '2026-11-25T08:00:00Z' },
  { id: 'early-newer', status: 'Nowe', due_date: '2026-12-01', updated_at: '2026-11-25T08:30:00Z' },
  { id: 'no-date-new', status: 'Wykonane', due_date: null, updated_at: '2026-11-25T11:00:00Z' },
];

test('sortuje po terminie, a bez terminu po ostatniej modyfikacji', () => {
  assert.deepEqual(sortTasks(tasks).map((task) => task.id), ['early-newer', 'early', 'late', 'no-date-new', 'no-date-old']);
});

test('grupuje zadania do wszystkich trzech kolumn, także pustych', () => {
  const columns = groupTasksByStatus(tasks);
  assert.deepEqual(Object.keys(columns), TASK_STATUSES);
  assert.deepEqual(columns.Realizowane, []);
  assert.deepEqual(columns.Wykonane.map((task) => task.id), ['no-date-new']);
});

test('adapter odczytuje widoczne zadania bez przekazywania identyfikatora konta', async () => {
  const calls = [];
  const expected = [{ id: 'own', status: 'Nowe' }];
  const query = {
    select(fields) { calls.push(['select', fields]); return this; },
    eq(field, value) { calls.push(['eq', field, value]); return Promise.resolve({ data: expected, error: null }); },
  };
  const service = createTaskService({ from: (table) => { calls.push(['from', table]); return query; } });

  assert.equal(await service.listTasks(), expected);
  assert.deepEqual(calls, [
    ['from', 'tasks'],
    ['select', 'id,title,description,status,due_date,reminder_days,reminder_active,created_at,updated_at,version'],
    ['eq', 'hidden', false],
  ]);
});

test('adapter przekazuje błąd odczytu zamiast udawać pustą listę', async () => {
  const query = {
    select() { return this; },
    eq() { return Promise.resolve({ data: null, error: new Error('offline') }); },
  };
  const service = createTaskService({ from: () => query });

  await assert.rejects(() => service.listTasks(), { message: 'offline' });
});

test('walidacja wymaga litery lub cyfry w temacie i opisie oraz akceptuje polskie litery', () => {
  assert.equal(validateTaskDraft({ title: '', description: '' }), 'Wpisz temat i opis zadania.');
  assert.notEqual(validateTaskDraft({ title: '!!!', description: 'Opis 2' }), '');
  assert.notEqual(validateTaskDraft({ title: 'Temat ą', description: '!!!' }), '');
  assert.equal(validateTaskDraft({ title: 'Naprawić lampę', description: 'Sprawdzić żarówkę 2' }), '');
  assert.deepEqual(normalizeTaskDraft({ title: '  Naprawić lampę ', description: ' Sprawdzić żarówkę ', dueDate: '' }), {
    title: 'Naprawić lampę', description: 'Sprawdzić żarówkę', due_date: null, reminder_days: null, reminder_active: false,
  });
});

test('walidacja przypomnienia blokuje nową aktywację bez właściwego terminu', () => {
  assert.match(validateTaskDraft({ title: 'Temat', description: 'Opis', reminderActive: true }), /wymaga terminu/);
  assert.match(validateTaskDraft({ title: 'Temat', description: 'Opis', dueDate: '2000-01-01', reminderDays: 0, reminderActive: true }), /po terminie/);
  assert.match(validateTaskDraft({ title: 'Temat', description: 'Opis', dueDate: '2099-01-01', reminderDays: 0, reminderActive: true, status: 'Wykonane' }), /wykonanego/);
  assert.equal(validateTaskDraft({ title: 'Temat', description: 'Opis', dueDate: '2000-01-01', reminderDays: 0, reminderActive: true, previousReminderActive: true }), '');
});

test('walidacja odrzuca nieistniejącą datę kalendarzową', () => {
  assert.notEqual(validateTaskDraft({ title: 'Zadanie', description: 'Opis', dueDate: '2026-02-30' }), '');
  assert.equal(validateTaskDraft({ title: 'Zadanie', description: 'Opis', dueDate: '2026-02-28' }), '');
});

test('adapter zapisuje tylko pola formularza i zwraca rekord z domyślnymi polami bazy', async () => {
  const calls = [];
  const created = { id: 'new', title: 'Zadanie', description: 'Opis', status: 'Nowe', created_at: 'same', updated_at: 'same' };
  const query = {
    insert(record) { calls.push(['insert', record]); return this; },
    select(fields) { calls.push(['select', fields]); return this; },
    single() { return Promise.resolve({ data: created, error: null }); },
  };
  const service = createTaskService({ from: (table) => { calls.push(['from', table]); return query; } });

  assert.equal(await service.createTask({ title: ' Zadanie ', description: ' Opis ', dueDate: '' }), created);
  assert.deepEqual(calls, [
    ['from', 'tasks'],
    ['insert', { title: 'Zadanie', description: 'Opis', due_date: null, reminder_days: null, reminder_active: false }],
    ['select', 'id,title,description,status,due_date,reminder_days,reminder_active,created_at,updated_at,version'],
  ]);
});

test('adapter nie wysyła niepoprawnego zadania do bazy', async () => {
  let inserted = false;
  const query = { insert() { inserted = true; return this; } };
  const service = createTaskService({ from: () => query });

  await assert.rejects(() => service.createTask({ title: '!!!', description: 'Opis' }), /literę lub cyfrę/);
  assert.equal(inserted, false);
});

test('adapter przekazuje błąd zapisu i nie ogłasza sukcesu bez zwróconego rekordu', async () => {
  const queryWithError = {
    insert() { return this; },
    select() { return this; },
    single() { return Promise.resolve({ data: null, error: new Error('offline') }); },
  };
  const serviceWithError = createTaskService({ from: () => queryWithError });
  await assert.rejects(() => serviceWithError.createTask({ title: 'Zadanie', description: 'Opis' }), { message: 'offline' });

  const queryWithoutData = {
    insert() { return this; },
    select() { return this; },
    single() { return Promise.resolve({ data: null, error: null }); },
  };
  const serviceWithoutData = createTaskService({ from: () => queryWithoutData });
  await assert.rejects(() => serviceWithoutData.createTask({ title: 'Zadanie', description: 'Opis' }), /Nie udało się zapisać/);
});

test('adapter aktualizuje warunkowo oczekiwaną wersję przez RPC', async () => {
  const calls = [];
  const updated = { id: 'owned', title: 'Nowy temat', description: 'Nowy opis', status: 'Realizowane', created_at: 'created', updated_at: 'updated' };
  const service = createTaskService({ from() {}, rpc: (name, args) => { calls.push(['rpc', name, args]); return Promise.resolve({ data: [updated], error: null }); } });

  assert.equal(await service.updateTask('owned', {
    title: ' Nowy temat ', description: ' Nowy opis ', dueDate: '2026-12-10', status: 'Realizowane',
  }, 4), updated);
  assert.deepEqual(calls, [
    ['rpc', 'update_task_if_version', {
      task_id: 'owned', expected_version: 4, new_title: 'Nowy temat', new_description: 'Nowy opis',
      new_due_date: '2026-12-10', new_status: 'Realizowane', new_reminder_days: null, new_reminder_active: false,
    }],
  ]);
});

test('adapter nie wysyła nieprawidłowego statusu do bazy', async () => {
  let updated = false;
  const service = createTaskService({ from() {}, rpc() { updated = true; return Promise.resolve({ data: [], error: null }); } });

  await assert.rejects(() => service.updateTask('owned', {
    title: 'Temat', description: 'Opis', status: 'Nieznany',
  }, 1), /poprawny status/);
  assert.equal(updated, false);
});

test('adapter przekazuje błąd aktualizacji zamiast potwierdzać zmianę', async () => {
  const service = createTaskService({ from() {}, rpc: () => Promise.resolve({ data: null, error: new Error('offline') }) });

  await assert.rejects(() => service.updateTask('owned', {
    title: 'Temat', description: 'Opis', status: 'Nowe',
  }, 1), { message: 'offline' });
});

test('adapter zgłasza konflikt wersji przy pustym wyniku RPC', async () => {
  const service = createTaskService({ from() {}, rpc: () => Promise.resolve({ data: [], error: null }) });
  await assert.rejects(() => service.updateTask('owned', { title: 'Temat', description: 'Opis', status: 'Nowe' }, 1), { code: 'TASK_VERSION_CONFLICT' });
});

test('subskrypcja Realtime nasłuchuje zmian zadań i usuwa kanał', () => {
  const calls = [];
  const channel = {
    on(...args) { calls.push(['on', ...args]); return this; },
    subscribe(callback) { callback('SUBSCRIBED'); return this; },
  };
  const client = {
    channel(name) { calls.push(['channel', name]); return channel; },
    removeChannel(value) { calls.push(['remove', value]); },
  };
  let connected = '';
  const onChange = () => {};
  const unsubscribe = subscribeToTaskChanges(client, onChange, (status) => { connected = status; });
  unsubscribe();
  assert.equal(connected, 'SUBSCRIBED');
  assert.deepEqual(calls[1], ['on', 'postgres_changes', { event: '*', schema: 'public', table: 'tasks' }, onChange]);
  assert.deepEqual(calls[2], ['remove', channel]);
});

test('adapter usuwa zadanie po identyfikatorze i wymaga potwierdzenia wiersza', async () => {
  const calls = [];
  const removed = { id: 'owned' };
  const query = {
    delete() { calls.push(['delete']); return this; },
    eq(field, value) { calls.push(['eq', field, value]); return this; },
    select(fields) { calls.push(['select', fields]); return this; },
    single() { return Promise.resolve({ data: removed, error: null }); },
  };
  const service = createTaskService({ from: (table) => { calls.push(['from', table]); return query; } });

  assert.equal(await service.deleteTask('owned'), removed);
  assert.deepEqual(calls, [['from', 'tasks'], ['delete'], ['eq', 'id', 'owned'], ['select', 'id']]);
});

test('adapter przekazuje błąd usunięcia i brak zwróconego wiersza', async () => {
  const makeQuery = (result) => ({
    delete() { return this; },
    eq() { return this; },
    select() { return this; },
    single() { return Promise.resolve(result); },
  });
  const serviceWithError = createTaskService({ from: () => makeQuery({ data: null, error: new Error('offline') }) });
  await assert.rejects(() => serviceWithError.deleteTask('owned'), { message: 'offline' });

  const serviceWithoutData = createTaskService({ from: () => makeQuery({ data: null, error: null }) });
  await assert.rejects(() => serviceWithoutData.deleteTask('missing'), /Nie udało się usunąć/);
});
