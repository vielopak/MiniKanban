import test from 'node:test';
import assert from 'node:assert/strict';
import { groupTasksByStatus, sortTasks, TASK_STATUSES } from '../src/domain/tasks.js';
import { createTaskService } from '../src/services/tasks/tasks.js';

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
    ['select', 'id,title,description,status,due_date,created_at,updated_at'],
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
