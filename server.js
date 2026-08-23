import express from 'express';
import cors from 'cors';
import { createServer } from 'http';
import { Server } from 'socket.io';

const app = express();
const httpServer = createServer(app);

// Initialize Socket.IO with CORS enabled
const io = new Server(httpServer, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  }
});

app.use(cors());
app.use(express.json());

// Health Check Root Route
app.get('/', (req, res) => {
  res.json({ 
    message: "GodSign ISL Backend API Server is Active!",
    endpoints: [
      "/api/lessons",
      "/api/services",
      "/api/progress",
      "/api/feedback"
    ]
  });
});

// Data Stores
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

// =========================================
// REST API ROUTES
// =========================================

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

app.post('/api/progress/complete-lesson', (req, res) => {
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

// Feedback APIs
app.post('/api/feedback', (req, res) => {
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
  
  // Real-time broadcast to connected operators
  io.emit('new_feedback_received', newFeedback);

  res.status(201).json({
    message: "Feedback recorded successfully",
    feedback: newFeedback
  });
});

app.get('/api/feedback', (req, res) => {
  res.json(feedbackStore);
});

// =========================================
// WEBSOCKET (SOCKET.IO) REAL-TIME KIOSK EVENTS
// =========================================

io.on('connection', (socket) => {
  console.log(`⚡ Client connected: ${socket.id}`);

  socket.on('kiosk_session_start', (data) => {
    console.log(`📢 Kiosk Active Event:`, data);
    io.emit('operator_kiosk_alert', {
      event: 'CITIZEN_INTERACTING',
      kioskId: data?.kioskId || 'Kiosk-01',
      department: data?.department || 'Police',
      timestamp: new Date()
    });
  });

  socket.on('disconnect', () => {
    console.log(`🔥 Client disconnected: ${socket.id}`);
  });
});

const PORT = 5000;
httpServer.listen(PORT, () => console.log(`🚀 Backend & Socket.IO server running on http://localhost:${PORT}`));