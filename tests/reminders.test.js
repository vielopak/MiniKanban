import test from 'node:test';
import assert from 'node:assert/strict';
import { localDateKey, reminderIsEligible, remindersToShow } from '../src/domain/reminders/reminders.js';
import { markRemindersDisplayed, readDisplayedReminders } from '../src/services/reminder-display/displayedReminders.js';

test('localDateKey and eligibility use local calendar dates and include both boundaries', () => {
  assert.equal(localDateKey(new Date(2026, 10, 30, 23, 59)), '2026-11-30');
  const task = { reminder_active: true, reminder_days: 1, due_date: '2026-12-01', status: 'Nowe' };
  assert.equal(reminderIsEligible(task, '2026-11-30'), true);
  assert.equal(reminderIsEligible(task, '2026-12-01'), true);
  assert.equal(reminderIsEligible(task, '2026-11-29'), false);
  assert.equal(reminderIsEligible({ ...task, reminder_days: 0 }, '2026-11-30'), false);
});

test('inactive, completed, missing-date and overdue reminders are not eligible', () => {
  const task = { reminder_active: true, reminder_days: 0, due_date: '2026-11-30', status: 'Nowe' };
  assert.equal(reminderIsEligible({ ...task, reminder_active: false }, '2026-11-30'), false);
  assert.equal(reminderIsEligible({ ...task, status: 'Wykonane' }, '2026-11-30'), false);
  assert.equal(reminderIsEligible({ ...task, due_date: null }, '2026-11-30'), false);
  assert.equal(reminderIsEligible(task, '2026-12-01'), false);
});

test('display storage is account scoped, daily, and records a batch atomically', () => {
  const values = new Map();
  const storage = { getItem: (key) => values.get(key) ?? null, setItem: (key, value) => values.set(key, value) };
  markRemindersDisplayed('account-a', ['task-1', 'task-2'], '2026-11-30', storage);
  assert.deepEqual([...readDisplayedReminders('account-a', '2026-11-30', storage)].sort(), ['task-1', 'task-2']);
  assert.deepEqual([...readDisplayedReminders('account-a', '2026-12-01', storage)], []);
  assert.deepEqual([...readDisplayedReminders('account-b', '2026-11-30', storage)], []);
  assert.equal(remindersToShow([
    { id: 'task-1', reminder_active: true, reminder_days: 0, due_date: '2026-11-30', status: 'Nowe' },
  ], readDisplayedReminders('account-a', '2026-11-30', storage), '2026-11-30').length, 0);
});

test('storage failures propagate so the caller can suppress new reminders', () => {
  const broken = { getItem() { throw new Error('blocked'); }, setItem() {} };
  assert.throws(() => readDisplayedReminders('account-a', '2026-11-30', broken), /blocked/);
  const unavailable = { getItem: () => null, setItem() { throw new Error('blocked'); } };
  assert.throws(() => markRemindersDisplayed('account-a', ['task-1'], '2026-11-30', unavailable), /blocked/);
});
