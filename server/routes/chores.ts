import { Router } from 'express';
import db from '../db.js';
import type { Chore } from '../types.js';

const router = Router();

router.get('/', (_req, res) => {
  const rows = db.prepare('SELECT * FROM chores ORDER BY start_date').all() as unknown as Chore[];
  res.json({ data: rows });
});

router.post('/', (req, res) => {
  const body = req.body as Partial<Chore> & { rotation_members?: number[] | string };
  if (!body.title?.trim()) return res.status(400).json({ error: 'title is required' });
  if (!body.start_date) return res.status(400).json({ error: 'start_date is required' });

  const rotationMembers =
    body.rotation_members
      ? (Array.isArray(body.rotation_members) ? JSON.stringify(body.rotation_members) : body.rotation_members)
      : null;

  const result = db.prepare(`
    INSERT INTO chores (title, description, rrule, start_date, end_date, rotation_mode, rotation_members, rotation_index)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    body.title.trim(),
    body.description ?? null,
    body.rrule ?? null,
    body.start_date,
    body.end_date ?? null,
    body.rotation_mode ?? null,
    rotationMembers,
    body.rotation_index ?? 0,
  );

  const chore = db.prepare('SELECT * FROM chores WHERE id = ?').get(Number(result.lastInsertRowid)) as unknown as Chore;
  req.app.get('io').emit('chore:created', chore);
  res.status(201).json({ data: chore });
});

router.patch('/:id', (req, res) => {
  const id = Number(req.params.id);
  const existing = db.prepare('SELECT * FROM chores WHERE id = ?').get(id) as unknown as Chore | undefined;
  if (!existing) return res.status(404).json({ error: 'not found' });

  const body = req.body as Partial<Chore> & { rotation_members?: number[] | string };
  const rotationMembers =
    body.rotation_members !== undefined
      ? (Array.isArray(body.rotation_members) ? JSON.stringify(body.rotation_members) : body.rotation_members)
      : existing.rotation_members;

  db.prepare(`
    UPDATE chores SET
      title = ?, description = ?, rrule = ?, start_date = ?, end_date = ?,
      rotation_mode = ?, rotation_members = ?, rotation_index = ?,
      updated_at = unixepoch()
    WHERE id = ?
  `).run(
    body.title ?? existing.title,
    body.description !== undefined ? body.description : existing.description,
    body.rrule !== undefined ? body.rrule : existing.rrule,
    body.start_date ?? existing.start_date,
    body.end_date !== undefined ? body.end_date : existing.end_date,
    body.rotation_mode !== undefined ? body.rotation_mode : existing.rotation_mode,
    rotationMembers,
    body.rotation_index !== undefined ? body.rotation_index : existing.rotation_index,
    id,
  );

  const chore = db.prepare('SELECT * FROM chores WHERE id = ?').get(id) as unknown as Chore;
  req.app.get('io').emit('chore:updated', chore);
  res.json({ data: chore });
});

router.delete('/:id', (req, res) => {
  const id = Number(req.params.id);
  db.prepare('DELETE FROM chores WHERE id = ?').run(id);
  req.app.get('io').emit('chore:deleted', { id });
  res.json({ data: { id } });
});

export default router;
