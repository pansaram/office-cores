import { Router } from 'express';
import db from '../db.js';
import { expandChoreInWindow } from '../lib/recurrence.js';
import { resolveAssignee } from '../lib/assignee-rotator.js';
import type { Chore, Member, OccurrenceExpanded, OccurrenceRow } from '../types.js';

const router = Router();

// GET /api/occurrences?start=YYYY-MM-DD&end=YYYY-MM-DD
router.get('/', (req, res) => {
  const { start, end } = req.query as { start?: string; end?: string };
  if (!start || !end) return res.status(400).json({ error: 'start and end query params required' });

  const chores = db.prepare('SELECT * FROM chores ORDER BY start_date').all() as unknown as Chore[];
  const members = db.prepare('SELECT * FROM members').all() as unknown as Member[];

  const overrideRows = db.prepare(
    'SELECT * FROM occurrences WHERE occurrence_date >= ? AND occurrence_date <= ?'
  ).all(start, end) as unknown as OccurrenceRow[];

  const overrideMap = new Map<string, OccurrenceRow>();
  for (const row of overrideRows) {
    overrideMap.set(`${row.chore_id}:${row.occurrence_date}`, row);
  }

  const results: OccurrenceExpanded[] = [];

  for (const chore of chores) {
    const dates = expandChoreInWindow(chore, start, end);

    dates.forEach((date, i) => {
      const key = `${chore.id}:${date}`;
      const override = overrideMap.get(key);

      let assigneeId: number | null = null;
      if (override?.assignee_id != null) {
        assigneeId = override.assignee_id;
      } else if (chore.rotation_mode === 'round-robin') {
        assigneeId = resolveAssignee(chore, start, i);
      } else if (chore.rotation_members) {
        try {
          const ids = JSON.parse(chore.rotation_members) as number[];
          assigneeId = ids[0] ?? null;
        } catch { /* ignore */ }
      }

      const assignee = assigneeId ? members.find(m => m.id === assigneeId) : undefined;

      results.push({
        id: override?.id ?? null,
        chore_id: chore.id,
        chore_title: chore.title,
        chore_description: chore.description,
        occurrence_date: date,
        assignee_id: assigneeId,
        assignee_name: assignee?.name ?? null,
        assignee_color: assignee?.color ?? null,
        status: override?.status ?? 'pending',
        completed_at: override?.completed_at ?? null,
        note: override?.note ?? null,
      });
    });
  }

  results.sort((a, b) => a.occurrence_date.localeCompare(b.occurrence_date));
  res.json({ data: results });
});

// POST /api/occurrences — upsert override row
router.post('/', (req, res) => {
  const { chore_id, occurrence_date, status, assignee_id, note } = req.body as {
    chore_id: number;
    occurrence_date: string;
    status?: 'pending' | 'done' | 'skipped';
    assignee_id?: number | null;
    note?: string | null;
  };

  if (!chore_id || !occurrence_date) return res.status(400).json({ error: 'chore_id and occurrence_date required' });

  const completedAt = status === 'done' ? Math.floor(Date.now() / 1000) : null;

  const result = db.prepare(`
    INSERT INTO occurrences (chore_id, occurrence_date, assignee_id, status, completed_at, note)
    VALUES (?, ?, ?, ?, ?, ?)
    ON CONFLICT(chore_id, occurrence_date) DO UPDATE SET
      assignee_id  = excluded.assignee_id,
      status       = excluded.status,
      completed_at = excluded.completed_at,
      note         = excluded.note
  `).run(chore_id, occurrence_date, assignee_id ?? null, status ?? 'pending', completedAt, note ?? null);

  const row = db.prepare('SELECT * FROM occurrences WHERE id = ?').get(Number(result.lastInsertRowid)) as unknown as OccurrenceRow;
  req.app.get('io').emit('occurrence:upserted', row);
  res.status(201).json({ data: row });
});

// DELETE /api/occurrences/:id
router.delete('/:id', (req, res) => {
  const id = Number(req.params.id);
  db.prepare('DELETE FROM occurrences WHERE id = ?').run(id);
  req.app.get('io').emit('occurrence:deleted', { id });
  res.json({ data: { id } });
});

export default router;
