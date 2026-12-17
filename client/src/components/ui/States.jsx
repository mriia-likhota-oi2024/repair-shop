/** Стани завантаження, помилки та порожнього списку — однаково на всіх сторінках. */
export function Spinner({ label = 'Завантаження…' }) {
  return (
    <div className="flex items-center justify-center gap-3 py-12 text-stone-500" role="status">
      <span className="size-5 animate-spin rounded-full border-2 border-brand-500 border-t-transparent" />
      {label}
    </div>
  );
}

export function ErrorMessage({ error, onRetry }) {
  if (!error) return null;
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-800 ring-1 ring-red-200" role="alert">
      <span>{error.message ?? String(error)}</span>
      {onRetry && <button className="font-medium underline" onClick={onRetry}>Спробувати ще</button>}
    </div>
  );
}

export function EmptyState({ title, text, action }) {
  return (
    <div className="flex flex-col items-center gap-2 rounded-2xl border-2 border-dashed border-stone-200 px-6 py-12 text-center">
      <span className="text-4xl" aria-hidden>🧺</span>
      <p className="font-medium text-stone-800">{title}</p>
      {text && <p className="max-w-md text-sm text-stone-500">{text}</p>}
      {action && <div className="mt-2">{action}</div>}
    </div>
  );
}
