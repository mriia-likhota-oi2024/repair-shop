import { formatPrice, pluralDays } from '../lib/format.js';
import { ErrorMessage } from './ui/States.jsx';

/** Блок з результатом розрахунку та розкладом формули P = max(Pmin; ⌈B·kg·kc·ku·q⌉). */
export default function EstimateResult({ result, error, loading, detailed = false }) {
  if (error) return <ErrorMessage error={error} />;
  if (!result) {
    return <p className="rounded-xl bg-stone-100 p-4 text-sm text-stone-600">Оберіть вид ремонту й тип одягу, щоб побачити вартість.</p>;
  }
  const b = result.breakdown;
  return (
    <div className={`rounded-xl bg-brand-900 p-5 text-white transition-opacity ${loading ? 'opacity-60' : ''}`}>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm text-brand-100">Попередня вартість</p>
          <p className="text-3xl font-bold">{formatPrice(result.price)}</p>
        </div>
        <div className="text-right">
          <p className="text-sm text-brand-100">Орієнтовний термін</p>
          <p className="text-xl font-semibold">{pluralDays(result.days)}</p>
        </div>
      </div>
      {detailed && (
        <p className="mt-4 border-t border-white/20 pt-3 font-mono text-xs text-brand-100">
          P = max({b.minPrice}; ⌈{b.basePrice} × {b.garmentCoef} × {b.complexityCoef} × {b.urgencyCoef} × {b.quantity}⌉) = {result.price} грн
        </p>
      )}
      <p className="mt-3 text-xs text-brand-200">Остаточну ціну майстер підтвердить після огляду речі.</p>
    </div>
  );
}
