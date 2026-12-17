import Field from './ui/Field.jsx';
import { COMPLEXITY_LABELS } from '../lib/format.js';

/**
 * Параметри ремонту, від яких залежить ціна. Спільна для калькулятора і створення заявки.
 * value: { repairTypeId, garmentType, complexity, urgent, quantity }
 */
export default function EstimateForm({ value, onChange, repairTypes, garmentTypes }) {
  const set = (key) => (e) => {
    const v = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    onChange({ ...value, [key]: ['repairTypeId', 'complexity', 'quantity'].includes(key) ? Number(v) : v });
  };

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <Field as="select" label="Вид ремонту" value={value.repairTypeId || ''} onChange={set('repairTypeId')} required>
        <option value="" disabled>Оберіть…</option>
        {repairTypes.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
      </Field>

      <Field as="select" label="Тип одягу" value={value.garmentType || ''} onChange={set('garmentType')} required>
        <option value="" disabled>Оберіть…</option>
        {garmentTypes.map((g) => <option key={g.code} value={g.code}>{g.name}</option>)}
      </Field>

      <fieldset className="flex flex-col gap-1.5">
        <legend className="mb-1.5 text-sm font-medium text-stone-700">Складність</legend>
        <div className="grid grid-cols-3 gap-2">
          {[1, 2, 3].map((c) => (
            <label
              key={c}
              className={`cursor-pointer rounded-lg px-3 py-2 text-center text-sm ring-1 transition
                ${value.complexity === c ? 'bg-brand-600 text-white ring-brand-600' : 'bg-white ring-stone-300 hover:bg-stone-50'}`}
            >
              <input type="radio" name="complexity" value={c} checked={value.complexity === c}
                onChange={set('complexity')} className="sr-only" />
              {COMPLEXITY_LABELS[c]}
            </label>
          ))}
        </div>
      </fieldset>

      <Field type="number" label="Кількість виробів" min={1} max={20}
        value={value.quantity} onChange={set('quantity')} />

      <label className="flex items-center gap-3 rounded-lg bg-amber-50 px-4 py-3 text-sm ring-1 ring-amber-200 sm:col-span-2">
        <input type="checkbox" checked={value.urgent} onChange={set('urgent')} className="size-4 accent-accent-500" />
        <span><b>Терміново</b> — виконання вдвічі швидше, вартість ×1,5</span>
      </label>
    </div>
  );
}
