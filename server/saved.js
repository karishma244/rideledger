import { Router } from "express";
import { randomUUID, randomBytes } from "node:crypto";
import { requireUser } from "./auth.js";
import { db } from "./database.js";
import { estimate } from "./pricing.js";
export const savedRouter = Router();
savedRouter.use(requireUser);
const unpack = (row) => ({
  ...JSON.parse(row.payload),
  id: row.id,
  savedAt: new Date(row.created_at).toISOString(),
  shareToken: row.share_token,
});
savedRouter.get("/", (req, res) =>
  res.json({
    estimates: db
      .prepare(
        "SELECT * FROM estimates WHERE user_id = ? ORDER BY created_at DESC LIMIT 100",
      )
      .all(req.user.id)
      .map(unpack),
  }),
);
savedRouter.post("/", (req, res) => {
  if (
    db
      .prepare("SELECT COUNT(*) AS n FROM estimates WHERE user_id = ?")
      .get(req.user.id).n >= 100
  )
    return res
      .status(409)
      .json({
        error:
          "Your account holds 100 estimates. Delete one before saving another.",
      });
  try {
    const result = estimate(req.body);
    const id = randomUUID(),
      now = Date.now();
    db.prepare(
      "INSERT INTO estimates (id, user_id, payload, created_at) VALUES (?, ?, ?, ?)",
    ).run(id, req.user.id, JSON.stringify(result), now);
    res
      .status(201)
      .json({
        estimate: {
          ...result,
          id,
          savedAt: new Date(now).toISOString(),
          shareToken: null,
        },
      });
  } catch (error) {
    if (error.issues)
      return res.status(422).json({ error: "Invalid bike details." });
    throw error;
  }
});
savedRouter.delete("/:id", (req, res) => {
  const deleted = db
    .prepare("DELETE FROM estimates WHERE id = ? AND user_id = ?")
    .run(req.params.id, req.user.id);
  if (!deleted.changes)
    return res.status(404).json({ error: "Saved estimate not found." });
  res.json({ ok: true });
});
savedRouter.post("/:id/share", (req, res) => {
  const row = db
    .prepare("SELECT * FROM estimates WHERE id = ? AND user_id = ?")
    .get(req.params.id, req.user.id);
  if (!row) return res.status(404).json({ error: "Saved estimate not found." });
  const token = row.share_token || randomBytes(24).toString("hex");
  db.prepare("UPDATE estimates SET share_token = ? WHERE id = ?").run(
    token,
    row.id,
  );
  res.json({ token, path: `/?share=${token}` });
});
savedRouter.delete("/:id/share", (req, res) => {
  const updated = db
    .prepare(
      "UPDATE estimates SET share_token = NULL WHERE id = ? AND user_id = ?",
    )
    .run(req.params.id, req.user.id);
  if (!updated.changes)
    return res.status(404).json({ error: "Saved estimate not found." });
  res.json({ ok: true });
});
export function sharedEstimate(req, res) {
  if (!/^[a-f0-9]{48}$/.test(req.params.token))
    return res
      .status(404)
      .json({ error: "Shared estimate not found or link revoked." });
  const row = db
    .prepare("SELECT payload, created_at FROM estimates WHERE share_token = ?")
    .get(req.params.token);
  if (!row)
    return res
      .status(404)
      .json({ error: "Shared estimate not found or link revoked." });
  // No account identifiers, email, or session data are exposed through shared reports.
  res.json({
    estimate: {
      ...JSON.parse(row.payload),
      savedAt: new Date(row.created_at).toISOString(),
    },
  });
}
