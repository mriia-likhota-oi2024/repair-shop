import { createClient } from '@supabase/supabase-js';

const { SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY } = process.env;
if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
  throw new Error('Не задано SUPABASE_URL або SUPABASE_SERVICE_ROLE_KEY (див. .env.example)');
}

// service_role-ключ використовується лише на сервері; клієнт його ніколи не бачить
export const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
  auth: { persistSession: false, autoRefreshToken: false },
});

export const PHOTO_BUCKET = 'order-photos';
