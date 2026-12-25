import express from 'express';
import { z } from 'zod';
import { supabaseAdmin } from '../config/supabase.js';
import { protect } from '../middleware/auth.js';
import { validateRequest } from '../middleware/validator.js';

const router = express.Router();
router.use(protect);

const letterSchema = z.object({
  kind: z.literal('letter'),
  itemId: z.string().regex(/^([1-9]|1\d|2[0-6])$/, 'Letters are numbered 1 to 26'),
});
const messageSchema = z.object({ kind: z.literal('message'), itemId: z.string().regex(/^[a-z]{1,30}$/) });
const saveSchema = z.object({
  items: z.array(z.discriminatedUnion('kind', [letterSchema, messageSchema])).min(1).max(40),
});

// Everyone reads and changes only their own progress: the user id comes from the login
router.get('/', async (req, res, next) => {
  const { data, error } = await supabaseAdmin
    .from('user_progress')
    .select('kind, item_id')
    .eq('user_id', req.user.id);
  if (error) return next(new Error(error.message));

  const getItems = (kind) => data.filter((row) => row.kind === kind).map((row) => row.item_id);
  res.json({ letters: getItems('letter').map(Number), messages: getItems('message') });
});

router.post('/', validateRequest(saveSchema), async (req, res, next) => {
  const rows = req.body.items.map(({ kind, itemId }) => ({ user_id: req.user.id, kind, item_id: itemId }));
  const { error } = await supabaseAdmin
    .from('user_progress')
    .upsert(rows, { onConflict: 'user_id,kind,item_id', ignoreDuplicates: true });
  if (error) return next(new Error(error.message));

  res.status(201).json({ success: true });
});

// Demo logins only: puts all sample data back, so the next visitor finds the demo as it should be
router.delete('/', async (req, res, next) => {
  if (!req.user.isDemo) {
    return next(Object.assign(new Error('Only demo accounts can be reset'), { statusCode: 403, code: 'FORBIDDEN' }));
  }
  const { error } = await supabaseAdmin.rpc('load_demo_data');
  if (error) return next(new Error(error.message));

  res.json({ success: true });
});

export default router;
