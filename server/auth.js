import {
  randomBytes,
  randomUUID,
  scrypt as scryptCallback,
  timingSafeEqual,
  createHash,
} from "node:crypto";
import { promisify } from "node:util";
import { Router } from "express";
import { rateLimit } from "express-rate-limit";
import { z } from "zod";
import { db } from "./database.js";
const scrypt = promisify(scryptCallback);
// OWASP's lower-memory scrypt configuration: N=2^14, r=8, p=5.
const scryptOptions = { N: 16384, r: 8, p: 5, maxmem: 64 * 1024 * 1024 };
const digest = (token) => createHash("sha256").update(token).digest("hex");
const cookieName = "rideledger_session";
const cookieOptions = {
  httpOnly: true,
  sameSite: "strict",
  secure: process.env.NODE_ENV === "production",
  path: "/",
};
const publicUser = (user) => ({
  id: user.id,
  name: user.name,
  email: user.email,
});
export async function hashPassword(password) {
  const salt = randomBytes(16).toString("hex");
  const hash = await scrypt(password, salt, 64, scryptOptions);
  return `${salt}:${hash.toString("hex")}`;
}
async function verifyPassword(password, stored) {
  const [salt, expected] = stored.split(":");
  const actual = await scrypt(password, salt, 64, scryptOptions);
  return timingSafeEqual(actual, Buffer.from(expected, "hex"));
}
async function session(res, userId) {
  const token = randomBytes(32).toString("hex");
  const expiresAt = Date.now() + 7 * 86400000;
  await db.prepare("DELETE FROM sessions WHERE expires_at < ?").run(Date.now());
  await db
    .prepare("INSERT INTO sessions VALUES (?, ?, ?)")
    .run(digest(token), userId, expiresAt);
  res.cookie(cookieName, token, { ...cookieOptions, maxAge: 7 * 86400000 });
}
export async function authenticate(req, _res, next) {
  try {
    const token = req.headers.cookie
      ?.split(";")
      .map((s) => s.trim())
      .find((s) => s.startsWith(`${cookieName}=`))
      ?.slice(cookieName.length + 1);
    if (token && /^[a-f0-9]{64}$/.test(token)) {
      req.sessionHash = digest(token);
      req.user = await db
        .prepare(
          "SELECT users.id, name, email FROM sessions JOIN users ON users.id = sessions.user_id WHERE token_hash = ? AND expires_at > ?",
        )
        .get(req.sessionHash, Date.now());
    }
    next();
  } catch (error) {
    next(error);
  }
}
export function requireUser(req, res, next) {
  if (!req.user)
    return res
      .status(401)
      .json({ error: "Please sign in to use account features." });
  next();
}
export const authRouter = Router();
const limiter = rateLimit({
  windowMs: 15 * 60000,
  limit: process.env.NODE_ENV === "test" ? 100 : 20,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: { error: "Too many sign-in attempts. Please retry in 15 minutes." },
});
const credentials = z.object({
  email: z
    .string()
    .email()
    .max(254)
    .transform((s) => s.trim().toLowerCase()),
  password: z.string().min(8).max(128),
});
authRouter.get("/me", (req, res) =>
  res.json({ user: req.user ? publicUser(req.user) : null }),
);
authRouter.post("/register", limiter, async (req, res, next) => {
  try {
    const data = credentials
      .extend({ name: z.string().trim().min(2).max(60) })
      .strict()
      .safeParse(req.body);
    if (!data.success)
      return res
        .status(422)
        .json({ error: data.error.issues.map((i) => i.message).join(" ") });
    const { name, email, password } = data.data;
    const id = randomUUID();
    const hash = await hashPassword(password);
    try {
      await db
        .prepare("INSERT INTO users VALUES (?, ?, ?, ?, ?)")
        .run(id, name, email, hash, Date.now());
    } catch (error) {
      if (["SQLITE_CONSTRAINT_UNIQUE", "23505"].includes(error.code))
        return res.status(409).json({
          error: "An account with that email already exists. Try signing in.",
        });
      throw error;
    }
    await session(res, id);
    res.status(201).json({ user: { id, name, email } });
  } catch (error) {
    next(error);
  }
});
authRouter.post("/login", limiter, async (req, res, next) => {
  try {
    const data = credentials.strict().safeParse(req.body);
    if (!data.success)
      return res.status(401).json({ error: "Email or password is incorrect." });
    const user = await db
      .prepare("SELECT * FROM users WHERE email = ?")
      .get(data.data.email);
    // Perform the same expensive operation for missing users to reduce timing differences.
    const fallback = `${"0".repeat(32)}:${"0".repeat(128)}`;
    const valid = await verifyPassword(
      data.data.password,
      user?.password_hash || fallback,
    );
    if (!user || !valid)
      return res.status(401).json({ error: "Email or password is incorrect." });
    if (req.sessionHash)
      await db
        .prepare("DELETE FROM sessions WHERE token_hash = ?")
        .run(req.sessionHash);
    await session(res, user.id);
    res.json({ user: publicUser(user) });
  } catch (error) {
    next(error);
  }
});
authRouter.post("/logout", async (req, res, next) => {
  try {
    if (req.sessionHash)
      await db
        .prepare("DELETE FROM sessions WHERE token_hash = ?")
        .run(req.sessionHash);
    res.clearCookie(cookieName, cookieOptions);
    res.json({ ok: true });
  } catch (error) {
    next(error);
  }
});
