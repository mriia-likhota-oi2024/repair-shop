import { createClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL;
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!url || !anonKey) {
  console.error('Не задано VITE_SUPABASE_URL або VITE_SUPABASE_ANON_KEY (див. client/.env.example)');
}

// Клієнт використовує лише публічний anon-ключ: він потрібен тільки для входу/реєстрації.
// Усі дані йдуть через власний REST API сервера.
export const supabase = createClient(url ?? 'http://localhost', anonKey ?? 'missing-key');
