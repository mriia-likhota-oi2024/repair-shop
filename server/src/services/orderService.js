import { supabase, PHOTO_BUCKET } from '../config/supabase.js';
import { HttpError, unwrap } from '../utils/errors.js';
import { assertTransition } from './statusMachine.js';

/** Єдина точка зміни статусу: перевірка автомата → оновлення → запис в історію. */
export async function applyStatus(order, to, actorId, actorRole) {
  try {
    assertTransition(order.status, to, actorRole);
  } catch (e) {
    throw new HttpError(409, e.message);
  }
  const patch = { status: to, updated_at: new Date().toISOString() };
  if (to === 'in_progress' && order.final_price == null) patch.final_price = order.est_price;

  const updated = unwrap(await supabase.from('orders').update(patch)
    .eq('id', order.id).select().single());
  unwrap(await supabase.from('status_history')
    .insert({ order_id: order.id, status: to, changed_by: actorId }));
  return updated;
}

/** Повертає заявку, якщо користувач має до неї доступ (власник або майстер). */
export async function getOrderForUser(orderId, user) {
  const order = unwrap(await supabase.from('orders').select('*').eq('id', orderId).maybeSingle());
  if (!order) throw new HttpError(404, 'Заявку не знайдено');
  if (user.role !== 'master' && order.user_id !== user.id) throw new HttpError(403, 'Немає доступу до цієї заявки');
  return order;
}

/** Підписані (тимчасові) посилання на фото — бакет приватний. */
export async function signPhotos(photos) {
  if (!photos?.length) return [];
  const { data, error } = await supabase.storage.from(PHOTO_BUCKET)
    .createSignedUrls(photos.map((p) => p.path), 3600);
  if (error) { console.error('[storage]', error.message); return photos.map((p) => ({ id: p.id, url: null })); }
  return photos.map((p, i) => ({ id: p.id, url: data[i]?.signedUrl ?? null }));
}
