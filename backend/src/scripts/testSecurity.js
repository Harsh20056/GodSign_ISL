import test from 'node:test';
import assert from 'node:assert';
import express from 'express';
import { z } from 'zod';
import cors from 'cors';
import helmet from 'helmet';
import { requestId, requestLogger } from '../middleware/requestLogger.js';
import { apiLimiter, authLimiter } from '../middleware/rateLimiter.js';
import { errorHandler } from '../middleware/errorHandler.js';
import { validateRequest } from '../middleware/validator.js';
import { protect, authorize } from '../middleware/auth.js';

// Setup isolated Express server replicating backend app pipeline
const testApp = express();

testApp.use(requestId);
testApp.use(helmet());

const allowedOrigin = 'http://localhost:5173';
testApp.use(
  cors({
    origin: (origin, callback) => {
      if (!origin) return callback(null, true);
      if (origin === allowedOrigin) return callback(null, true);
      const corsError = new Error(`Origin ${origin} is not allowed by CORS`);
      corsError.statusCode = 403;
      corsError.code = 'FORBIDDEN';
      return callback(corsError);
    },
    credentials: true,
  })
);

testApp.use(express.json({ limit: '10mb' }));
testApp.use(requestLogger);

// Test Endpoints
testApp.get('/test-api', apiLimiter, (req, res) => {
  res.json({ message: 'api success' });
});

testApp.get('/test-auth-limiter', authLimiter, (req, res) => {
  res.json({ message: 'auth success' });
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

testApp.post('/test-validate', validateRequest(loginSchema), (req, res) => {
  res.json({ success: true, data: req.body });
});

testApp.get('/test-protected', protect, (req, res) => {
  res.json({ success: true, user: req.user });
});

testApp.get('/test-admin', protect, authorize('admin'), (req, res) => {
  res.json({ success: true });
});

// Centralized error handler
testApp.use(errorHandler);

let server;
let baseUrl;

const startServer = () => {
  return new Promise((resolve) => {
    server = testApp.listen(0, () => {
      const port = server.address().port;
      baseUrl = `http://localhost:${port}`;
      resolve();
    });
  });
};

const stopServer = () => {
  return new Promise((resolve) => {
    server.close(resolve);
  });
};

test('GodSign Security Layer Verification', async (t) => {
  await startServer();

  await t.test('Security Headers (Helmet) & Request IDs', async () => {
    const res = await fetch(`${baseUrl}/test-api`);
    assert.strictEqual(res.status, 200);
    assert.ok(res.headers.get('x-content-type-options'), 'Missing Content-Type-Options');
    assert.ok(res.headers.get('x-frame-options'), 'Missing Frame Protection');
    assert.ok(res.headers.get('x-request-id'), 'Missing Request Correlation ID');
  });

  await t.test('CORS Policy Access Restrictions', async () => {
    // 1. Authorized origin passes
    const resAllowed = await fetch(`${baseUrl}/test-api`, {
      headers: { Origin: allowedOrigin }
    });
    assert.strictEqual(resAllowed.status, 200);
    assert.strictEqual(resAllowed.headers.get('access-control-allow-origin'), allowedOrigin);

    // 2. Unauthorized origin blocked with 403
    const resBlocked = await fetch(`${baseUrl}/test-api`, {
      headers: { Origin: 'http://unauthorizedsite.com' }
    });
    assert.strictEqual(resBlocked.status, 403);
    const body = await resBlocked.json();
    assert.strictEqual(body.success, false);
    assert.strictEqual(body.error.code, 'FORBIDDEN');
  });

  await t.test('Input Validation & Safe Error Formatting (Zod)', async () => {
    // 1. Invalid payload rejected with 400 Bad Request
    const resInvalid = await fetch(`${baseUrl}/test-validate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'bad-email', password: '123' })
    });
    assert.strictEqual(resInvalid.status, 400);
    const bodyInvalid = await resInvalid.json();
    assert.strictEqual(bodyInvalid.success, false);
    assert.strictEqual(bodyInvalid.error.code, 'VALIDATION_ERROR');
    assert.ok(Array.isArray(bodyInvalid.error.details), 'Details should be array');

    // Check validation issues specifically
    const emailIssue = bodyInvalid.error.details.find(d => d.field === 'email');
    const pwdIssue = bodyInvalid.error.details.find(d => d.field === 'password');
    assert.ok(emailIssue, 'Missing email field error');
    assert.ok(pwdIssue, 'Missing password field error');

    // 2. Valid payload succeeds
    const resValid = await fetch(`${baseUrl}/test-validate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'user@domain.com', password: 'securepassword123' })
    });
    assert.strictEqual(resValid.status, 200);
    const bodyValid = await resValid.json();
    assert.strictEqual(bodyValid.success, true);
  });

  await t.test('Auth Middleware Protection (Missing Token)', async () => {
    const res = await fetch(`${baseUrl}/test-protected`);
    assert.strictEqual(res.status, 401);
    const body = await res.json();
    assert.strictEqual(body.success, false);
    assert.strictEqual(body.error.code, 'UNAUTHORIZED');
  });

  await t.test('Auth Middleware Protection (Invalid Token)', async () => {
    const res = await fetch(`${baseUrl}/test-protected`, {
      headers: { Authorization: 'Bearer invalidtokenformat' }
    });
    assert.strictEqual(res.status, 401);
    const body = await res.json();
    assert.strictEqual(body.success, false);
    assert.strictEqual(body.error.code, 'UNAUTHORIZED');
  });

  await stopServer();
});
