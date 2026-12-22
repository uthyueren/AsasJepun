// Saves the end-of-course form (/feedback). Admins read it through /api/admin.
import { FEEDBACK_TABLE, readFeedback } from '../../server/feedback.mjs';

const json = (data, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json' } });

export async function onRequestPost({ request, env }) {
  const feedback = readFeedback(await request.json().catch(() => null));
  if (!feedback) return json({ error: 'Incomplete form' }, 400);
  // Bots fill in the hidden field. They get the same answer, but nothing is saved.
  if (feedback.isBot) return json({ success: true });
  const { isBot, ...row } = feedback;
  try {
    await env.DB.prepare(FEEDBACK_TABLE).run();
    const columns = Object.keys(row);
    await env.DB.prepare(`INSERT INTO class_feedback (id, ${columns.join(', ')}) VALUES (?${', ?'.repeat(columns.length)})`)
      .bind(crypto.randomUUID(), ...Object.values(row)).run();
    return json({ success: true });
  } catch (err) {
    console.error(err);
    return json({ error: 'Could not save' }, 500);
  }
}
