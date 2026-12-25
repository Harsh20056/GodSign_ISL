import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import dotenv from 'dotenv';
import { z } from 'zod';
import authRoutes from './routes/authRoutes.js';
import feedbackRoutes from './routes/feedbackRoutes.js';
import progressRoutes from './routes/progressRoutes.js';
import reportRoutes from './routes/reportRoutes.js';
import { validateRequest } from './middleware/validator.js';
import { supabaseAdmin } from './config/supabase.js';
import { LESSONS, VOCABULARIES } from './data/signContent.js';
import { requestId, requestLogger } from './middleware/requestLogger.js';
import { apiLimiter, authLimiter } from './middleware/rateLimiter.js';
import { errorHandler } from './middleware/errorHandler.js';
import { protect, authorize } from './middleware/auth.js';

// Ensure env is loaded (startup validation happens in server.js)
dotenv.config();

const app = express();

// 1. Request ID attachment
app.use(requestId);

// 2. Security Headers (Helmet)
app.use(helmet());

// 3. CORS Configuration
const allowedOrigin = process.env.CLIENT_URL || 'http://localhost:5173';
app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests with no origin (e.g. server-to-server or testing scripts)
      if (!origin) return callback(null, true);

      if (origin === allowedOrigin) {
        return callback(null, true);
      }

      const corsError = new Error(`Origin ${origin} is not allowed by CORS`);
      corsError.statusCode = 403;
      corsError.code = 'FORBIDDEN';
      return callback(corsError);
    },
    credentials: true,
  })
);

// 4. Request Body Size Limits
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ limit: '10mb', extended: true }));

// 5. Rate Limiting
// General rate limiter applied globally
app.use(apiLimiter);

// Stricter rate limiter applied specifically to authentication paths
app.use('/api/auth', authLimiter);

// 6. Safe Audit Logging
app.use(requestLogger);

// Health Check / Base Route
app.get('/', (req, res) => {
  res.json({ message: 'GodSign ISL API (Supabase Integration) is running safely' });
});

// 7. Mount Routers
app.use('/api/auth', authRoutes);
app.use('/api/feedback', feedbackRoutes);
app.use('/api/progress', progressRoutes);
app.use('/api/reports', reportRoutes);

// ISL content
const SERVICES_DATA = [
  {
    id: "serv_1",
    department_id: "police",
    category: "FIR",
    title: "File FIR / Complaint",
    description: "ISL sign translation for filing a police complaint.",
    vocabularies: [VOCABULARIES[0]]
  },
  {
    id: "serv_2",
    department_id: "health",
    category: "Emergency",
    title: "Hospital Admission / Medical Emergency",
    description: "ISL guide for emergency medical assistance.",
    vocabularies: [VOCABULARIES[1]]
  },
  {
    id: "serv_3",
    department_id: "transport",
    category: "Licensing",
    title: "Driving License & RC Renewal",
    description: "ISL assistance for vehicle registration and driving license.",
    vocabularies: [VOCABULARIES[2]]
  },
  {
    id: "serv_4",
    department_id: "general",
    category: "Courtesy",
    title: "Thank You / Feedback",
    description: "ISL sign gesture for expressing gratitude.",
    vocabularies: [VOCABULARIES[3]]
  }
];

// REST API ROUTES
app.get('/api/users', async (req, res) => {
  try {
    const { data, error } = await supabaseAdmin.from('profiles').select('*');
    if (!error && data && data.length > 0) {
      const formatted = data.map(p => ({
        id: p.id,
        name: p.name,
        email: `${p.name.toLowerCase().replace(/\s+/g, '.')}@godsign.gov.in`,
        role: p.role ? (p.role.charAt(0).toUpperCase() + p.role.slice(1)) : 'Operator',
        status: p.is_active ? 'Active' : 'Inactive'
      }));
      return res.json(formatted);
    }
  } catch (err) {
    console.warn("Supabase profiles query note:", err.message);
  }
  res.json(usersStore);
});

app.get('/api/services', async (req, res) => {
  try {
    const { department } = req.query;
    let query = supabaseAdmin.from('services').select(`*, vocabularies (*)`);
    if (department) {
      query = query.eq('department_id', department);
    }
    const { data, error } = await query;
    if (!error && data && data.length > 0) {
      return res.json(data);
    }
  } catch (err) {
    console.warn("Supabase services query note:", err.message);
  }
  const { department } = req.query;
  if (department) {
    return res.json(SERVICES_DATA.filter(s => s.department_id === department));
  }
  res.json(SERVICES_DATA);
});

app.get('/api/lessons', async (req, res) => {
  try {
    const { data, error } = await supabaseAdmin.from('lessons').select('*');
    if (!error && data && data.length > 0) {
      return res.json(data);
    }
  } catch (err) {
    console.warn("Supabase lessons query note:", err.message);
  }
  res.json(LESSONS);
});

// Test endpoints for verification suite (only active in test environment)
if (process.env.NODE_ENV === 'test') {
  app.get('/test-api', apiLimiter, (req, res) => {
    res.json({ message: 'api success' });
  });

  app.get('/test-auth-limiter', authLimiter, (req, res) => {
    res.json({ message: 'auth success' });
  });

  const testLoginSchema = z.object({
    email: z.string().email(),
    password: z.string().min(6),
  });

  app.post('/test-validate', validateRequest(testLoginSchema), (req, res) => {
    res.json({ success: true, data: req.body });
  });

  app.get('/test-protected', protect, (req, res) => {
    res.json({ success: true, user: req.user });
  });

  app.get('/test-admin', protect, authorize('admin'), (req, res) => {
    res.json({ success: true });
  });
}

// 8. 404 Handler for undefined routes
app.use((req, res, next) => {
  const error = new Error(`Route ${req.method} ${req.path} not found`);
  error.statusCode = 404;
  error.code = 'NOT_FOUND';
  next(error);
});

// 9. Centralized Error Handler (Must be registered last)
app.use(errorHandler);

export default app;
