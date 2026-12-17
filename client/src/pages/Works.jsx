import { useState } from 'react';
import { api } from '../lib/api.js';
import { useAsync } from '../hooks/useAsync.js';
import PageHeader from '../components/ui/PageHeader.jsx';
import { Spinner, ErrorMessage, EmptyState } from '../components/ui/States.jsx';

function Photo({ src, label }) {
  return (
    <figure className="relative aspect-[4/3] overflow-hidden rounded-lg bg-stone-100">
      {src
        ? <img src={src} alt={label} className="size-full object-cover" loading="lazy" />
        : <div className="flex size-full items-center justify-center text-4xl text-stone-300" aria-hidden>👕</div>}
      <figcaption className="absolute left-2 top-2 rounded bg-black/60 px-2 py-0.5 text-xs text-white">{label}</figcaption>
    </figure>
  );
}

export default function Works() {
  const { data, error, loading, reload } = useAsync(api.works);
  const [filter, setFilter] = useState('all');
  const categories = [...new Set((data ?? []).map((w) => w.repair_types?.name).filter(Boolean))];
  const items = (data ?? []).filter((w) => filter === 'all' || w.repair_types?.name === filter);

  return (
    <>
      <PageHeader title="Приклади робіт" subtitle="Реальні замовлення: як річ виглядала до ремонту і після." />
      {categories.length > 1 && (
        <div className="mb-6 flex flex-wrap gap-2">
          {['all', ...categories].map((c) => (
            <button key={c} onClick={() => setFilter(c)}
              className={`rounded-full px-3 py-1 text-sm ring-1 ${filter === c ? 'bg-brand-600 text-white ring-brand-600' : 'bg-white ring-stone-300 hover:bg-stone-50'}`}>
              {c === 'all' ? 'Усі' : c}
            </button>
          ))}
        </div>
      )}
      {loading && <Spinner />}
      <ErrorMessage error={error} onRetry={reload} />
      {data?.length === 0 && <EmptyState title="Приклади ще не додано" />}
      <div className="grid gap-6 md:grid-cols-2">
        {items.map((w) => (
          <article key={w.id} className="rounded-2xl bg-white p-4 ring-1 ring-stone-200">
            <div className="grid grid-cols-2 gap-2">
              <Photo src={w.image_before} label="До" />
              <Photo src={w.image_after} label="Після" />
            </div>
            <p className="mt-3 text-xs font-medium uppercase tracking-wide text-brand-600">{w.repair_types?.name}</p>
            <h3 className="font-semibold">{w.title}</h3>
            <p className="text-sm text-stone-600">{w.description}</p>
          </article>
        ))}
      </div>
    </>
  );
}
