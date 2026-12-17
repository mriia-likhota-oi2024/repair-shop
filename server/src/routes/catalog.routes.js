import { Router } from 'express';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { calculatorSchema, repairTypeSchema } from '../utils/schemas.js';
import * as c from '../controllers/catalog.js';

const r = Router();

// публічні
r.get('/repair-types', c.listRepairTypes);
r.get('/garment-types', c.listGarmentTypes);
r.get('/works', c.listWorks);
r.post('/calculator', validate(calculatorSchema), c.calculate);

// лише майстер
r.post('/repair-types', requireAuth, requireRole('master'), validate(repairTypeSchema), c.createRepairType);
r.put('/repair-types/:id', requireAuth, requireRole('master'), validate(repairTypeSchema), c.updateRepairType);
r.delete('/repair-types/:id', requireAuth, requireRole('master'), c.deleteRepairType);

export default r;
