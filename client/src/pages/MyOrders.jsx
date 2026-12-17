import { api } from '../lib/api.js';
import { useAsync } from '../hooks/useAsync.js';
import PageHeader from '../components/ui/PageHeader.jsx';
import Button from '../components/ui/Button.jsx';
import OrderCard from '../components/OrderCard.jsx';
import { Spinner, ErrorMessage, EmptyState } from '../components/ui/States.jsx';

const ACTIVE = ['new', 'assessment', 'approval', 'in_progress', 'ready'];

export default function MyOrders() {
  const { data, error, loading, reload } = useAsync(() => api.orders());
  const active = (data ?? []).filter((o) => ACTIVE.includes(o.status));
  const archive = (data ?? []).filter((o) => !ACTIVE.includes(o.status));
  const needsAction = active.filter((o) => o.status === 'approval').length;

  return (
    <>
      <PageHeader title="Мої заявки" subtitle="Статуси ремонту, погодження змін і архів замовлень."
        actions={<Button to="/orders/new">+ Нова заявка</Button>} />

      {needsAction > 0 && (
        <p className="mb-6 rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-900 ring-1 ring-amber-200">
          🔔 Майстер чекає вашого рішення щодо змін: {needsAction} {needsAction === 1 ? 'заявка' : 'заявки'}.
        </p>
      )}

      {loading && <Spinner />}
      <ErrorMessage error={error} onRetry={reload} />
      {data?.length === 0 && (
        <EmptyState title="У вас ще немає заявок" text="Опишіть, що потрібно відремонтувати, додайте фото — і майстер оцінить роботу."
          action={<Button to="/orders/new">Створити першу заявку</Button>} />
      )}

      {active.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-lg font-semibold">Активні ({active.length})</h2>
          {active.map((o) => <OrderCard key={o.id} order={o} />)}
        </section>
      )}
      {archive.length > 0 && (
        <section className="mt-10 space-y-3">
          <h2 className="text-lg font-semibold text-stone-500">Архів ({archive.length})</h2>
          {archive.map((o) => <OrderCard key={o.id} order={o} />)}
        </section>
      )}
    </>
  );
}
