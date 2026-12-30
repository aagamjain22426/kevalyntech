import { notify, type MailConfig } from '../server/notify.ts'
import type { Fields } from '../src/enquiry.ts'

type MailEnvironment = MailConfig & { ENQUIRIES: D1Database }

// Only new enquiries create a notification. The trigger makes both inserts atomic
// and keeps existing enquiries and duplicate submissions out of the queue.
export async function prepareDatabase(db: D1Database) {
  await db.batch([
    db.prepare(`CREATE TABLE IF NOT EXISTS enquiries (
      id TEXT PRIMARY KEY NOT NULL,
      name TEXT NOT NULL, email TEXT NOT NULL, phone TEXT NOT NULL,
      service TEXT NOT NULL, message TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    )`),
    db.prepare(`CREATE TABLE IF NOT EXISTS enquiry_mail (
      id TEXT PRIMARY KEY NOT NULL REFERENCES enquiries(id) ON DELETE CASCADE,
      status TEXT NOT NULL DEFAULT 'pending',
      attempts INTEGER NOT NULL DEFAULT 0,
      first_attempt INTEGER,
      next_attempt INTEGER NOT NULL DEFAULT 0
    )`),
    db.prepare('CREATE INDEX IF NOT EXISTS mail_due ON enquiry_mail(status, next_attempt)'),
    db.prepare(`CREATE TRIGGER IF NOT EXISTS enqueue_mail AFTER INSERT ON enquiries
      BEGIN INSERT INTO enquiry_mail(id) VALUES (NEW.id); END`),
  ])
}

export async function deliver(env: MailEnvironment, id: string) {
  if (!env.RESEND_API_KEY) return
  const db = env.ENQUIRIES
  // Claim before fetching, including when a cron run races the HTTP handler.
  // Never retry past the provider's 24 hour idempotency window.
  const job = await db
    .prepare(
      `UPDATE enquiry_mail SET attempts=attempts+1,
    first_attempt=coalesce(first_attempt,unixepoch()), next_attempt=unixepoch()+300
    WHERE id=? AND status='pending' AND next_attempt<=unixepoch()
    AND (first_attempt IS NULL OR first_attempt>unixepoch()-82800) RETURNING attempts`,
    )
    .bind(id)
    .first<{ attempts: number }>()
  if (!job) return
  const fields = await db
    .prepare('SELECT name, email, phone, service, message FROM enquiries WHERE id=?')
    .bind(id)
    .first<Fields>()
  if (!fields) return
  const sent = await notify(env, id, fields)
  const delay = Math.min(3600, 300 * 2 ** job.attempts)
  await db
    .prepare(
      `UPDATE enquiry_mail SET status=?,next_attempt=unixepoch()+?
    WHERE id=? AND status='pending'`,
    )
    .bind(sent ? 'accepted' : 'pending', delay, id)
    .run()
  if (!sent) console.warn('Enquiry notification pending. Check the mail provider and Worker secrets.')
}

export async function retryMail(env: MailEnvironment) {
  if (!env.RESEND_API_KEY) return
  const db = env.ENQUIRIES
  await db
    .prepare(
      "UPDATE enquiry_mail SET status='failed' WHERE status='pending' AND first_attempt<=unixepoch()-82800",
    )
    .run()
  const due = await db
    .prepare(
      `SELECT id FROM enquiry_mail WHERE status='pending' AND next_attempt<=unixepoch()
    ORDER BY next_attempt LIMIT 8`,
    )
    .all<{ id: string }>()
  for (const row of due.results) await deliver(env, row.id)
}
