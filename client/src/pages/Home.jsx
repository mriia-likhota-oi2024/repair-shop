import { api } from '../lib/api.js';
import { useAsync } from '../hooks/useAsync.js';
import { useAuth } from '../context/AuthContext.jsx';
import Button from '../components/ui/Button.jsx';
import RepairTypeCard from '../components/RepairTypeCard.jsx';
import { Spinner, ErrorMessage } from '../components/ui/States.jsx';

const STEPS = [
  { icon: '📸', title: 'Заявка з фото', text: 'Опишіть дефект і додайте до 5 фото — майстер побачить проблему ще до візиту.' },
  { icon: '🧮', title: 'Попередня ціна', text: 'Система одразу розраховує вартість і термін за видом ремонту й типом одягу.' },
  { icon: '🤝', title: 'Погодження', text: 'Якщо після огляду обсяг робіт зміниться, ви підтверджуєте нову ціну онлайн.' },
  { icon: '✅', title: 'Статус онлайн', text: 'Слідкуйте за етапами: оцінка → в роботі → готово до видачі.' },
];

export default function Home() {
  const { user, isMaster } = useAuth();
  const { data, error, loading, reload } = useAsync(api.repairTypes);

  return (
    <div className="space-y-16">
      <section className="grid items-center gap-8 rounded-3xl bg-gradient-to-br from-brand-700 to-brand-900 px-6 py-12 text-white sm:px-12 md:grid-cols-[3fr_2fr]">
        <div>
          <h1 className="text-3xl font-bold leading-tight text-white sm:text-4xl">
            Подаруйте улюбленим речам друге життя
          </h1>
          <p className="mt-4 max-w-xl text-brand-100">
            Вкорочення, заміна блискавки, підгонка по фігурі, штопка. Розрахуйте вартість онлайн
            і залиште заявку з фото дефекту — без черг і дзвінків.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Button size="lg" className="bg-white !text-brand-700 hover:bg-brand-50"
              to={isMaster ? '/master' : user ? '/orders/new' : '/register'}>
              {isMaster ? 'Перейти до заявок' : 'Залишити заявку'}
            </Button>
            <Button size="lg" variant="ghost" className="!text-white ring-1 ring-white/40 hover:bg-white/10" to="/calculator">
              Розрахувати вартість
            </Button>
          </div>
        </div>
        <div className="hidden text-center text-[9rem] leading-none md:block" aria-hidden>🪡</div>
      </section>

      <section>
        <h2 className="mb-6 text-2xl font-bold">Як це працює</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((s, i) => (
            <div key={s.title} className="rounded-2xl bg-white p-5 ring-1 ring-stone-200">
              <span className="text-3xl" aria-hidden>{s.icon}</span>
              <h3 className="mt-3 font-semibold">{i + 1}. {s.title}</h3>
              <p className="mt-1 text-sm text-stone-600">{s.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section>
        <div className="mb-6 flex items-end justify-between">
          <h2 className="text-2xl font-bold">Популярні послуги</h2>
          <Button variant="ghost" to="/services">Усі послуги →</Button>
        </div>
        {loading && <Spinner />}
        <ErrorMessage error={error} onRetry={reload} />
        {data && (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {data.slice(0, 3).map((r) => <RepairTypeCard key={r.id} item={r} />)}
          </div>
        )}
      </section>
    </div>
  );
}
