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
  cors: {
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    methods: ['GET', 'POST'],
    credentials: true,
  },
});

handleLiveConnections(io);

const server = httpServer.listen(PORT, () => {
  console.log(`🚀 Server running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (err, promise) => {
  console.log(`Unhandled Rejection Error: ${err.message}`);
  // Close server & exit process
  server.close(() => process.exit(1));
});
