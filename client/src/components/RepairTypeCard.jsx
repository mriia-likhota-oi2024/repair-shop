import { formatPrice, pluralDays } from '../lib/format.js';

/** Картка виду ремонту: головна, сторінка послуг, керування каталогом. */
export default function RepairTypeCard({ item, footer }) {
  return (
    <article className="flex h-full flex-col rounded-2xl bg-white p-5 shadow-sm ring-1 ring-stone-200 transition hover:shadow-md">
      <h3 className="text-base font-semibold">{item.name}</h3>
      <p className="mt-2 flex-1 text-sm text-stone-600">{item.description}</p>
      <dl className="mt-4 flex items-end justify-between border-t border-stone-100 pt-3 text-sm">
        <div>
          <dt className="text-xs text-stone-500">від</dt>
          <dd className="text-lg font-semibold text-brand-700">{formatPrice(item.base_price)}</dd>
        </div>
        <div className="text-right">
          <dt className="text-xs text-stone-500">термін</dt>
          <dd className="font-medium">{pluralDays(item.days)}</dd>
        </div>
      </dl>
      {footer && <div className="mt-4 flex gap-2">{footer}</div>}
    </article>
  );
}
