// Uruchamia właściciel: proces czyta zmienne z lokalnego pliku poza repozytorium.
const expectedUrl = 'https://cullnxchimxdrgvnwfab.supabase.co';
const url = process.env.VITE_SUPABASE_URL;
const key = process.env.VITE_SUPABASE_PUBLISHABLE_KEY;

if (url !== expectedUrl || !key || !key.startsWith('sb_publishable_')) {
  console.error('Sprawdź adres projektu testowego i klucz publishable w .env.local.');
  process.exitCode = 1;
} else {
  try {
    const response = await fetch(`${expectedUrl}/auth/v1/settings`, {
      headers: { apikey: key },
      signal: AbortSignal.timeout(10000),
    });
    if (!response.ok) {
      console.error(`Nie udało się sprawdzić połączenia (HTTP ${response.status}).`);
      process.exitCode = 1;
    } else {
      console.log('Połączenie z usługą Auth projektu testowego działa.');
    }
  } catch {
    console.error('Nie udało się połączyć z usługą Auth. Sprawdź sieć i dostępność projektu.');
    process.exitCode = 1;
  }
}
