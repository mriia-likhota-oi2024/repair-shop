import { useMemo, useState } from 'react';
import { api } from '../lib/api.js';
import { useAsync } from '../hooks/useAsync.js';
import { STATUS_LABELS, formatPrice } from '../lib/format.js';
import PageHeader from '../components/ui/PageHeader.jsx';
import Field from '../components/ui/Field.jsx';
import OrderCard from '../components/OrderCard.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import { Spinner, ErrorMessage, EmptyState } from '../components/ui/States.jsx';

/** Панель майстра: показники, фільтр за статусом, пошук по клієнту/опису. */
export default function MasterOrders() {
  const { data, error, loading, reload } = useAsync(() => api.orders());
  const [status, setStatus] = useState('all');
  const [query, setQuery] = useState('');

  const stats = useMemo(() => {
    const list = data ?? [];
    const count = {};
    for (const o of list) count[o.status] = (count[o.status] ?? 0) + 1;
    const inWork = list.filter((o) => ['in_progress', 'ready'].includes(o.status));
    const revenue = list.filter((o) => o.status === 'issued')
      .reduce((sum, o) => sum + Number(o.final_price ?? o.est_price), 0);
    return { count, inWork: inWork.length, revenue, total: list.length };
  }, [data]);

  const items = useMemo(() => {
    const q = query.trim().toLowerCase();
    return (data ?? []).filter((o) =>
      (status === 'all' || o.status === status) &&
      (!q || `${o.description} ${o.profiles?.full_name ?? ''} ${o.profiles?.phone ?? ''} ${o.id}`.toLowerCase().includes(q)));
  }, [data, status, query]);

  return (
    <>
      <PageHeader title="Заявки клієнтів" subtitle="Оцінка, погодження змін і контроль виконання." />

      <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label="Нові — чекають оцінки" value={stats.count.new ?? 0} accent />
        <Stat label="На погодженні у клієнта" value={stats.count.approval ?? 0} />
        <Stat label="В роботі / готові" value={stats.inWork} />
        <Stat label="Виручка (видані)" value={formatPrice(stats.revenue)} />
      </div>

      <div className="mb-4 flex flex-wrap gap-2">
        <FilterChip active={status === 'all'} onClick={() => setStatus('all')}>Усі ({stats.total})</FilterChip>
        {Object.keys(STATUS_LABELS).map((s) => (
          <FilterChip key={s} active={status === s} onClick={() => setStatus(s)}>
            <StatusBadge status={s} /> <span className="ml-1">{stats.count[s] ?? 0}</span>
          </FilterChip>
        ))}
      </div>
      <Field className="mb-6" placeholder="Пошук за клієнтом, телефоном, описом або номером" value={query}
        onChange={(e) => setQuery(e.target.value)} aria-label="Пошук заявок" />

      {loading && <Spinner />}
      <ErrorMessage error={error} onRetry={reload} />
      {data && items.length === 0 && <EmptyState title="Заявок не знайдено" text="Змініть фільтр або пошуковий запит." />}
      <div className="space-y-3">
        {items.map((o) => <OrderCard key={o.id} order={o} showClient />)}
      </div>
    </>
  );
}

function Stat({ label, value, accent }) {
  return (
    <div className={`rounded-2xl p-4 ring-1 ${accent ? 'bg-brand-600 text-white ring-brand-600' : 'bg-white ring-stone-200'}`}>
      <p className={`text-xs ${accent ? 'text-brand-100' : 'text-stone-500'}`}>{label}</p>
      <p className="mt-1 text-2xl font-bold">{value}</p>
    </div>
  );
}

function FilterChip({ active, onClick, children }) {
  return (
    <button onClick={onClick}
      className={`inline-flex items-center rounded-full px-2 py-1 text-sm ring-1 transition ${active ? 'bg-stone-800 text-white ring-stone-800' : 'bg-white ring-stone-300 hover:bg-stone-50'}`}>
      {children}
    </button>
  );
}
