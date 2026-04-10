import { Router } from 'express';
import db from '../db.js';
import type { Member } from '../types.js';

const router = Router();

router.get('/', (_req, res) => {
  const rows = db.prepare('SELECT * FROM members WHERE active = 1 ORDER BY name').all() as unknown as Member[];
  res.json({ data: rows });
});

router.post('/', (req, res) => {
  const { name, email, color } = req.body as Partial<Member>;
  if (!name?.trim()) return res.status(400).json({ error: 'name is required' });

  const result = db.prepare(
    'INSERT INTO members (name, email, color) VALUES (?, ?, ?)'
  ).run(name.trim(), email ?? null, color ?? '#0078d4');

  const member = db.prepare('SELECT * FROM members WHERE id = ?').get(Number(result.lastInsertRowid)) as unknown as Member;
  req.app.get('io').emit('member:created', member);
  res.status(201).json({ data: member });
});

router.patch('/:id', (req, res) => {
  const id = Number(req.params.id);
  const existing = db.prepare('SELECT * FROM members WHERE id = ?').get(id) as unknown as Member | undefined;
  if (!existing) return res.status(404).json({ error: 'not found' });

  const { name, email, color } = req.body as Partial<Member>;
  db.prepare('UPDATE members SET name = ?, email = ?, color = ? WHERE id = ?').run(
    name ?? existing.name,
    email !== undefined ? email : existing.email,
    color ?? existing.color,
    id,
  );
  const updated = db.prepare('SELECT * FROM members WHERE id = ?').get(id) as unknown as Member;
  req.app.get('io').emit('member:updated', updated);
  res.json({ data: updated });
});

router.delete('/:id', (req, res) => {
  const id = Number(req.params.id);
  db.prepare('UPDATE members SET active = 0 WHERE id = ?').run(id);
  req.app.get('io').emit('member:deleted', { id });
  res.json({ data: { id } });
});

export default router;
