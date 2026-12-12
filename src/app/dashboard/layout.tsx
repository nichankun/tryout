import type { CSSProperties } from "react";
import type { Metadata } from "next";
import { auth } from "@/auth";
import {
  DashboardMobileNav,
  DashboardSidebar,
} from "@/components/dashboard/dashboard-sidebar";
import { DashboardHeader } from "@/components/dashboard/header";
import { DashboardFooter } from "@/components/dashboard/footer";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { TooltipProvider } from "@/components/ui/tooltip";
import { isAdminUser } from "@/lib/authz";

export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

interface DashboardLayoutProps {
  children: React.ReactNode;
}

export default async function DashboardLayout({ children }: DashboardLayoutProps) {
  const session = await auth();
  const user = session?.user;
  const isAdmin = user?.id ? await isAdminUser(user.id) : false;

  return (
    <TooltipProvider delayDuration={0}>
      <SidebarProvider
        style={{ "--sidebar-width": "17.6rem" } as CSSProperties}
        className="bg-background"
      >
        <DashboardSidebar
          userName={user?.name ?? "Pengguna"}
          userEmail={user?.email ?? ""}
          userImage={user?.image}
          isAdmin={isAdmin}
        />
        <SidebarInset className="flex min-h-svh min-w-0 flex-col bg-background pb-[calc(4.5rem+env(safe-area-inset-bottom))] text-foreground antialiased md:pb-0">
          <DashboardHeader isAdmin={isAdmin} />
          <main className="flex min-w-0 flex-1 flex-col">{children}</main>
          <DashboardFooter />
        </SidebarInset>
        <DashboardMobileNav />
      </SidebarProvider>
    </TooltipProvider>
  );
}
