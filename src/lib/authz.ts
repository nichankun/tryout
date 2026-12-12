import "server-only";

import { and, eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { db } from "@/db";
import { userAccess, users } from "@/db/database/schema";

type QueryableDb = Pick<typeof db, "select">;

export async function getDatabaseRole(userId: string, database: QueryableDb = db) {
  const [user] = await database
    .select({ role: users.role })
    .from(users)
    .where(eq(users.id, userId))
    .limit(1);

  return user?.role ?? null;
}

/** Checks whether the user currently holds the ADMIN role in the database. */
export async function isAdminUser(userId: string, database: QueryableDb = db) {
  return (await getDatabaseRole(userId, database)) === "ADMIN";
}

/**
 * Checks whether a user can access a tryout simulation package via purchase/enrollment
 * or via an ADMIN role (allowing admins to preview paid packages without altering prices).
 */
export async function hasTryoutPackageAccess(
  userId: string,
  packageId: number,
  database: QueryableDb = db,
) {
  const [access] = await database
    .select({ id: userAccess.id })
    .from(userAccess)
    .where(and(eq(userAccess.userId, userId), eq(userAccess.packageId, packageId)))
    .limit(1);

  if (access) return true;
  return isAdminUser(userId, database);
}

export async function hasAdminAccess() {
  const session = await auth();
  if (!session?.user?.id) return false;

  return isAdminUser(session.user.id);
}

export async function requireAdminAccess() {
  const session = await auth();
  if (!session?.user?.id) {
    throw new Error("UNAUTHORIZED");
  }

  const [user] = await db
    .select({ id: users.id, name: users.name, email: users.email, role: users.role })
    .from(users)
    .where(eq(users.id, session.user.id))
    .limit(1);

  if (user?.role !== "ADMIN") {
    throw new Error("FORBIDDEN");
  }

  return { id: user.id, name: user.name, email: user.email };
}

/** Redirects page requests before protected admin data is fetched. */
export async function requireAdminPageAccess(): Promise<void> {
  try {
    await requireAdminAccess();
  } catch (error) {
    const reason = error instanceof Error ? error.message : "";
    if (reason === "UNAUTHORIZED") redirect("/login");
    if (reason === "FORBIDDEN") redirect("/dashboard");
    throw error;
  }
}
