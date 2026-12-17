import { useEffect, useMemo } from 'react';

export const MAX_PHOTOS = 5;
const ACCEPT = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_SIZE = 5 * 1024 * 1024;

/** Вибір фото дефектів з прев'ю та перевіркою типу й розміру (ті самі обмеження, що й на сервері). */
export default function PhotoPicker({ files, onChange, limit = MAX_PHOTOS, onError }) {
  const previews = useMemo(() => files.map((f) => URL.createObjectURL(f)), [files]);
  useEffect(() => () => previews.forEach(URL.revokeObjectURL), [previews]);

  function handle(e) {
    const picked = [...e.target.files];
    e.target.value = '';
    const bad = picked.find((f) => !ACCEPT.includes(f.type) || f.size > MAX_SIZE);
    if (bad) { onError?.(`Файл «${bad.name}»: лише JPEG/PNG/WebP до 5 МБ`); return; }
    const next = [...files, ...picked].slice(0, limit);
    if (files.length + picked.length > limit) onError?.(`Можна додати не більше ${limit} фото`);
    else onError?.(null);
    onChange(next);
  }

  return (
    <div className="grid grid-cols-3 gap-3 sm:grid-cols-5">
      {previews.map((src, i) => (
        <div key={src} className="group relative aspect-square overflow-hidden rounded-lg ring-1 ring-stone-200">
          <img src={src} alt={`Фото ${i + 1}`} className="size-full object-cover" />
          <button type="button" onClick={() => onChange(files.filter((_, j) => j !== i))}
            className="absolute right-1 top-1 rounded-full bg-black/60 px-2 text-sm text-white opacity-0 transition group-hover:opacity-100 focus:opacity-100"
            aria-label="Прибрати фото">×</button>
        </div>
      ))}
      {files.length < limit && (
        <label className="flex aspect-square cursor-pointer flex-col items-center justify-center gap-1 rounded-lg border-2 border-dashed border-stone-300 text-stone-500 transition hover:border-brand-500 hover:text-brand-600">
          <span className="text-2xl">＋</span>
          <span className="text-xs">Фото</span>
          <input type="file" accept={ACCEPT.join(',')} multiple onChange={handle} className="sr-only" />
        </label>
      )}
    </div>
  );
}
