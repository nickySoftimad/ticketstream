import bcrypt from "bcryptjs";
import { connectMongo } from "./mongo";
import { AgentAccount } from "./models";

/**
 * Ensures a single admin account exists, created from AGENT_ADMIN_EMAIL /
 * AGENT_ADMIN_PASSWORD env vars. This is the only way to bootstrap the first
 * agent account since agentAuth.register is admin-only.
 */
export async function seedAdminAccount() {
  const email = process.env.AGENT_ADMIN_EMAIL;
  const password = process.env.AGENT_ADMIN_PASSWORD;

  if (!email || !password) {
    console.warn(
      "[seedAdmin] AGENT_ADMIN_EMAIL/AGENT_ADMIN_PASSWORD absents — aucun compte admin créé. " +
        "Aucun agent ne pourra se connecter tant qu'un compte n'existe pas."
    );
    return;
  }

  await connectMongo();

  const existing = await AgentAccount.findOne({ email: email.toLowerCase() });
  if (existing) {
    if (existing.role !== "admin") {
      await AgentAccount.findByIdAndUpdate(existing._id, { role: "admin" });
      console.log(`[seedAdmin] Compte ${email} promu admin.`);
    }
    return;
  }

  const passwordHash = await bcrypt.hash(password, 12);
  await AgentAccount.create({
    email: email.toLowerCase(),
    name: "Admin",
    passwordHash,
    role: "admin",
  });

  console.log(`[seedAdmin] Compte admin créé : ${email}`);
}
