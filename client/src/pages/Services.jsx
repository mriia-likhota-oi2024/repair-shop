import { useMemo, useState } from 'react';
import { api } from '../lib/api.js';
import { useAsync } from '../hooks/useAsync.js';
import PageHeader from '../components/ui/PageHeader.jsx';
import Field from '../components/ui/Field.jsx';
import Button from '../components/ui/Button.jsx';
import RepairTypeCard from '../components/RepairTypeCard.jsx';
import { Spinner, ErrorMessage, EmptyState } from '../components/ui/States.jsx';

const SORTS = {
  name: { label: 'За назвою', fn: (a, b) => a.name.localeCompare(b.name, 'uk') },
  price: { label: 'Спочатку дешевші', fn: (a, b) => a.base_price - b.base_price },
  days: { label: 'Спочатку швидші', fn: (a, b) => a.days - b.days },
};

export default function Services() {
  const { data, error, loading, reload } = useAsync(api.repairTypes);
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState('name');

  // фільтрація за назвою/описом і сортування на клієнті
  const items = useMemo(() => {
    const q = query.trim().toLowerCase();
    return (data ?? [])
      .filter((r) => !q || `${r.name} ${r.description ?? ''}`.toLowerCase().includes(q))
      .sort(SORTS[sort].fn);
  }, [data, query, sort]);

  return (
    <>
      <PageHeader title="Види ремонту" subtitle="Базові ціни вказані для простого ремонту сорочки. Точну вартість для вашої речі порахує калькулятор." />

      <div className="mb-6 grid gap-3 sm:grid-cols-[1fr_220px]">
        <Field placeholder="Пошук: блискавка, підкладка…" value={query} onChange={(e) => setQuery(e.target.value)} aria-label="Пошук послуги" />
        <Field as="select" value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Сортування">
          {Object.entries(SORTS).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
        </Field>
      </div>

      {loading && <Spinner />}
      <ErrorMessage error={error} onRetry={reload} />
      {data && items.length === 0 && <EmptyState title="Нічого не знайдено" text="Спробуйте інший запит." />}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((r) => (
          <RepairTypeCard key={r.id} item={r}
            footer={<Button variant="secondary" size="sm" to={`/calculator?repair=${r.id}`}>Розрахувати</Button>} />
        ))}
      </div>
    </>
  );
}
