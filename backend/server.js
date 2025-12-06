require('dotenv').config();
const express = require('express');
const http = require('http');
const cors = require('cors');
const connectDB = require('./config/db');
const apiLimiter = require('./middleware/rateLimiter');
const authRoutes = require('./routes/auth');
const taskRoutes = require('./routes/tasks');
const userRoutes = require('./routes/users');
const attachIO = require('./utils/sockets').attachIO;

const app = express();
const server = http.createServer(app);
const { Server } = require('socket.io');
const io = new Server(server, {
  cors: { origin: process.env.CLIENT_URL || 'http://localhost:3000', credentials: true }
});

io.on('connection', (socket) => {
  console.log('socket connected', socket.id);
  socket.on('join', (userId) => {
    if (userId) socket.join(userId);
  });
  socket.on('disconnect', ()=> {
    console.log('socket disconnected', socket.id);
  });
});

const PORT = process.env.PORT || 4000;
connectDB(process.env.MONGO_URI || 'mongodb://localhost:27017/collab-task-manager');

app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:3000', credentials: true }));
app.use(express.json());
app.use(apiLimiter);
app.use(attachIO(io));

app.use('/api/auth', authRoutes);
app.use('/api/tasks', taskRoutes);
app.use('/api/users', userRoutes);

server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
