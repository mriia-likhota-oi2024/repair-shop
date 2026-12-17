import { supabase } from '../config/supabase.js';
import { HttpError, unwrap } from '../utils/errors.js';
import { estimate } from '../services/estimateService.js';

export async function listRepairTypes(_req, res) {
  res.json(unwrap(await supabase.from('repair_types').select('*').eq('active', true).order('id')));
}

export async function listGarmentTypes(_req, res) {
  res.json(unwrap(await supabase.from('garment_types').select('*').order('coef')));
}

export async function listWorks(_req, res) {
  res.json(unwrap(await supabase.from('works').select('*, repair_types(name)').order('id')));
}

export async function calculate(req, res) {
  const { price, days, breakdown } = await estimate(req.body);
  res.json({ price, days, breakdown });
}

export async function createRepairType(req, res) {
  res.status(201).json(unwrap(await supabase.from('repair_types').insert(req.body).select().single()));
}

export async function updateRepairType(req, res) {
  const row = unwrap(await supabase.from('repair_types').update(req.body)
    .eq('id', req.params.id).select().maybeSingle());
  if (!row) throw new HttpError(404, 'Вид ремонту не знайдено');
  res.json(row);
}

/** М'яке видалення: вимикаємо запис, щоб не ламати історичні заявки. */
export async function deleteRepairType(req, res) {
  const row = unwrap(await supabase.from('repair_types').update({ active: false })
    .eq('id', req.params.id).select().maybeSingle());
  if (!row) throw new HttpError(404, 'Вид ремонту не знайдено');
  res.status(204).end();
}
