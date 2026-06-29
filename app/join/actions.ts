"use server";

import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { users } from "@/lib/db/schema";
import { setSessionCookie } from "@/lib/session";

export type JoinState = { error?: string } | undefined;

function isAdminName(name: string): boolean {
  const adminNames = (process.env.ADMIN_NAMES ?? "")
    .split(",")
    .map((n) => n.trim().toLowerCase())
    .filter(Boolean);
  return adminNames.includes(name.toLowerCase());
}

export async function joinAction(
  _prevState: JoinState,
  formData: FormData
): Promise<JoinState> {
  const passcode = String(formData.get("passcode") ?? "");
  const name = String(formData.get("name") ?? "").trim();
  const pin = String(formData.get("pin") ?? "").trim();

  if (passcode !== process.env.GROUP_PASSCODE) {
    return { error: "Wrong group passcode." };
  }
  if (name.length < 1 || name.length > 40) {
    return { error: "Name must be between 1 and 40 characters." };
  }
  if (!/^\d{4}$/.test(pin)) {
    return { error: "PIN must be exactly 4 digits." };
  }

  const nameLower = name.toLowerCase();
  const [existing] = await db
    .select()
    .from(users)
    .where(eq(users.nameLower, nameLower))
    .limit(1);

  let userId: number;
  let isAdmin: boolean;

  if (existing) {
    const valid = await bcrypt.compare(pin, existing.pinHash);
    if (!valid) {
      return { error: "That name is already taken and the PIN doesn't match." };
    }
    isAdmin = existing.isAdmin || isAdminName(existing.name);
    if (isAdmin !== existing.isAdmin) {
      await db.update(users).set({ isAdmin }).where(eq(users.id, existing.id));
    }
    userId = existing.id;
  } else {
    const pinHash = await bcrypt.hash(pin, 10);
    isAdmin = isAdminName(name);
    const [created] = await db
      .insert(users)
      .values({ name, nameLower, pinHash, isAdmin })
      .returning();
    userId = created.id;
  }

  await setSessionCookie({ sub: String(userId), name, isAdmin });
  redirect("/bracket");
}
