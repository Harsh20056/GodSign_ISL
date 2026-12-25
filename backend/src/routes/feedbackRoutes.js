import { randomUUID } from 'node:crypto';
import express from 'express';
import { z } from 'zod';
import { supabaseAdmin } from '../config/supabase.js';
import { validateRequest } from '../middleware/validator.js';
import { parseTabletId } from '../tablets.js';

const router = express.Router();

const ratingSchema = z.object({
  rating: z.number().int().min(1).max(5),
  tabletId: z.string().refine((id) => parseTabletId(id) !== null, 'Unknown tablet'),
});

// Visitors rate their visit on the kiosk, without signing in
router.post('/', validateRequest(ratingSchema), async (req, res, next) => {
  const { rating, tabletId } = req.body;
  const { isDemo, department } = parseTabletId(tabletId);

  const { error } = await supabaseAdmin
    .from('feedback')
    .insert({ id: randomUUID(), rating, kiosk_id: tabletId, department, is_demo: isDemo });
  if (error) return next(new Error(error.message));

  res.status(201).json({ success: true });
});

export default router;
