import { HttpError } from '../utils/errors.js';

export const validate = (schema) => (req, _res, next) => {
  const result = schema.safeParse(req.body);
  if (!result.success) {
    throw new HttpError(400, 'Некоректні дані', result.error.issues.map((i) => ({
      field: i.path.join('.'), message: i.message,
    })));
  }
  req.body = result.data;
  next();
};
