import { Router } from 'express';
import { Application, STATUSES } from './models.js';
import { pickFields } from './validate.js';

export const applicationRouter = Router();
const escape = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const notFound = res => res.status(404).json({ error: 'Application not found' });

applicationRouter.get('/', async (req, res) => {
  const filter = { user: req.userId };
  if (STATUSES.includes(req.query.status)) filter.status = req.query.status;
  if (typeof req.query.q === 'string' && req.query.q) {
    const re = new RegExp(escape(req.query.q), 'i');
    filter.$or = [{ company: re }, { role: re }];
  }

  const hasPage = req.query.page !== undefined;
  const hasLimit = req.query.limit !== undefined;
  const page = hasPage && typeof req.query.page === 'string' ? Number(req.query.page) : 1;
  const limit = hasLimit && typeof req.query.limit === 'string' ? Number(req.query.limit) : null;
  if ((hasPage && !hasLimit)
    || (hasPage && (!/^\d+$/.test(req.query.page) || !Number.isSafeInteger(page) || page < 1))
    || (hasLimit && (!/^\d+$/.test(req.query.limit) || !Number.isSafeInteger(limit) || limit < 1))
    || (hasLimit && !Number.isSafeInteger((page - 1) * limit))) {
    return res.status(400).json({ error: 'Page and limit must be positive integers' });
  }

  let query = Application.find(filter).sort({ appliedOn: -1 });
  if (hasLimit) query = query.skip((page - 1) * limit).limit(limit);
  res.json(await query);
});

applicationRouter.get('/stats', async (req, res) => {
  const counts = Object.fromEntries(await Promise.all(STATUSES.map(async status =>
    [status, await Application.countDocuments({ user: req.userId, status })])));
  res.json(counts);
});

applicationRouter.post('/', async (req, res) => {
  res.status(201).json(await Application.create({ ...pickFields(req.body), user: req.userId }));
});

applicationRouter.put('/:id', async (req, res) => {
  const item = await Application.findOneAndUpdate(
    { _id: req.params.id, user: req.userId }, pickFields(req.body), { new: true, runValidators: true });
  item ? res.json(item) : notFound(res);
});

applicationRouter.delete('/:id', async (req, res) => {
  const item = await Application.findOneAndDelete({ _id: req.params.id, user: req.userId });
  item ? res.status(204).end() : notFound(res);
});
