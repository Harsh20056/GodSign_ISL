// Validate environment variables first before anything else runs
import './config/env.js';

import { createServer } from 'http';
import { Server } from 'socket.io';
import app from './app.js';
import { handleLiveConnections } from './liveConnections.js';

const PORT = process.env.PORT || 5000;

// Create HTTP server wrapping the Express app
const httpServer = createServer(app);

// Initialize Socket.IO with CORS
const io = new Server(httpServer, {
  maxHttpBufferSize: 10_000, // our messages are tiny; the default allows 1 MB
  cors: {
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    methods: ['GET', 'POST'],
    credentials: true,
  },
});

handleLiveConnections(io);

httpServer.listen(PORT, () => {
  console.log(`🚀 Server running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
});

// Routes and live messages catch their own errors. If one is ever missed, only that request
// should fail, not the server for everyone.
process.on('unhandledRejection', (error) => {
  console.error('Unhandled rejection:', error);
});
