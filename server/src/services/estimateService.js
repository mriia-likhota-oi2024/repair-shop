import { supabase } from '../config/supabase.js';
import { HttpError, unwrap } from '../utils/errors.js';
import { calculatePrice, estimateDays } from './pricing.js';

/** Завантажує довідники й рахує вартість та термін — спільно для калькулятора і створення заявки. */
export async function estimate({ repairTypeId, garmentType, complexity, urgent, quantity }) {
  const repair = unwrap(await supabase.from('repair_types').select('*')
    .eq('id', repairTypeId).eq('active', true).maybeSingle());
  const garment = unwrap(await supabase.from('garment_types').select('*')
    .eq('code', garmentType).maybeSingle());
  if (!repair) throw new HttpError(404, 'Вид ремонту не знайдено');
  if (!garment) throw new HttpError(404, 'Тип одягу не знайдено');

  const { price, breakdown } = calculatePrice({
    basePrice: Number(repair.base_price),
    garmentCoef: Number(garment.coef),
    complexity, urgent, quantity,
  });
  return { price, days: estimateDays(repair.days, complexity, urgent), breakdown, repair, garment };
}
