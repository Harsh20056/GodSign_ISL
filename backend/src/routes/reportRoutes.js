import express from 'express';
import { supabaseAdmin } from '../config/supabase.js';
import { asyncRoute } from '../middleware/asyncRoute.js';
import { authorize, protect } from '../middleware/auth.js';

const router = express.Router();

/**
 * Officers see their own department and admins see all of them.
 * Demo logins get only sample data and real logins get only real data.
 * All of it is decided from the account, so the browser cannot ask for anything else.
 */
router.get('/summary', protect, authorize('admin', 'operator'), asyncRoute(async (req, res) => {
  const { isDemo, role, department } = req.user;
  const scope = { p_is_demo: isDemo, p_department: role === 'admin' ? null : department };

  const [report, staff] = await Promise.all([
    supabaseAdmin.rpc('get_report', scope),
    supabaseAdmin.rpc('get_staff_progress', scope),
  ]);
  const error = report.error ?? staff.error;
  if (error) throw new Error(error.message);

  res.json({
    isDemo,
    ...report.data,
    staff: staff.data.map((person) => ({
      name: person.name,
      role: person.role,
      department: person.department,
      lessonsDone: person.lessons_done,
      lastActive: person.last_active,
    })),
  });
}));

export default router;
