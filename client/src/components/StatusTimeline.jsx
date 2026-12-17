import StatusBadge from './StatusBadge.jsx';
import { formatDate, STATUS_ORDER, STATUS_LABELS } from '../lib/format.js';

/** Прогрес заявки за етапами + журнал змін статусу. */
export default function StatusTimeline({ status, history = [] }) {
  const current = STATUS_ORDER.indexOf(status);
  const sorted = [...history].sort((a, b) => new Date(a.changed_at) - new Date(b.changed_at));

  return (
    <div className="space-y-5">
      {status !== 'cancelled' && (
        <ol className="flex flex-wrap gap-y-2">
          {STATUS_ORDER.map((s, i) => (
            <li key={s} className="flex items-center text-xs">
              <span className={`rounded-full px-2 py-1 font-medium
                ${i < current ? 'bg-brand-100 text-brand-700' : i === current ? 'bg-brand-600 text-white' : 'bg-stone-100 text-stone-400'}`}>
                {STATUS_LABELS[s]}
              </span>
              {i < STATUS_ORDER.length - 1 && <span className="mx-1 text-stone-300">→</span>}
            </li>
          ))}
        </ol>
      )}
      <ul className="space-y-2 border-l-2 border-stone-200 pl-4">
        {sorted.map((h) => (
          <li key={h.id} className="flex flex-wrap items-center gap-2 text-sm">
            <StatusBadge status={h.status} />
            <span className="text-stone-500">{formatDate(h.changed_at)}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
