import { useState } from 'react';
import { api } from '../lib/api.js';
import { useAsync } from '../hooks/useAsync.js';
import PageHeader from '../components/ui/PageHeader.jsx';
import Card from '../components/ui/Card.jsx';
import Field from '../components/ui/Field.jsx';
import Button from '../components/ui/Button.jsx';
import RepairTypeCard from '../components/RepairTypeCard.jsx';
import { Spinner, ErrorMessage } from '../components/ui/States.jsx';

const EMPTY = { name: '', description: '', base_price: '', unit: 'шт', days: 3 };

/** Керування каталогом видів ремонту (лише для майстра). */
export default function ManageServices() {
  const { data, error, loading, reload } = useAsync(api.repairTypes);
  const [form, setForm] = useState(EMPTY);
  const [editId, setEditId] = useState(null);
  const [formError, setFormError] = useState(null);
  const [busy, setBusy] = useState(false);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  function edit(item) {
    setEditId(item.id);
    setForm({ name: item.name, description: item.description ?? '', base_price: item.base_price, unit: item.unit, days: item.days });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function reset() {
    setEditId(null);
    setForm(EMPTY);
    setFormError(null);
  }

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setFormError(null);
    const body = { ...form, base_price: Number(form.base_price), days: Number(form.days) };
    try {
      if (editId) await api.updateRepairType(editId, body);
      else await api.createRepairType(body);
      reset();
      reload();
    } catch (err) {
      setFormError(err);
    } finally {
      setBusy(false);
    }
  }

  async function remove(item) {
    if (!window.confirm(`Прибрати «${item.name}» з каталогу? Наявні заявки збережуться.`)) return;
    try {
      await api.deleteRepairType(item.id);
      if (editId === item.id) reset();
      reload();
    } catch (err) {
      setFormError(err);
    }
  }

  return (
    <>
      <PageHeader title="Каталог послуг" subtitle="Базові ціни й терміни, з яких калькулятор рахує вартість." />
      <div className="grid gap-6 lg:grid-cols-[2fr_3fr]">
        <Card title={editId ? 'Редагування послуги' : 'Нова послуга'} className="lg:sticky lg:top-24 lg:self-start">
          <form onSubmit={submit} className="space-y-4">
            <Field label="Назва" required minLength={2} value={form.name} onChange={set('name')} />
            <Field as="textarea" rows={3} label="Опис" value={form.description} onChange={set('description')} />
            <div className="grid grid-cols-3 gap-3">
              <Field label="Ціна, грн" type="number" min={0} required value={form.base_price} onChange={set('base_price')} />
              <Field label="Одиниця" value={form.unit} onChange={set('unit')} />
              <Field label="Днів" type="number" min={1} max={60} required value={form.days} onChange={set('days')} />
            </div>
            <ErrorMessage error={formError} />
            <div className="flex gap-2">
              <Button type="submit" loading={busy}>{editId ? 'Зберегти' : 'Додати'}</Button>
              {editId && <Button type="button" variant="secondary" onClick={reset}>Скасувати</Button>}
            </div>
          </form>
        </Card>

        <div>
          {loading && <Spinner />}
          <ErrorMessage error={error} onRetry={reload} />
          <div className="grid gap-4 sm:grid-cols-2">
            {data?.map((r) => (
              <RepairTypeCard key={r.id} item={r} footer={
                <>
                  <Button size="sm" variant="secondary" onClick={() => edit(r)}>Редагувати</Button>
                  <Button size="sm" variant="danger" onClick={() => remove(r)}>Прибрати</Button>
                </>
              } />
            ))}
          </div>
        </div>
      </div>
    </>
  );
}
