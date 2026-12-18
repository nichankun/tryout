import "server-only";

import { desc, eq } from "drizzle-orm";
import { db } from "@/db";
import {
  authAccounts,
  orders,
  tryoutHistories,
  tryoutPackages,
  users,
} from "@/db/database/schema";
import { getDashboardTryoutData } from "@/lib/dashboard-data";

export interface ProfileOrderItem {
  id: string;
  packageId: number;
  packageTitle: string;
  amount: number;
  status: "pending" | "paid" | "failed" | "partially_refunded" | "refunded" | "disputed";
  paymentMethod: string | null;
  createdAtIso: string;
}

export interface ProfilePageData {
  user: {
    id: string;
    name: string;
    email: string;
    image: string | null;
    role: "ADMIN" | "USER";
    emailVerified: boolean;
    createdAtIso: string;
  };
  authProviders: {
    hasGoogle: boolean;
    hasPassword: boolean;
  };
  stats: {
    unlockedCount: number;
    availableCount: number;
    totalSessions: number;
    passedSessions: number;
    bestScore: number;
    bestPackageTitle: string | null;
  };
  recentOrders: ProfileOrderItem[];
}

/** Loads authoritative profile identity, auth methods, activity metrics, and recent orders. */
export async function getProfilePageData(userId: string): Promise<ProfilePageData | null> {
  const [userRow, accountRows, recentOrderRows, historyRows, dashboardData] =
    await Promise.all([
      db.query.users.findFirst({
        where: eq(users.id, userId),
        columns: {
          id: true,
          name: true,
          email: true,
          image: true,
          role: true,
          emailVerified: true,
          createdAt: true,
        },
      }),
      db.query.authAccounts.findMany({
        where: eq(authAccounts.userId, userId),
        columns: { providerId: true, password: true },
      }),
      db
        .select({
          id: orders.id,
          packageId: orders.packageId,
          packageTitle: tryoutPackages.title,
          amount: orders.amount,
          status: orders.status,
          paymentMethod: orders.paymentMethod,
          createdAt: orders.createdAt,
        })
        .from(orders)
        .innerJoin(tryoutPackages, eq(orders.packageId, tryoutPackages.id))
        .where(eq(orders.userId, userId))
        .orderBy(desc(orders.createdAt))
        .limit(5),
      db
        .select({
          totalSkor: tryoutHistories.totalSkor,
          isLolos: tryoutHistories.isLolos,
          packageTitle: tryoutPackages.title,
        })
        .from(tryoutHistories)
        .innerJoin(tryoutPackages, eq(tryoutHistories.packageId, tryoutPackages.id))
        .where(eq(tryoutHistories.userId, userId))
        .orderBy(desc(tryoutHistories.totalSkor), desc(tryoutHistories.endTime)),
      getDashboardTryoutData(userId),
    ]);

  if (!userRow) return null;

  const hasGoogle = accountRows.some((account) => account.providerId === "google");
  const hasPassword = accountRows.some(
    (account) => account.providerId === "credential" && Boolean(account.password),
  );
  const topHistory = historyRows[0] ?? null;
  const passedSessions = historyRows.reduce((sum, item) => sum + (item.isLolos ? 1 : 0), 0);

  return {
    user: {
      id: userRow.id,
      name: userRow.name,
      email: userRow.email,
      image: userRow.image ?? null,
      role: userRow.role === "ADMIN" ? "ADMIN" : "USER",
      emailVerified: userRow.emailVerified,
      createdAtIso: userRow.createdAt.toISOString(),
    },
    authProviders: {
      hasGoogle,
      hasPassword,
    },
    stats: {
      unlockedCount: dashboardData.unlockedCount,
      availableCount: dashboardData.availableCount,
      totalSessions: historyRows.length,
      passedSessions,
      bestScore: topHistory?.totalSkor ?? 0,
      bestPackageTitle: topHistory?.packageTitle ?? null,
    },
    recentOrders: recentOrderRows.map((order) => ({
      id: order.id,
      packageId: order.packageId,
      packageTitle: order.packageTitle,
      amount: order.amount,
      status: order.status,
      paymentMethod: order.paymentMethod,
      createdAtIso: (order.createdAt ?? userRow.createdAt).toISOString(),
    })),
  };
}
