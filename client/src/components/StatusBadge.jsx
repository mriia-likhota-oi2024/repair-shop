import { STATUS_LABELS } from '../lib/format.js';

const COLORS = {
  new: 'bg-sky-50 text-sky-800 ring-sky-200',
  assessment: 'bg-violet-50 text-violet-800 ring-violet-200',
  approval: 'bg-amber-50 text-amber-800 ring-amber-200',
  in_progress: 'bg-blue-50 text-blue-800 ring-blue-200',
  ready: 'bg-emerald-50 text-emerald-800 ring-emerald-200',
  issued: 'bg-stone-100 text-stone-700 ring-stone-200',
  cancelled: 'bg-red-50 text-red-700 ring-red-200',
};

/** Кольорова мітка статусу заявки (списки, деталі, історія, фільтри). */
export default function StatusBadge({ status }) {
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${COLORS[status] ?? COLORS.issued}`}>
      {STATUS_LABELS[status] ?? status}
    </span>
  );
}
