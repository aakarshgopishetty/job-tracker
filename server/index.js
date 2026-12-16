import express from 'express';
import mongoose from 'mongoose';
import { authRouter, requireAuth } from './auth.js';
import { applicationRouter } from './applications.js';

const { MONGO_URI, JWT_SECRET, PORT = 5000 } = process.env;
if (!MONGO_URI || !JWT_SECRET) throw new Error('Set MONGO_URI and JWT_SECRET in server/.env');

const app = express();
app.use(express.json({ limit: '20kb' }));
app.use('/api/auth', authRouter);
app.use('/api/applications', requireAuth, applicationRouter);

// Express 5 forwards errors from async handlers here.
app.use((err, req, res, next) => {
  if (err.name === 'ValidationError' || err.name === 'CastError') return res.status(400).json({ error: err.message });
  if (err.code === 11000) return res.status(409).json({ error: 'Email already registered' });
  if (err.status < 500) return res.status(err.status).json({ error: 'Invalid request' });
  console.error(err);
  res.status(500).json({ error: 'Something went wrong on the server' });
});

await mongoose.connect(MONGO_URI);
app.listen(PORT, () => console.log(`API running on http://localhost:${PORT}`));
