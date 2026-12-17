import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { api } from '../lib/api.js';
import { useAsync } from '../hooks/useAsync.js';
import { useEstimate } from '../hooks/useEstimate.js';
import { loadDictionaries } from './Calculator.jsx';
import PageHeader from '../components/ui/PageHeader.jsx';
import Card from '../components/ui/Card.jsx';
import Field from '../components/ui/Field.jsx';
import Button from '../components/ui/Button.jsx';
import EstimateForm from '../components/EstimateForm.jsx';
import EstimateResult from '../components/EstimateResult.jsx';
import PhotoPicker from '../components/PhotoPicker.jsx';
import { Spinner, ErrorMessage } from '../components/ui/States.jsx';

export default function NewOrder() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const dicts = useAsync(loadDictionaries);

  // параметри можуть прийти з калькулятора через query-рядок
  const [value, setValue] = useState({
    repairTypeId: Number(params.get('repair')) || 0,
    garmentType: params.get('garment') ?? '',
    complexity: Number(params.get('complexity')) || 1,
    urgent: params.get('urgent') === '1',
    quantity: Number(params.get('quantity')) || 1,
  });
  const [description, setDescription] = useState('');
  const [files, setFiles] = useState([]);
  const [photoError, setPhotoError] = useState(null);
  const [fieldErrors, setFieldErrors] = useState({});
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);
  const estimate = useEstimate(value);

  async function submit(e) {
    e.preventDefault();
    const errs = {};
    if (!value.repairTypeId || !value.garmentType) errs.params = 'Оберіть вид ремонту і тип одягу';
    if (description.trim().length < 10) errs.description = 'Опишіть дефект детальніше (мінімум 10 символів)';
    setFieldErrors(errs);
    if (Object.keys(errs).length) return;

    setBusy(true);
    setError(null);
    try {
      // 1) створюємо заявку, 2) завантажуємо фото до неї
      const order = await api.createOrder({ ...value, description: description.trim() });
      if (files.length) await api.uploadPhotos(order.id, files);
      navigate(`/orders/${order.id}`, { replace: true });
    } catch (err) {
      setError(err);
      setBusy(false);
    }
  }

  return (
    <>
      <PageHeader title="Нова заявка на ремонт" subtitle="Майстер перегляне опис і фото, після чого підтвердить ціну або запропонує зміни." />
      {dicts.loading && <Spinner />}
      <ErrorMessage error={dicts.error} onRetry={dicts.reload} />
      {dicts.data && (
        <form onSubmit={submit} className="grid gap-6 lg:grid-cols-[3fr_2fr]">
          <div className="space-y-6">
            <Card title="1. Що ремонтуємо">
              <EstimateForm value={value} onChange={setValue} repairTypes={dicts.data[0]} garmentTypes={dicts.data[1]} />
              {fieldErrors.params && <p className="mt-2 text-xs text-red-600">{fieldErrors.params}</p>}
            </Card>
            <Card title="2. Опис дефекту">
              <Field as="textarea" rows={5} maxLength={2000} value={description} onChange={(e) => setDescription(e.target.value)}
                placeholder="Наприклад: розійшовся шов на лівому рукаві, близько 5 см; потрібно вкоротити на 3 см."
                error={fieldErrors.description} hint={`${description.length}/2000`} />
            </Card>
            <Card title="3. Фото дефектів">
              <p className="mb-3 text-sm text-stone-600">До 5 фото у форматі JPEG, PNG або WebP, кожне до 5 МБ.</p>
              <PhotoPicker files={files} onChange={setFiles} onError={setPhotoError} />
              {photoError && <p className="mt-2 text-xs text-red-600">{photoError}</p>}
            </Card>
          </div>
          <div className="space-y-4 lg:sticky lg:top-24 lg:self-start">
            <EstimateResult {...estimate} />
            <ErrorMessage error={error} />
            <Button type="submit" size="lg" className="w-full" loading={busy}>Надіслати заявку</Button>
          </div>
        </form>
      )}
    </>
  );
}
