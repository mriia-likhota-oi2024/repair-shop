import { Router } from 'express';
import catalogRoutes from './catalog.routes.js';
import ordersRoutes from './orders.routes.js';
import { requireAuth } from '../middleware/auth.js';
import { getMe } from '../controllers/me.js';

const r = Router();
r.get('/health', (_req, res) => res.json({ status: 'ok' }));
r.get('/me', requireAuth, getMe);
r.use(catalogRoutes);
r.use(ordersRoutes);

export default r;
