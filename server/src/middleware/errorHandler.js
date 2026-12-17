import { HttpError } from '../utils/errors.js';

export const notFound = (_req, _res, next) => next(new HttpError(404, 'Маршрут не знайдено'));

// eslint-disable-next-line no-unused-vars
export function errorHandler(err, _req, res, _next) {
  if (err instanceof HttpError) {
    return res.status(err.status).json({ error: err.message, details: err.details });
  }
    if (err?.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Некоректний JSON у тілі запиту' });
  }
  if (err?.name === 'MulterError') {
    return res.status(400).json({ error: `Помилка завантаження файлу: ${err.message}` });
  }
  console.error('[unhandled]', err);
  res.status(500).json({ error: 'Внутрішня помилка сервера' });
}
