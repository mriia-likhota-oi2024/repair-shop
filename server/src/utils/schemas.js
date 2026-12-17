import { z } from 'zod';
import { STATUSES } from '../services/statusMachine.js';

const estimateFields = {
  repairTypeId: z.coerce.number().int().positive(),
  garmentType: z.string().min(1).max(30),
  complexity: z.coerce.number().int().min(1).max(3).default(1),
  urgent: z.boolean().default(false),
  quantity: z.coerce.number().int().min(1).max(20).default(1),
};

export const calculatorSchema = z.object(estimateFields);

export const createOrderSchema = z.object({
  ...estimateFields,
  description: z.string().trim().min(10, 'Опишіть дефект детальніше (мінімум 10 символів)').max(2000),
});

export const statusSchema = z.object({ status: z.enum(STATUSES) });

export const proposalSchema = z.object({
  text: z.string().trim().min(5).max(1000),
  newPrice: z.coerce.number().min(0).max(1_000_000),
});

export const respondSchema = z.object({ decision: z.enum(['accepted', 'rejected']) });

export const repairTypeSchema = z.object({
  name: z.string().trim().min(2).max(120),
  description: z.string().trim().max(1000).optional(),
  base_price: z.coerce.number().min(0).max(100000),
  unit: z.string().trim().max(10).default('шт'),
  days: z.coerce.number().int().min(1).max(60).default(3),
});
