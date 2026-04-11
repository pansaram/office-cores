/*Changes added by pansa*/
import express from 'express';
import { createServer } from 'http';
import { Server as SocketIOServer } from 'socket.io';
import path from 'path';
import { fileURLToPath } from 'url';

import membersRouter from './routes/members.js';
import choresRouter from './routes/chores.js';
import occurrencesRouter from './routes/occurrences.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const app = express();
const httpServer = createServer(app);

const io = new SocketIOServer(httpServer, {
  cors: { origin: '*' },
});

// Make io accessible in route handlers via app.get('io')
app.set('io', io);

app.use(express.json());

// API routes
app.use('/api/members', membersRouter);
app.use('/api/chores', choresRouter);
app.use('/api/occurrences', occurrencesRouter);

// Serve built React app in production
// In development: no-op (Vite dev server proxies to Express)
// In production: compiled server is at dist/server/index.js; client built to dist/client/
const clientDir = path.join(__dirname, '../client');
app.use(express.static(clientDir));
app.get('*', (_req, res) => {
  const indexPath = path.join(clientDir, 'index.html');
  res.sendFile(indexPath);
});

io.on('connection', (socket) => {
  console.log('Client connected:', socket.id);
  socket.on('disconnect', () => console.log('Client disconnected:', socket.id));
});

const PORT = process.env.PORT ?? 3001;
httpServer.listen(PORT, () => {
  console.log(`Office Chore Manager running at http://localhost:${PORT}`);
});
