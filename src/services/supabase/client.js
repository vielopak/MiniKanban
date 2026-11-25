import { createClient } from '@supabase/supabase-js';

// Konfiguracja pochodzi ze środowiska aplikacji; bez poświadczeń w repozytorium.
export function createSupabaseClient(url, publishableKey) {
  if (typeof url !== 'string' || !url.trim() || typeof publishableKey !== 'string' || !publishableKey.startsWith('sb_publishable_')) {
    throw new Error('Brak adresu Supabase lub poprawnego klucza publicznego.');
  }

  return createClient(url.trim(), publishableKey);
}
