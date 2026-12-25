import { randomUUID } from 'node:crypto';
import express from 'express';
import { z } from 'zod';
import { supabaseAdmin } from '../config/supabase.js';
import { asyncRoute } from '../middleware/asyncRoute.js';
import { validateRequest } from '../middleware/validator.js';
import { isTrustedTablet, parseTabletId } from '../tablets.js';

const router = express.Router();

const ratingSchema = z.object({
  rating: z.number().int().min(1).max(5),
  tabletId: z.string().refine((id) => parseTabletId(id) !== null, 'Unknown tablet'),
  code: z.string().max(100).nullish(),
});

// Visitors rate their visit on the kiosk, without signing in
router.post('/', validateRequest(ratingSchema), asyncRoute(async (req, res) => {
  const { rating, tabletId, code } = req.body;
  if (!isTrustedTablet(tabletId, code)) {
    throw Object.assign(new Error('This tablet needs its setup link'), { statusCode: 403, code: 'FORBIDDEN' });
  }
  const { isDemo, department } = parseTabletId(tabletId);

  const { error } = await supabaseAdmin
    .from('feedback')
    .insert({ id: randomUUID(), rating, kiosk_id: tabletId, department, is_demo: isDemo });
  if (error) throw new Error(error.message);

  res.status(201).json({ success: true });
}));

export default router;
