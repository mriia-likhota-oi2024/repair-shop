const control = `w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm
  focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-100 disabled:bg-stone-100`;

/** Поле форми з підписом і повідомленням про помилку. `as` = input | select | textarea. */
export default function Field({ label, error, hint, as = 'input', children, className = '', ...props }) {
  const Tag = as;
  return (
    <label className={`flex flex-col gap-1.5 ${className}`}>
      {label && <span className="text-sm font-medium text-stone-700">{label}</span>}
      <Tag className={control} aria-invalid={Boolean(error)} {...props}>{children}</Tag>
      {hint && !error && <span className="text-xs text-stone-500">{hint}</span>}
      {error && <span className="text-xs text-red-600">{error}</span>}
    </label>
  );
}
