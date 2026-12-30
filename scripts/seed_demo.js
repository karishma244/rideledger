import { db } from "../server/database.js";
import { hashPassword } from "../server/auth.js";
import { randomUUID, randomBytes } from "node:crypto";
const email = process.env.DEMO_EMAIL || "reviewer@rideledger.local";
const password =
  process.env.DEMO_PASSWORD || randomBytes(15).toString("base64url");
if (await db.prepare("SELECT id FROM users WHERE email = ?").get(email)) {
  console.log(
    "Demo account already exists. Existing credentials were not changed.",
  );
} else {
  await db
    .prepare("INSERT INTO users VALUES (?, ?, ?, ?, ?)")
    .run(
      randomUUID(),
      "RideLedger Reviewer",
      email,
      await hashPassword(password),
      Date.now(),
    );
  console.log(
    `Demo account created.\nEmail: ${email}\nPassword: ${password}\nStore these credentials privately. Do not commit them.`,
  );
}

await db.close();
