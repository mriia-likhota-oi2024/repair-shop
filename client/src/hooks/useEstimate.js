import { useEffect, useState } from 'react';
import { api } from '../lib/api.js';

/**
 * Попередній розрахунок вартості: запит до /api/calculator із затримкою 300 мс
 * після останньої зміни параметрів (debounce), щоб не перевантажувати сервер.
 */
export function useEstimate(params) {
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const key = JSON.stringify(params);

  useEffect(() => {
    const p = JSON.parse(key);
    if (!p.repairTypeId || !p.garmentType) { setResult(null); return undefined; }
    let alive = true;
    setLoading(true);
    const t = setTimeout(() => {
      api.calculate(p)
        .then((r) => { if (alive) { setResult(r); setError(null); } })
        .catch((e) => { if (alive) { setResult(null); setError(e); } })
        .finally(() => alive && setLoading(false));
    }, 300);
    return () => { alive = false; clearTimeout(t); };
  }, [key]);

  return { result, error, loading };
}
