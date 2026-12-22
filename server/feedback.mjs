// The end-of-course feedback table and the check on what students send
export const FEEDBACK_TABLE = `CREATE TABLE IF NOT EXISTS class_feedback (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  class_type TEXT NOT NULL,
  rating INTEGER NOT NULL,
  pace TEXT NOT NULL,
  progress TEXT NOT NULL,
  liked TEXT,
  improve TEXT,
  recommend TEXT NOT NULL,
  share TEXT NOT NULL,
  created_at TEXT DEFAULT (datetime('now'))
)`;

const CHOICES = {
  class_type: ['1on1', 'group'],
  pace: ['slow', 'right', 'fast'],
  recommend: ['yes', 'maybe', 'no'],
  share: ['name', 'anonymous', 'no'],
};
const text = (value, max) => (typeof value === 'string' ? value.trim().slice(0, max) : '');

export function readFeedback(body) {
  if (!body || typeof body !== 'object') return null;
  const row = {
    name: text(body.name, 80),
    rating: Number(body.rating),
    progress: text(body.progress, 2000),
    liked: text(body.liked, 2000),
    improve: text(body.improve, 2000),
    isBot: Boolean(body.website),
  };
  if (!row.name || !row.progress || ![1, 2, 3, 4, 5].includes(row.rating)) return null;
  for (const [key, allowed] of Object.entries(CHOICES)) {
    if (!allowed.includes(body[key])) return null;
    row[key] = body[key];
  }
  return row;
}
