import { Router } from 'express';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { photoUpload } from '../middleware/upload.js';
import { createOrderSchema, statusSchema, proposalSchema, respondSchema } from '../utils/schemas.js';
import * as o from '../controllers/orders.js';

const r = Router();
r.use(['/orders', '/proposals'], requireAuth);

r.get('/orders', o.listOrders);
r.post('/orders', validate(createOrderSchema), o.createOrder);
r.get('/orders/:id', o.getOrder);
r.patch('/orders/:id/status', validate(statusSchema), o.changeStatus);
r.post('/orders/:id/photos', photoUpload, o.uploadPhotos);

r.post('/orders/:id/proposals', requireRole('master'), validate(proposalSchema), o.createProposal);
r.post('/proposals/:id/respond', requireRole('client'), validate(respondSchema), o.respondProposal);

export default r;
