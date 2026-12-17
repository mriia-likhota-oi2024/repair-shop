/**
 * Розрахунок попередньої вартості ремонту — формула (2.1) записки:
 *
 *   P = max( P_min ; ceil( B · k_g · k_c · k_u · q ) )
 *
 * B   — базова ціна виду ремонту, грн;
 * k_g — коефіцієнт типу одягу;
 * k_c — коефіцієнт складності (1 / 1.3 / 1.7);
 * k_u — коефіцієнт терміновості (1 / 1.5);
 * q   — кількість виробів;
 * P_min — мінімальне замовлення.
 */
export const COMPLEXITY_COEF = { 1: 1.0, 2: 1.3, 3: 1.7 };
export const URGENT_COEF = 1.5;
export const MIN_PRICE = 50;

export function calculatePrice({ basePrice, garmentCoef, complexity = 1, urgent = false, quantity = 1 }) {
  const kc = COMPLEXITY_COEF[complexity];
  if (kc === undefined) throw new RangeError('complexity має бути 1, 2 або 3');
  if (!Number.isInteger(quantity) || quantity < 1 || quantity > 20) {
    throw new RangeError('quantity має бути цілим числом від 1 до 20');
  }
  if (!(basePrice >= 0) || !(garmentCoef > 0)) throw new RangeError('Некоректні базові значення');

  const ku = urgent ? URGENT_COEF : 1;
  const raw = basePrice * garmentCoef * kc * ku * quantity;
  // toFixed(2) прибирає похибку float перед ceil (468.00000000000006 -> 468)
  const price = Math.max(MIN_PRICE, Math.ceil(Number(raw.toFixed(2))));
  return {
    price,
    breakdown: { basePrice, garmentCoef, complexityCoef: kc, urgencyCoef: ku, quantity, minPrice: MIN_PRICE },
  };
}

/** Орієнтовний термін виконання (днів): терміново — вдвічі швидше, складність подовжує. */
export function estimateDays(baseDays, complexity = 1, urgent = false) {
  if (urgent) return Math.max(1, Math.ceil(baseDays / 2));
  return Math.ceil(baseDays * (1 + (complexity - 1) * 0.25));
}
