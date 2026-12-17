import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import Button from './ui/Button.jsx';

const PUBLIC_LINKS = [
  { to: '/services', label: 'Послуги' },
  { to: '/works', label: 'Наші роботи' },
  { to: '/calculator', label: 'Калькулятор' },
  { to: '/rules', label: 'Правила' },
];

/** Загальний каркас: шапка з навігацією (залежить від ролі), вміст сторінки, підвал. */
export default function Layout() {
  const { user, isMaster, signOut } = useAuth();
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();

  const links = [
    ...PUBLIC_LINKS,
    ...(user && !isMaster ? [{ to: '/orders', label: 'Мої заявки' }] : []),
    ...(isMaster ? [{ to: '/master', label: 'Заявки' }, { to: '/master/services', label: 'Каталог' }] : []),
  ];

  const linkCls = ({ isActive }) =>
    `rounded-lg px-3 py-2 text-sm font-medium transition ${isActive ? 'bg-brand-50 text-brand-700' : 'text-stone-600 hover:text-stone-900'}`;

  async function handleSignOut() {
    await signOut();
    navigate('/');
  }

  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-20 border-b border-stone-200 bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
          <Link to="/" className="flex items-center gap-2 font-bold text-brand-700">
            <span className="text-2xl" aria-hidden>🧵</span>
            <span className="hidden sm:inline">Майстерня ремонту одягу</span>
          </Link>

          <nav className="hidden items-center gap-1 lg:flex" aria-label="Головна навігація">
            {links.map((l) => <NavLink key={l.to} to={l.to} end className={linkCls}>{l.label}</NavLink>)}
          </nav>

          <div className="hidden items-center gap-2 lg:flex">
            {user ? (
              <>
                <span className="text-sm text-stone-600">
                  {user.fullName || user.email}{isMaster && <span className="ml-1 rounded bg-accent-500 px-1.5 py-0.5 text-xs text-white">майстер</span>}
                </span>
                <Button variant="ghost" size="sm" onClick={handleSignOut}>Вийти</Button>
              </>
            ) : (
              <>
                <Button variant="ghost" size="sm" to="/login">Увійти</Button>
                <Button size="sm" to="/register">Реєстрація</Button>
              </>
            )}
          </div>

          <button className="rounded-lg p-2 text-stone-600 hover:bg-stone-100 lg:hidden" onClick={() => setOpen((o) => !o)}
            aria-label="Меню" aria-expanded={open}>
            <span className="block text-xl leading-none">{open ? '✕' : '☰'}</span>
          </button>
        </div>

        {open && (
          <nav className="flex flex-col gap-1 border-t border-stone-200 px-4 py-3 lg:hidden" onClick={() => setOpen(false)}>
            {links.map((l) => <NavLink key={l.to} to={l.to} end className={linkCls}>{l.label}</NavLink>)}
            <div className="mt-2 flex gap-2">
              {user
                ? <Button variant="secondary" size="sm" onClick={handleSignOut}>Вийти</Button>
                : <><Button variant="secondary" size="sm" to="/login">Увійти</Button><Button size="sm" to="/register">Реєстрація</Button></>}
            </div>
          </nav>
        )}
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8">
        <Outlet />
      </main>

      <footer className="border-t border-stone-200 bg-white">
        <div className="mx-auto grid max-w-6xl gap-6 px-4 py-8 text-sm text-stone-600 sm:grid-cols-3">
          <div>
            <p className="font-semibold text-stone-800">Майстерня ремонту одягу</p>
            <p className="mt-1">Ремонт, підгонка та відновлення одягу.</p>
          </div>
          <div>
            <p className="font-semibold text-stone-800">Графік</p>
            <p className="mt-1">Пн–Пт 9:00–19:00, Сб 10:00–16:00</p>
          </div>
          <div>
            <p className="font-semibold text-stone-800">Контакти</p>
            <p className="mt-1">м. Львів · +38 (000) 000-00-00</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
