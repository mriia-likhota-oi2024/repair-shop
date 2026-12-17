import { Link } from 'react-router-dom';
import StatusBadge from './StatusBadge.jsx';
import { formatDate, formatPrice } from '../lib/format.js';

/** Рядок-картка заявки: «Мої заявки», панель майстра, головна сторінка клієнта. */
export default function OrderCard({ order, showClient = false }) {
  return (
    <Link
      to={`/orders/${order.id}`}
      className="grid gap-3 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-stone-200 transition hover:ring-brand-500 sm:grid-cols-[1fr_auto] sm:items-center"
    >
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <StatusBadge status={order.status} />
          {order.urgent && <span className="text-xs font-medium text-accent-500">⚡ терміново</span>}
          <span className="text-xs text-stone-500">№ {order.id.slice(0, 8)} · {formatDate(order.created_at)}</span>
        </div>
        <p className="mt-2 font-medium">
          {order.repair_types?.name} — {order.garment_types?.name?.toLowerCase()}
        </p>
        <p className="truncate text-sm text-stone-600">{order.description}</p>
        {showClient && order.profiles && (
          <p className="mt-1 text-xs text-stone-500">
            Клієнт: {order.profiles.full_name || 'без імені'}{order.profiles.phone ? `, ${order.profiles.phone}` : ''}
          </p>
        )}
      </div>
      <div className="text-left sm:text-right">
        <p className="text-lg font-semibold">{formatPrice(order.final_price ?? order.est_price)}</p>
        <p className="text-xs text-stone-500">{order.final_price != null ? 'погоджена ціна' : 'попередня оцінка'}</p>
      </div>
    </Link>
  );
}
