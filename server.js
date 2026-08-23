import express from 'express';
import cors from 'cors';
import { createServer } from 'http';
import { Server } from 'socket.io';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const httpServer = createServer(app);

// Initialize Socket.IO
const io = new Server(httpServer, {
  cors: { origin: "*", methods: ["GET", "POST"] }
});

app.use(cors());
app.use(express.json());

// Ensure Uploads Directory Exists
const uploadDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// Serve Uploaded Media Files Statically
app.use('/uploads', express.static(uploadDir));

// Multer Storage Setup for Media Uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, `${uniqueSuffix}${path.extname(file.originalname)}`);
  }
});

const upload = multer({ storage });

// Health Check Root Route
app.get('/', (req, res) => {
  res.json({ 
    message: "GodSign ISL Backend API & WebSocket Server Active!",
    endpoints: [
      "/api/lessons",
      "/api/services",
      "/api/progress",
      "/api/feedback",
      "/api/users",
      "/api/upload"
    ]
  });
});

// =========================================
// IN-MEMORY STORES
// =========================================

let usersStore = [
  { id: "usr_1", name: "Rahul Sharma", email: "rahul@godsign.gov.in", role: "Operator", status: "Active" },
  { id: "usr_2", name: "Priya Patel", email: "priya@godsign.gov.in", role: "Admin", status: "Active" }
];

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
        media_url: "/uploads/police.mp4",
        instruction_text: "Extend index finger at chin and sweep downward twice."
      }
    ]
  }
];

const LESSONS_DATA = [
  { id: 1, name: "Letter A", sign: "👍", instruction: "Make a closed fist with thumb pointing upwards." },
  { id: 2, name: "Letter B", sign: "✋", instruction: "Open palm with fingers held tightly together." }
];

let userProgressStore = { xp: 120, streakCount: 3, completedLessons: [1] };
let feedbackStore = [];

// =========================================
// 1. ADMIN / USER MANAGEMENT ENDPOINTS
// =========================================

// GET /api/users - List all users
app.get('/api/users', (req, res) => {
  res.json(usersStore);
});

// POST /api/users - Create new user
app.post('/api/users', (req, res) => {
  const { name, email, role = "Operator" } = req.body;
  const newUser = {
    id: `usr_${Date.now()}`,
    name: name || "New User",
    email: email || "user@godsign.gov.in",
    role,
    status: "Active"
  };
  usersStore.push(newUser);
  res.status(201).json({ message: "User created successfully", user: newUser });
});

// PATCH /api/users/:id - Update user status/role
app.patch('/api/users/:id', (req, res) => {
  const { id } = req.params;
  const { role, status } = req.body;
  
  const user = usersStore.find(u => u.id === id);
  if (!user) return res.status(404).json({ error: "User not found" });

  if (role) user.role = role;
  if (status) user.status = status;

  res.json({ message: "User updated successfully", user });
});

// =========================================
// 2. FILE / MEDIA MANAGEMENT ENDPOINTS
// =========================================

// POST /api/upload - Single File Upload for ISL Videos / Images
app.post('/api/upload', upload.single('media'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: "No file uploaded" });
  }

  const fileUrl = `${req.protocol}://${req.get('host')}/uploads/${req.file.filename}`;
  res.status(201).json({
    message: "File uploaded successfully",
    fileName: req.file.filename,
    mediaUrl: fileUrl,
    mimeType: req.file.mimetype
  });
});

// =========================================
// EXISTING REST & SOCKET ENDPOINTS
// =========================================

app.get('/api/services', (req, res) => res.json(SERVICES_DATA));
app.get('/api/lessons', (req, res) => res.json(LESSONS_DATA));
app.get('/api/progress', (req, res) => res.json(userProgressStore));

app.post('/api/progress/complete-lesson', (req, res) => {
  const { lessonId, xpGained = 10 } = req.body;
  if (lessonId && !userProgressStore.completedLessons.includes(lessonId)) {
    userProgressStore.completedLessons.push(lessonId);
    userProgressStore.xp += xpGained;
  }
  res.json({ message: "Progress updated", progress: userProgressStore });
});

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
  io.emit('new_feedback_received', newFeedback);
  res.status(201).json({ message: "Feedback recorded", feedback: newFeedback });
});

app.get('/api/feedback', (req, res) => res.json(feedbackStore));

io.on('connection', (socket) => {
  console.log(`⚡ Client connected: ${socket.id}`);
  socket.on('kiosk_session_start', (data) => {
    io.emit('operator_kiosk_alert', {
      event: 'CITIZEN_INTERACTING',
      kioskId: data?.kioskId || 'Kiosk-01',
      department: data?.department || 'Police',
      timestamp: new Date()
    });
  });
  socket.on('disconnect', () => console.log(`🔥 Disconnected: ${socket.id}`));
});

const PORT = 5000;
httpServer.listen(PORT, () => console.log(`🚀 GodSign Server running on http://localhost:${PORT}`));