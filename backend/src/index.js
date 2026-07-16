import express from "express";
import cors from "cors";
import Database from "better-sqlite3";

const app = express();
app.use(cors());
app.use(express.json());

const db = new Database("cfp.db");
db.exec(`
  CREATE TABLE IF NOT EXISTS jobs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    onchain_job_id INTEGER,
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    client TEXT,
    freelancer TEXT NOT NULL,
    milestones INTEGER NOT NULL DEFAULT 1,
    status TEXT NOT NULL DEFAULT 'Created',
    created_at TEXT DEFAULT CURRENT_TIMESTAMP
  )
`);

app.get("/health", (_req, res) => res.json({ ok: true }));

app.get("/jobs", (_req, res) => {
  const jobs = db.prepare("SELECT * FROM jobs ORDER BY id DESC").all();
  res.json(jobs);
});

app.post("/jobs", (req, res) => {
  const { onchainJobId, title, description, client, freelancer, milestones } = req.body;
  if (!title || !description || !freelancer) {
    return res.status(400).json({ error: "title, description, and freelancer are required" });
  }
  const stmt = db.prepare(
    `INSERT INTO jobs (onchain_job_id, title, description, client, freelancer, milestones)
     VALUES (?, ?, ?, ?, ?, ?)`
  );
  const info = stmt.run(onchainJobId ?? null, title, description, client ?? null, freelancer, milestones ?? 1);
  res.status(201).json({ id: info.lastInsertRowid });
});

// Called by a frontend event listener (or a small indexer script) whenever the
// escrow contract emits a status-changing event, so the DB status stays in sync
// with on-chain truth without the DB ever seeing an amount.
app.patch("/jobs/:onchainJobId/status", (req, res) => {
  const { status } = req.body;
  db.prepare("UPDATE jobs SET status = ? WHERE onchain_job_id = ?").run(status, req.params.onchainJobId);
  res.json({ ok: true });
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log(`CFP backend listening on :${PORT}`));
