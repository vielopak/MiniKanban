import { createClient } from '@supabase/supabase-js';
import { randomBytes, randomUUID } from 'node:crypto';
import { stdin, stdout } from 'node:process';

const expectedUrl = 'https://cullnxchimxdrgvnwfab.supabase.co';
const url = process.env.VITE_SUPABASE_URL;
const publishable = process.env.VITE_SUPABASE_PUBLISHABLE_KEY;
if (url !== expectedUrl || !publishable?.startsWith('sb_publishable_')) {
  console.error('Niepoprawna konfiguracja projektu testowego lub klucza publicznego.');
  process.exit(1);
}
if (!stdin.isTTY) {
  console.error('Uruchom test w interaktywnym terminalu.');
  process.exit(1);
}

async function readSecret() {
  stdout.write('Klucz secret projektu testowego (nie będzie wyświetlany): ');
  stdin.setRawMode(true);
  stdin.resume();
  return new Promise((resolve, reject) => {
    let input = '';
    function finish(error) {
      stdin.removeListener('data', onData);
      stdin.setRawMode(false);
      stdin.pause();
      stdout.write('\n');
      if (error) reject(error); else resolve(input);
    }
    function onData(chunk) {
      for (const char of chunk.toString('utf8')) {
        if (char === '\u0003') return finish(new Error('Przerwano.'));
        if (char === '\r' || char === '\n') return finish();
        if (char === '\u007f' || char === '\b') input = input.slice(0, -1);
        else if (char >= ' ') input += char;
      }
    }
    stdin.on('data', onData);
  });
}

const authOptions = { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false } };
const userIds = [];
const recordIds = [];
const taskIds = [];
let admin;
let failed = false;
try {
  const secret = await readSecret();
  if (!secret.startsWith('sb_secret_')) throw new Error('Wymagany jest klucz secret projektu testowego.');
  admin = createClient(url, secret, authOptions);
  const anonymous = createClient(url, publishable, authOptions);
  const anonymousRead = await anonymous.from('f00_isolation_probe').select('id');
  const anonymousInsert = await anonymous.from('f00_isolation_probe').insert({ id: randomUUID(), marker: 'f00-anonymous' }).select('id');
  if (!anonymousRead.error || !anonymousInsert.error) throw new Error('Niezalogowany klient uzyskał dostęp do zasobu testowego.');

  const signupEmail = `f01-signup-${randomUUID()}@example.invalid`;
  const signup = await anonymous.auth.signUp({ email: signupEmail, password: randomBytes(24).toString('base64url') });
  if (!signup.error || signup.data.user) {
    if (signup.data.user) userIds.push(signup.data.user.id);
    throw new Error('Usługa utworzyła konto przez samodzielną rejestrację.');
  }

  const accounts = [];
  for (let i = 0; i < 2; i++) {
    const email = `f00-${randomUUID()}@example.invalid`;
    const password = randomBytes(24).toString('base64url');
    const created = await admin.auth.admin.createUser({ email, password, email_confirm: true });
    if (created.error || !created.data.user) throw new Error('Nie udało się utworzyć fikcyjnego konta.');
    userIds.push(created.data.user.id);
    const client = createClient(url, publishable, authOptions);
    const login = await client.auth.signInWithPassword({ email, password });
    if (login.error || !login.data.session) throw new Error('Nie udało się zalogować na fikcyjne konto.');
    const recordId = randomUUID();
    recordIds.push(recordId);
    const insert = await client.from('f00_isolation_probe').insert({ id: recordId, marker: `f00-${randomUUID()}` }).select('id, owner_id').single();
    if (insert.error || insert.data?.owner_id !== created.data.user.id) throw new Error('Nie udało się utworzyć rekordu testowego.');
    accounts.push({ client, userId: created.data.user.id, recordId: insert.data.id });
  }

  const taskId = randomUUID();
  taskIds.push(taskId);
  const taskInsert = await admin.from('tasks').insert({
    id: taskId,
    owner_id: accounts[0].userId,
    title: 'F02 test',
    description: 'Fikcyjny zasób testowy',
    status: 'Nowe',
  }).select('id, owner_id, created_at, updated_at').single();
  if (taskInsert.error || taskInsert.data?.owner_id !== accounts[0].userId) throw new Error('Nie udało się utworzyć zadania testowego.');

  const ownedTaskId = randomUUID();
  taskIds.push(ownedTaskId);
  const ownerInsert = await accounts[0].client.from('tasks').insert({
    id: ownedTaskId,
    title: 'F03 test',
    description: 'Fikcyjny opis testowy',
  }).select('id, owner_id, status, created_at, updated_at').single();
  if (ownerInsert.error || ownerInsert.data?.owner_id !== accounts[0].userId || ownerInsert.data?.status !== 'Nowe' || ownerInsert.data?.created_at !== ownerInsert.data?.updated_at) {
    throw new Error('Konto A nie utworzyło zadania z domyślnymi polami sesji i bazy.');
  }

  const forgedTaskId = randomUUID();
  taskIds.push(forgedTaskId);
  const forgedInsert = await accounts[1].client.from('tasks').insert({
    id: forgedTaskId,
    owner_id: accounts[0].userId,
    title: 'F03 test B',
    description: 'Fikcyjna próba obcego właściciela',
  }).select('id');
  if (!forgedInsert.error || forgedInsert.data?.length) throw new Error('Konto B przypisało zadanie do konta A.');

  const anonymousTaskId = randomUUID();
  taskIds.push(anonymousTaskId);
  const anonymousTaskInsert = await anonymous.from('tasks').insert({
    id: anonymousTaskId,
    title: 'F03 test anon',
    description: 'Fikcyjna próba anonimowa',
  }).select('id');
  if (!anonymousTaskInsert.error || anonymousTaskInsert.data?.length) throw new Error('Klient anonimowy utworzył zadanie.');

  const taskReadA = await accounts[0].client.from('tasks').select('id').eq('id', taskId);
  const taskReadB = await accounts[1].client.from('tasks').select('id').eq('id', taskId);
  const anonymousTaskRead = await anonymous.from('tasks').select('id').eq('id', taskId);
  if (taskReadA.error || taskReadA.data.length !== 1 || (!taskReadB.error && taskReadB.data.length !== 0) || (!anonymousTaskRead.error && anonymousTaskRead.data.length !== 0)) {
    throw new Error('Test odczytu zadania poza interfejsem nie przeszedł.');
  }

  const ownerTaskUpdate = await accounts[0].client.from('tasks').update({ title: 'F04 test zmieniony' })
    .eq('id', taskId).select('id, owner_id, title, created_at, updated_at').single();
  if (ownerTaskUpdate.error || !ownerTaskUpdate.data?.updated_at || ownerTaskUpdate.data?.owner_id !== accounts[0].userId || ownerTaskUpdate.data?.title !== 'F04 test zmieniony' || ownerTaskUpdate.data?.created_at !== taskInsert.data.created_at || new Date(ownerTaskUpdate.data.updated_at) <= new Date(taskInsert.data.updated_at)) {
    throw new Error('Konto A nie zaktualizowało własnego zadania poprawnie.');
  }

  const foreignTaskUpdate = await accounts[1].client.from('tasks').update({ title: 'F04 niedozwolona zmiana' })
    .eq('id', taskId).select('id');
  const foreignTaskDelete = await accounts[1].client.from('tasks').delete().eq('id', taskId).select('id');
  const anonymousTaskUpdate = await anonymous.from('tasks').update({ title: 'F04 anonimowa zmiana' }).eq('id', taskId).select('id');
  const anonymousTaskDelete = await anonymous.from('tasks').delete().eq('id', taskId).select('id');
  const taskStillOwned = await accounts[0].client.from('tasks').select('id, title').eq('id', taskId).single();
  if ((!foreignTaskUpdate.error && foreignTaskUpdate.data.length !== 0) || (!foreignTaskDelete.error && foreignTaskDelete.data.length !== 0) || (!anonymousTaskUpdate.error && anonymousTaskUpdate.data.length !== 0) || (!anonymousTaskDelete.error && anonymousTaskDelete.data.length !== 0) || taskStillOwned.error || taskStillOwned.data?.title !== 'F04 test zmieniony') {
    throw new Error('Konto B lub klient anonimowy zmienił albo usunął zadanie A.');
  }

  const ownerTaskDelete = await accounts[0].client.from('tasks').delete().eq('id', taskId).select('id');
  if (ownerTaskDelete.error || ownerTaskDelete.data.length !== 1) throw new Error('Konto A nie usunęło własnego zadania poprawnie.');

  const anonymousReadRecord = await anonymous.from('f00_isolation_probe').select('id').in('id', accounts.map((account) => account.recordId));
  const anonymousUpdate = await anonymous.from('f00_isolation_probe').update({ marker: 'f00-anonymous' }).eq('id', accounts[0].recordId).select('id');
  const anonymousDelete = await anonymous.from('f00_isolation_probe').delete().eq('id', accounts[0].recordId).select('id');
  if ((!anonymousReadRecord.error && anonymousReadRecord.data.length !== 0) || (!anonymousUpdate.error && anonymousUpdate.data.length !== 0) || (!anonymousDelete.error && anonymousDelete.data.length !== 0)) {
    throw new Error('Niezalogowany klient uzyskał dostęp do rekordu testowego.');
  }

  for (const [own, other] of [[accounts[0], accounts[1]], [accounts[1], accounts[0]]]) {
    const readOwn = await own.client.from('f00_isolation_probe').select('id').eq('id', own.recordId);
    const readOther = await own.client.from('f00_isolation_probe').select('id').eq('id', other.recordId);
    const updateOther = await own.client.from('f00_isolation_probe').update({ marker: 'f00-forbidden' }).eq('id', other.recordId).select('id');
    const deleteOther = await own.client.from('f00_isolation_probe').delete().eq('id', other.recordId).select('id');
    if (readOwn.error || readOwn.data.length !== 1 || readOther.error || readOther.data.length !== 0 || updateOther.error || updateOther.data.length !== 0 || (!deleteOther.error && deleteOther.data.length !== 0)) {
      throw new Error('Test izolacji nie przeszedł.');
    }
  }
} catch {
  failed = true;
  console.error('Test nie powiódł się; sprawdź konfigurację i dostępność projektu testowego.');
} finally {
  if (admin && taskIds.length) {
    const result = await admin.from('tasks').delete().in('id', taskIds).select('id');
    if (result.error) { failed = true; console.error('Nie udało się usunąć zadań testowych.'); }
    else {
      const remaining = await admin.from('tasks').select('id').in('id', taskIds);
      if (remaining.error || remaining.data.length !== 0) { failed = true; console.error('Nie potwierdzono usunięcia zadań testowych.'); }
    }
  }
  if (admin && recordIds.length) {
    const result = await admin.from('f00_isolation_probe').delete().in('id', recordIds).select('id');
    if (result.error) { failed = true; console.error('Nie udało się usunąć rekordów testowych.'); }
    else {
      const remaining = await admin.from('f00_isolation_probe').select('id').in('id', recordIds);
      if (remaining.error || remaining.data.length !== 0) { failed = true; console.error('Nie potwierdzono usunięcia rekordów testowych.'); }
    }
  }
  if (admin) {
    for (const id of userIds) {
      const result = await admin.auth.admin.deleteUser(id);
      if (result.error) { failed = true; console.error('Nie udało się usunąć konta testowego.'); }
    }
  }
  if (failed) process.exitCode = 1;
  else console.log('Test izolacji i usunięcie danych testowych zakończyły się powodzeniem.');
}
