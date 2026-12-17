import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import Card from '../components/ui/Card.jsx';
import Field from '../components/ui/Field.jsx';
import Button from '../components/ui/Button.jsx';
import { ErrorMessage } from '../components/ui/States.jsx';

const PHONE_RE = /^\+?[0-9\s()-]{10,18}$/;

/** Клієнтська валідація форми реєстрації. Повертає об'єкт помилок за полями. */
function validate(f) {
  const errors = {};
  if (f.fullName.trim().length < 2) errors.fullName = "Вкажіть ім'я";
  if (f.phone && !PHONE_RE.test(f.phone)) errors.phone = 'Формат: +380 XX XXX XX XX';
  if (f.password.length < 6) errors.password = 'Мінімум 6 символів';
  if (f.password !== f.password2) errors.password2 = 'Паролі не збігаються';
  return errors;
}

export default function Register() {
  const { signUp, session } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ fullName: '', phone: '', email: '', password: '', password2: '' });
  const [errors, setErrors] = useState({});
  const [error, setError] = useState(null);
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);

  if (session) return <Navigate to="/" replace />;
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    const v = validate(form);
    setErrors(v);
    if (Object.keys(v).length) return;
    setBusy(true);
    setError(null);
    try {
      const { needsConfirmation } = await signUp(form);
      if (needsConfirmation) setDone(true);
      else navigate('/orders');
    } catch (err) {
      setError(err);
    } finally {
      setBusy(false);
    }
  }

  if (done) {
    return (
      <div className="mx-auto max-w-md">
        <Card title="Майже готово!">
          <p className="text-sm text-stone-700">Ми надіслали лист на <b>{form.email}</b>. Перейдіть за посиланням у ньому, а потім увійдіть.</p>
          <Button className="mt-4" to="/login">До входу</Button>
        </Card>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-md">
      <Card title="Реєстрація клієнта">
        <form onSubmit={submit} className="space-y-4" noValidate>
          <Field label="Ім'я та прізвище" value={form.fullName} onChange={set('fullName')} error={errors.fullName} autoComplete="name" />
          <Field label="Телефон" type="tel" placeholder="+380…" value={form.phone} onChange={set('phone')} error={errors.phone}
            hint="Необов'язково — щоб майстер міг зателефонувати" autoComplete="tel" />
          <Field label="Email" type="email" required value={form.email} onChange={set('email')} autoComplete="email" />
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Пароль" type="password" value={form.password} onChange={set('password')} error={errors.password} autoComplete="new-password" />
            <Field label="Повторіть пароль" type="password" value={form.password2} onChange={set('password2')} error={errors.password2} autoComplete="new-password" />
          </div>
          <ErrorMessage error={error} />
          <Button type="submit" className="w-full" loading={busy}>Створити акаунт</Button>
          <p className="text-center text-sm text-stone-600">
            Уже є акаунт? <Link to="/login" className="font-medium text-brand-600 hover:underline">Увійти</Link>
          </p>
        </form>
      </Card>
    </div>
  );
}
