import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import dotenv from 'dotenv';
import authRoutes from './routes/authRoutes.js';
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

// Data Stores for ISL content, progress tracking and kiosk feedback
const SERVICES_DATA = [
  {
    id: "serv_1",
    department_id: "police",
    category: "FIR",
    title: "File FIR / Complaint",
    description: "ISL sign translation for filing a police complaint.",
    vocabularies: [
      {
        id: "vocab_1",
        word: "Police",
        sign_key: "police_sign",
        media_type: "video",
        media_url: "https://example.com/police.mp4",
        instruction_text: "Extend index finger at chin and sweep downward twice."
      }
    ]
  },
  {
    id: "serv_2",
    department_id: "health",
    category: "Emergency",
    title: "Hospital Admission",
    description: "ISL guide for emergency medical assistance.",
    vocabularies: [
      {
        id: "vocab_2",
        word: "Doctor",
        sign_key: "doctor_sign",
        media_type: "video",
        media_url: "https://example.com/doctor.mp4",
        instruction_text: "Tap index and middle finger on wrist."
      }
    ]
  }
];

const LESSONS_DATA = [
  { id: 1, name: "Letter A", sign: "👍", instruction: "Make a closed fist with thumb pointing upwards." },
  { id: 2, name: "Letter B", sign: "✋", instruction: "Open palm with fingers held tightly together." },
  { id: 3, name: "Letter C", sign: "🤏", instruction: "Curved hand forming C shape." },
  { id: 4, name: "Letter D", sign: "☝️", instruction: "Point index finger straight up with thumb touching middle finger." },
  { id: 5, name: "Letter E", sign: "✊", instruction: "Curl all fingers tightly against the palm." }
];

let userProgressStore = {
  xp: 120,
  streakCount: 3,
  completedLessons: [1, 2]
};

let feedbackStore = [];

// Validation Schemas for teammate routes
import { z } from 'zod';
import { validateRequest } from './middleware/validator.js';

const completeLessonSchema = z.object({
  lessonId: z.number().int().positive("lessonId must be a positive integer"),
  xpGained: z.number().int().nonnegative().optional(),
});

const feedbackSchema = z.object({
  rating: z.number().int().min(1).max(5).default(5),
  comments: z.string().max(1000).optional(),
  kioskId: z.string().min(1).optional(),
  department: z.string().min(1).optional(),
});

// REST API ROUTES
app.get('/api/services', (req, res) => {
  const { department } = req.query;
  if (department) {
    return res.json(SERVICES_DATA.filter(s => s.department_id === department));
  }
  res.json(SERVICES_DATA);
});

app.get('/api/lessons', (req, res) => {
  res.json(LESSONS_DATA);
});

app.get('/api/progress', (req, res) => {
  res.json({
    xp: userProgressStore.xp,
    streakCount: userProgressStore.streakCount,
    completedLessons: userProgressStore.completedLessons,
    totalLessons: LESSONS_DATA.length,
    percentage: Math.round((userProgressStore.completedLessons.length / LESSONS_DATA.length) * 100)
  });
});

app.post('/api/progress/complete-lesson', validateRequest(completeLessonSchema), (req, res) => {
  const { lessonId, xpGained = 10 } = req.body;
  if (lessonId && !userProgressStore.completedLessons.includes(lessonId)) {
    userProgressStore.completedLessons.push(lessonId);
    userProgressStore.xp += xpGained;
  }
  res.json({
    message: "Progress updated successfully",
    progress: userProgressStore
  });
});

app.post('/api/feedback', validateRequest(feedbackSchema), (req, res) => {
  const { rating, comments, kioskId, department } = req.body;
  const newFeedback = {
    id: `fb_${Date.now()}`,
    rating: rating || 5,
    comments: comments || "No comments",
    kioskId: kioskId || "kiosk_01",
    department: department || "general",
    createdAt: new Date().toISOString()
  };

  feedbackStore.push(newFeedback);

  // Broadcast using Socket.IO instance attached to app
  const io = req.app.get('io');
  if (io) {
    io.emit('new_feedback_received', newFeedback);
  }

  res.status(201).json({
    message: "Feedback recorded successfully",
    feedback: newFeedback
  });
});

app.get('/api/feedback', (req, res) => {
  res.json(feedbackStore);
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
