import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { api } from '../lib/api.js';
import { useAsync } from '../hooks/useAsync.js';
import { useEstimate } from '../hooks/useEstimate.js';
import { useAuth } from '../context/AuthContext.jsx';
import PageHeader from '../components/ui/PageHeader.jsx';
import Card from '../components/ui/Card.jsx';
import Button from '../components/ui/Button.jsx';
import EstimateForm from '../components/EstimateForm.jsx';
import EstimateResult from '../components/EstimateResult.jsx';
import { Spinner, ErrorMessage } from '../components/ui/States.jsx';

/** Довідники для форм розрахунку: завантажуються паралельно. */
export const loadDictionaries = () => Promise.all([api.repairTypes(), api.garmentTypes()]);

export default function Calculator() {
  const [params] = useSearchParams();
  const { user, isMaster } = useAuth();
  const dicts = useAsync(loadDictionaries);
  const [value, setValue] = useState({
    repairTypeId: Number(params.get('repair')) || 0,
    garmentType: params.get('garment') ?? '',
    complexity: 1,
    urgent: false,
    quantity: 1,
  });
  const estimate = useEstimate(value);

  const query = new URLSearchParams({
    repair: value.repairTypeId, garment: value.garmentType,
    complexity: value.complexity, urgent: value.urgent ? 1 : 0, quantity: value.quantity,
  });

  return (
    <>
      <PageHeader title="Калькулятор вартості" subtitle="Оберіть параметри — ціна і термін перераховуються автоматично." />
      {dicts.loading && <Spinner />}
      <ErrorMessage error={dicts.error} onRetry={dicts.reload} />
      {dicts.data && (
        <div className="grid gap-6 lg:grid-cols-[3fr_2fr]">
          <Card title="Параметри ремонту" className="lg:self-start">
            <EstimateForm value={value} onChange={setValue} repairTypes={dicts.data[0]} garmentTypes={dicts.data[1]} />
          </Card>
          <div className="space-y-4">
            <EstimateResult {...estimate} detailed />
            {!isMaster && estimate.result && (
              <Button className="w-full" size="lg" to={user ? `/orders/new?${query}` : '/register'}>
                {user ? 'Оформити заявку з цими параметрами' : 'Зареєструватися і оформити заявку'}
              </Button>
            )}
            <Card title="Коефіцієнти">
              <table className="w-full text-sm">
                <tbody className="divide-y divide-stone-100">
                  {dicts.data[1].map((g) => (
                    <tr key={g.code}><td className="py-1.5">{g.name}</td><td className="text-right font-mono">×{Number(g.coef).toFixed(2)}</td></tr>
                  ))}
                  <tr><td className="py-1.5">Середня / складна робота</td><td className="text-right font-mono">×1.3 / ×1.7</td></tr>
                  <tr><td className="py-1.5">Терміново</td><td className="text-right font-mono">×1.5</td></tr>
                </tbody>
              </table>
            </Card>
          </div>
        </div>
      )}
    </>
  );
}
