import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { toNumber } from "@/lib/utils";

export async function getSession() {
  try {
    return await auth.api.getSession({ headers: await headers() });
  } catch (err) {
    // A DB/session failure must not crash Server Component render
    // (production surfaces it only as React error #441). Treat as signed-out.
    console.error("[session] getSession failed, treating as signed out:", err);
    return null;
  }
}

export async function getCurrentUser() {
  try {
    const session = await getSession();
    if (!session?.user) return null;
    const user = await prisma.user.findUnique({ where: { id: session.user.id } });
    return user;
  } catch (err) {
    console.error("[session] getCurrentUser failed:", err);
    return null;
  }
}

/** For server actions: throws a friendly error when signed out. */
export async function requireUser() {
  const user = await getCurrentUser();
  if (!user) throw new Error("Please sign in with Telegram to continue.");
  if (user.banned) throw new Error(user.banReason ? `This account is suspended: ${user.banReason}` : "This account is suspended.");
  return user;
}

export async function requireAdmin() {
  const user = await requireUser();
  const role = (user.role ?? "USER").toUpperCase();
  if (role !== "ADMIN") throw new Error("Admin access only.");
  return user;
}

export function serializeUser(user: {
  id: string; name: string; email: string; emailVerified: boolean; image: string | null;
  telegramId: string | null; telegramUsername: string | null; telegramPhoneNumber: string | null;
  balance: { toNumber(): number }; role: string | null;
  banned: boolean | null; banReason: string | null; banExpires: Date | null;
  createdAt: Date; updatedAt: Date;
}) {
  return {
    id: user.id, name: user.name, email: user.email, emailVerified: user.emailVerified, image: user.image,
    telegramId: user.telegramId, telegramUsername: user.telegramUsername, telegramPhoneNumber: user.telegramPhoneNumber,
    balance: toNumber(user.balance), role: user.role, banned: !!user.banned,
    banReason: user.banReason, banExpires: user.banExpires?.toISOString() ?? null,
    createdAt: user.createdAt.toISOString(), updatedAt: user.updatedAt.toISOString(),
  };
}
export type SerializedUser = ReturnType<typeof serializeUser>;
