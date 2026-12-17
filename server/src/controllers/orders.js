import { randomUUID } from 'node:crypto';
import { supabase, PHOTO_BUCKET } from '../config/supabase.js';
import { HttpError, unwrap } from '../utils/errors.js';
import { estimate } from '../services/estimateService.js';
import { applyStatus, getOrderForUser, signPhotos } from '../services/orderService.js';
import { allowedTransitions, STATUSES } from '../services/statusMachine.js';
import { MAX_PHOTOS } from '../middleware/upload.js';

const LIST_SELECT = '*, repair_types(name), garment_types(name), profiles(full_name, phone)';

export async function listOrders(req, res) {
  let q = supabase.from('orders').select(LIST_SELECT).order('created_at', { ascending: false });
  if (req.user.role !== 'master') q = q.eq('user_id', req.user.id);
  const { status } = req.query;
  if (status) {
    if (!STATUSES.includes(status)) throw new HttpError(400, 'Невідомий статус');
    q = q.eq('status', status);
  }
  res.json(unwrap(await q));
}

export async function createOrder(req, res) {
  const { description, repairTypeId, garmentType, complexity, urgent, quantity } = req.body;
  const { price } = await estimate({ repairTypeId, garmentType, complexity, urgent, quantity });

  const order = unwrap(await supabase.from('orders').insert({
    user_id: req.user.id,
    garment_type: garmentType,
    repair_type_id: repairTypeId,
    description, complexity, urgent, quantity,
    est_price: price,
  }).select().single());
  unwrap(await supabase.from('status_history')
    .insert({ order_id: order.id, status: 'new', changed_by: req.user.id }));
  res.status(201).json(order);
}

export async function getOrder(req, res) {
  await getOrderForUser(req.params.id, req.user);
  const order = unwrap(await supabase.from('orders').select(
    `${LIST_SELECT}, order_photos(id, path), change_proposals(*), status_history(*)`,
  ).eq('id', req.params.id).single());

  const { order_photos: photos, ...rest } = order;
  res.json({
    ...rest,
    photos: await signPhotos(photos),
    // що користувач може зробити далі — для кнопок у інтерфейсі
    nextStatuses: allowedTransitions(order.status, req.user.role).filter((s) => s !== 'approval'),
  });
}

export async function changeStatus(req, res) {
  const order = await getOrderForUser(req.params.id, req.user);
  const { status } = req.body;
  if (status === 'approval') {
    throw new HttpError(400, 'Статус «Погодження» встановлюється створенням пропозиції змін');
  }
  res.json(await applyStatus(order, status, req.user.id, req.user.role));
}

export async function uploadPhotos(req, res) {
  const order = await getOrderForUser(req.params.id, req.user);
  if (!['new', 'assessment'].includes(order.status)) {
    throw new HttpError(409, 'Фото можна додавати лише до заявок зі статусом «Нова» або «Оцінка»');
  }
  if (!req.files?.length) throw new HttpError(400, 'Не вибрано жодного файлу');

  const existing = unwrap(await supabase.from('order_photos').select('id').eq('order_id', order.id));
  if (existing.length + req.files.length > MAX_PHOTOS) {
    throw new HttpError(400, `Максимум ${MAX_PHOTOS} фото на заявку`);
  }

  const rows = [];
  for (const file of req.files) {
    const ext = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' }[file.mimetype];
    const path = `${order.id}/${randomUUID()}.${ext}`;
    const { error } = await supabase.storage.from(PHOTO_BUCKET)
      .upload(path, file.buffer, { contentType: file.mimetype });
    if (error) { console.error('[storage]', error.message); throw new HttpError(500, 'Не вдалося зберегти файл'); }
    rows.push({ order_id: order.id, path });
  }
  const saved = unwrap(await supabase.from('order_photos').insert(rows).select());
  res.status(201).json(await signPhotos(saved));
}

// ---------- Пропозиції змін ----------
export async function createProposal(req, res) {
  const order = await getOrderForUser(req.params.id, req.user);
  if (order.status !== 'assessment') {
    throw new HttpError(409, 'Пропозицію можна створити лише для заявки зі статусом «Оцінка»');
  }
  const proposal = unwrap(await supabase.from('change_proposals').insert({
    order_id: order.id, text: req.body.text, new_price: req.body.newPrice,
  }).select().single());
  await applyStatus(order, 'approval', req.user.id, 'system');
  res.status(201).json(proposal);
}

export async function respondProposal(req, res) {
  const proposal = unwrap(await supabase.from('change_proposals').select('*')
    .eq('id', req.params.id).maybeSingle());
  if (!proposal) throw new HttpError(404, 'Пропозицію не знайдено');

  const order = await getOrderForUser(proposal.order_id, req.user);
  if (order.user_id !== req.user.id) throw new HttpError(403, 'Відповісти на пропозицію може лише замовник');
  if (proposal.status !== 'pending' || order.status !== 'approval') {
    throw new HttpError(409, 'Пропозиція вже опрацьована');
  }

  const { decision } = req.body;
  unwrap(await supabase.from('change_proposals')
    .update({ status: decision, resolved_at: new Date().toISOString() }).eq('id', proposal.id));

  if (decision === 'accepted') {
    unwrap(await supabase.from('orders').update({ final_price: proposal.new_price }).eq('id', order.id));
    const fresh = { ...order, final_price: proposal.new_price };
    return res.json(await applyStatus(fresh, 'in_progress', req.user.id, 'system'));
  }
  res.json(await applyStatus(order, 'assessment', req.user.id, 'system'));
}
