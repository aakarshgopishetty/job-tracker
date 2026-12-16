import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { User } from './models.js';
import { credentialsError } from './validate.js';

export const authRouter = Router();
const sign = user => ({ token: jwt.sign({ id: user.id }, process.env.JWT_SECRET, { expiresIn: '1d' }) });

authRouter.post('/register', async (req, res) => {
  const error = credentialsError(req.body);
  if (error) return res.status(400).json({ error });
  const email = req.body.email.toLowerCase();
  if (await User.findOne({ email })) return res.status(409).json({ error: 'Email already registered' });
  const user = await User.create({ email, password: await bcrypt.hash(req.body.password, 10) });
  res.status(201).json(sign(user));
});

authRouter.post('/login', async (req, res) => {
  const error = credentialsError(req.body);
  if (error) return res.status(400).json({ error });
  const user = await User.findOne({ email: req.body.email.toLowerCase() });
  if (!user || !(await bcrypt.compare(req.body.password, user.password)))
    return res.status(401).json({ error: 'Wrong email or password' });
  res.json(sign(user));
});

export function requireAuth(req, res, next) {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    req.userId = jwt.verify(token, process.env.JWT_SECRET).id;
    next();
  } catch {
    res.status(401).json({ error: 'Please log in again' });
  }
}
