import Button from '../components/ui/Button.jsx';

export default function NotFound() {
  return (
    <div className="flex flex-col items-center gap-4 py-20 text-center">
      <span className="text-6xl" aria-hidden>🧦</span>
      <h1 className="text-2xl font-bold">Сторінку не знайдено</h1>
      <p className="text-stone-600">Схоже, ця сторінка загубилась, як шкарпетка після прання.</p>
      <Button to="/">На головну</Button>
    </div>
  );
}
