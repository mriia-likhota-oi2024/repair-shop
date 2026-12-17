import multer from 'multer';
import { HttpError } from '../utils/errors.js';

export const MAX_PHOTOS = 5;
const ALLOWED = ['image/jpeg', 'image/png', 'image/webp'];

export const photoUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024, files: MAX_PHOTOS },
  fileFilter: (_req, file, cb) =>
    ALLOWED.includes(file.mimetype)
      ? cb(null, true)
      : cb(new HttpError(400, 'Дозволені лише зображення JPEG, PNG або WebP')),
}).array('photos', MAX_PHOTOS);
