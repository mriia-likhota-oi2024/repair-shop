import { supabase } from '../config/supabase.js';
import { HttpError } from '../utils/errors.js';

/** Перевіряє JWT від Supabase Auth і підвантажує роль із таблиці profiles. */
export async function requireAuth(req, _res, next) {
  const header = req.headers.authorization ?? '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) throw new HttpError(401, 'Потрібна авторизація');

  const { data, error } = await supabase.auth.getUser(token);
  if (error || !data?.user) throw new HttpError(401, 'Недійсний або прострочений токен');

  const { data: profile } = await supabase.from('profiles').select('*').eq('id', data.user.id).maybeSingle();
  req.user = {
    id: data.user.id,
    email: data.user.email,
    role: profile?.role ?? 'client',
    fullName: profile?.full_name ?? '',
    phone: profile?.phone ?? null,
  };
  next();
}

export const requireRole = (...roles) => (req, _res, next) => {
  if (!roles.includes(req.user?.role)) throw new HttpError(403, 'Недостатньо прав');
  next();
};
