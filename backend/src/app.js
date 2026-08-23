import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import dotenv from 'dotenv';
import authRoutes from './routes/authRoutes.js';
import { requestId, requestLogger } from './middleware/requestLogger.js';
import { apiLimiter, authLimiter } from './middleware/rateLimiter.js';
import { errorHandler } from './middleware/errorHandler.js';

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
