import { getServerSession } from "next-auth";
import type { SubscriptionTier, UserRole } from "@prisma/client";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export interface AuthenticatedUser {
  id: string;
  role: UserRole;
  tier: SubscriptionTier;
  name: string | null;
  email: string | null;
}

export type ActionResult<T = undefined> =
  | (T extends undefined
      ? { success: true; data?: undefined }
      : { success: true; data: T })
  | { success: false; error: string };

export type GuardResult =
  | { ok: true; user: AuthenticatedUser }
  | { ok: false; error: string; status: 401 | 403 };

/**
 * Resolves the currently authenticated user from NextAuth session and verifies
 * their live role/tier from PostgreSQL using a strict minimal projection.
 */
export async function getAuthenticatedUser(): Promise<AuthenticatedUser | null> {
  const session = await getServerSession(authOptions);
  const userId = session?.user?.id;
  if (!userId) return null;

  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      role: true,
      tier: true,
      name: true,
      email: true,
    },
  });

  return user;
}

export async function requireAuth(): Promise<GuardResult> {
  const user = await getAuthenticatedUser();
  if (!user) {
    return { ok: false, error: "Unauthorized", status: 401 };
  }
  return { ok: true, user };
}

export async function requireRole(allowedRoles: readonly UserRole[]): Promise<GuardResult> {
  const auth = await requireAuth();
  if (!auth.ok) return auth;

  if (!allowedRoles.includes(auth.user.role)) {
    return { ok: false, error: "Forbidden", status: 403 };
  }
  return auth;
}

export async function requireAdmin(): Promise<GuardResult> {
  return requireRole(["ADMIN"]);
}

export async function requireOwnerOrAdmin(ownerId: string): Promise<GuardResult> {
  const auth = await requireAuth();
  if (!auth.ok) return auth;

  if (auth.user.role !== "ADMIN" && auth.user.id !== ownerId) {
    return { ok: false, error: "Forbidden", status: 403 };
  }
  return auth;
}
