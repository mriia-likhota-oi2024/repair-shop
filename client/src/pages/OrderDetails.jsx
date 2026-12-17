import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { api } from '../lib/api.js';
import { useAsync } from '../hooks/useAsync.js';
import { useAuth } from '../context/AuthContext.jsx';
import { ACTION_LABELS, COMPLEXITY_LABELS, formatDate, formatPrice } from '../lib/format.js';
import PageHeader from '../components/ui/PageHeader.jsx';
import Card from '../components/ui/Card.jsx';
import Field from '../components/ui/Field.jsx';
import Button from '../components/ui/Button.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import StatusTimeline from '../components/StatusTimeline.jsx';
import PhotoPicker, { MAX_PHOTOS } from '../components/PhotoPicker.jsx';
import { Spinner, ErrorMessage } from '../components/ui/States.jsx';

const PROPOSAL_STATUS = { pending: 'очікує відповіді', accepted: 'прийнято', rejected: 'відхилено' };

export default function OrderDetails() {
  const { id } = useParams();
  const { isMaster } = useAuth();
  const { data: order, error, loading, reload } = useAsync(() => api.order(id), [id]);
  const [actionError, setActionError] = useState(null);
  const [busy, setBusy] = useState(null);

  /** Обгортка для дій: блокує кнопку, показує помилку, перезавантажує заявку. */
  async function run(key, fn) {
    setBusy(key);
    setActionError(null);
    try {
      await fn();
      reload();
    } catch (err) {
      setActionError(err);
    } finally {
      setBusy(null);
    }
  }

  if (loading && !order) return <Spinner />;
  if (error) return <ErrorMessage error={error} onRetry={reload} />;
  if (!order) return null;

  const pending = order.change_proposals?.find((p) => p.status === 'pending');
  const canAddPhotos = ['new', 'assessment'].includes(order.status) && order.photos.length < MAX_PHOTOS;

  function changeStatus(status) {
    if (status === 'cancelled' && !window.confirm('Скасувати заявку? Цю дію не можна відмінити.')) return;
    run(status, () => api.changeStatus(order.id, status));
  }

  return (
    <>
      <PageHeader
        title={`Заявка № ${order.id.slice(0, 8)}`}
        subtitle={`Створено ${formatDate(order.created_at)}`}
        actions={<StatusBadge status={order.status} />}
      />
      <ErrorMessage error={actionError} />

      <div className="mt-4 grid gap-6 lg:grid-cols-[3fr_2fr]">
        <div className="space-y-6">
          <Card title="Деталі">
            <dl className="grid gap-x-6 gap-y-3 text-sm sm:grid-cols-2">
              <Row label="Вид ремонту" value={order.repair_types?.name} />
              <Row label="Тип одягу" value={order.garment_types?.name} />
              <Row label="Складність" value={COMPLEXITY_LABELS[order.complexity]} />
              <Row label="Кількість" value={`${order.quantity} шт.`} />
              <Row label="Терміновість" value={order.urgent ? '⚡ Терміново' : 'Звичайна'} />
              {isMaster && <Row label="Клієнт" value={`${order.profiles?.full_name || '—'}${order.profiles?.phone ? `, ${order.profiles.phone}` : ''}`} />}
            </dl>
            <p className="mt-4 whitespace-pre-line rounded-lg bg-stone-50 p-3 text-sm">{order.description}</p>
          </Card>

          <Card title={`Фото (${order.photos.length}/${MAX_PHOTOS})`}>
            {order.photos.length === 0 && <p className="text-sm text-stone-500">Фото не додано.</p>}
            <div className="grid grid-cols-3 gap-3 sm:grid-cols-5">
              {order.photos.map((p, i) => p.url && (
                <a key={p.id} href={p.url} target="_blank" rel="noreferrer" className="aspect-square overflow-hidden rounded-lg ring-1 ring-stone-200">
                  <img src={p.url} alt={`Фото дефекту ${i + 1}`} className="size-full object-cover transition hover:scale-105" />
                </a>
              ))}
            </div>
            {canAddPhotos && (
              <AddPhotos left={MAX_PHOTOS - order.photos.length} busy={busy === 'photos'}
                onUpload={(files) => run('photos', () => api.uploadPhotos(order.id, files))} />
            )}
          </Card>

          <Card title="Пропозиції змін">
            {order.change_proposals?.length === 0 && <p className="text-sm text-stone-500">Змін не пропонувалось.</p>}
            <ul className="space-y-3">
              {order.change_proposals?.map((p) => (
                <li key={p.id} className={`rounded-lg p-3 text-sm ring-1 ${p.status === 'pending' ? 'bg-amber-50 ring-amber-200' : 'ring-stone-200'}`}>
                  <div className="flex flex-wrap justify-between gap-2">
                    <b>Нова ціна: {formatPrice(p.new_price)}</b>
                    <span className="text-xs text-stone-500">{formatDate(p.created_at)} · {PROPOSAL_STATUS[p.status]}</span>
                  </div>
                  <p className="mt-1">{p.text}</p>
                  {p.status === 'pending' && !isMaster && (
                    <div className="mt-3 flex gap-2">
                      <Button size="sm" loading={busy === 'accept'} onClick={() => run('accept', () => api.respondProposal(p.id, 'accepted'))}>Погодитись</Button>
                      <Button size="sm" variant="secondary" loading={busy === 'reject'} onClick={() => run('reject', () => api.respondProposal(p.id, 'rejected'))}>Відхилити</Button>
                    </div>
                  )}
                </li>
              ))}
            </ul>
            {isMaster && order.status === 'assessment' && (
              <ProposalForm busy={busy === 'proposal'} defaultPrice={order.est_price}
                onSubmit={(body) => run('proposal', () => api.createProposal(order.id, body))} />
            )}
          </Card>
        </div>

        <div className="space-y-6 lg:sticky lg:top-24 lg:self-start">
          <Card>
            <p className="text-sm text-stone-500">{order.final_price != null ? 'Погоджена ціна' : 'Попередня оцінка'}</p>
            <p className="text-3xl font-bold">{formatPrice(order.final_price ?? order.est_price)}</p>
            {order.final_price != null && Number(order.final_price) !== Number(order.est_price) && (
              <p className="text-xs text-stone-500">початкова оцінка: {formatPrice(order.est_price)}</p>
            )}
            {pending && !isMaster && <p className="mt-3 text-sm text-amber-800">Майстер запропонував зміни — перегляньте їх ліворуч.</p>}
            {order.nextStatuses?.length > 0 && (
              <div className="mt-4 flex flex-col gap-2">
                {order.nextStatuses.map((s) => (
                  <Button key={s} variant={s === 'cancelled' ? 'danger' : 'primary'} loading={busy === s} onClick={() => changeStatus(s)}>
                    {ACTION_LABELS[s] ?? s}
                  </Button>
                ))}
              </div>
            )}
          </Card>
          <Card title="Хід виконання">
            <StatusTimeline status={order.status} history={order.status_history} />
          </Card>
        </div>
      </div>
    </>
  );
}

function Row({ label, value }) {
  return (
    <div>
      <dt className="text-stone-500">{label}</dt>
      <dd className="font-medium">{value ?? '—'}</dd>
    </div>
  );
}

function AddPhotos({ left, busy, onUpload }) {
  const [files, setFiles] = useState([]);
  const [err, setErr] = useState(null);
  return (
    <div className="mt-4 border-t border-stone-100 pt-4">
      <PhotoPicker files={files} onChange={setFiles} limit={left} onError={setErr} />
      {err && <p className="mt-2 text-xs text-red-600">{err}</p>}
      {files.length > 0 && (
        <Button className="mt-3" size="sm" loading={busy} onClick={async () => { await onUpload(files); setFiles([]); }}>
          Завантажити ({files.length})
        </Button>
      )}
    </div>
  );
}

function ProposalForm({ busy, defaultPrice, onSubmit }) {
  const [text, setText] = useState('');
  const [price, setPrice] = useState(defaultPrice);
  return (
    <form className="mt-4 space-y-3 border-t border-stone-100 pt-4"
      onSubmit={(e) => { e.preventDefault(); onSubmit({ text: text.trim(), newPrice: Number(price) }); }}>
      <p className="text-sm font-medium">Запропонувати зміну обсягу чи ціни</p>
      <Field as="textarea" rows={3} required minLength={5} placeholder="Що змінилось після огляду"
        value={text} onChange={(e) => setText(e.target.value)} />
      <div className="flex items-end gap-3">
        <Field label="Нова ціна, грн" type="number" min={0} required value={price} onChange={(e) => setPrice(e.target.value)} className="flex-1" />
        <Button type="submit" loading={busy}>Надіслати клієнту</Button>
      </div>
    </form>
  );
}
