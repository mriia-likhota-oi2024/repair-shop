export class HttpError extends Error {
  constructor(status, message, details) {
    super(message);
    this.status = status;
    this.details = details;
  }
}

/** Розбір відповіді Supabase: кидає 500 при помилці БД, інакше повертає data. */
export function unwrap({ data, error }) {
  if (error) {
    console.error('[db]', error.message);
    throw new HttpError(500, 'Помилка бази даних');
  }
  return data;
}
