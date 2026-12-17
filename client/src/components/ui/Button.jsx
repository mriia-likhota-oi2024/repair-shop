import { Link } from 'react-router-dom';

const VARIANTS = {
  primary: 'bg-brand-600 text-white hover:bg-brand-700 disabled:bg-brand-200',
  secondary: 'bg-white text-stone-800 ring-1 ring-stone-300 hover:bg-stone-100 disabled:text-stone-400',
  danger: 'bg-white text-red-700 ring-1 ring-red-200 hover:bg-red-50 disabled:text-red-300',
  ghost: 'text-stone-600 hover:bg-stone-100',
};
const SIZES = { sm: 'px-3 py-1.5 text-sm', md: 'px-4 py-2 text-sm', lg: 'px-6 py-3 text-base' };

/**
 * Кнопка або посилання у вигляді кнопки (якщо передано `to`).
 * Використовується на всіх сторінках застосунку.
 */
export default function Button({ variant = 'primary', size = 'md', to, loading, disabled, className = '', children, ...props }) {
  const cls = `inline-flex items-center justify-center gap-2 rounded-lg font-medium transition-colors
    focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500
    disabled:cursor-not-allowed ${VARIANTS[variant]} ${SIZES[size]} ${className}`;

  if (to) return <Link to={to} className={cls} {...props}>{children}</Link>;
  return (
    <button className={cls} {...props} disabled={loading || disabled}>
      {loading && <span className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent" />}
      {children}
    </button>
  );
}
