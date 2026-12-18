"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ChevronDown,
  History,
  LayoutDashboard,
  LogOut,
  Package,
  ShieldCheck,
  UserRound,
} from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { logoutAction } from "@/lib/actions/auth";
import { BrandLogo } from "@/components/brand/brand-logo";

const NAV_ITEMS = [
  { id: "overview", title: "Ringkasan", href: "/dashboard", icon: LayoutDashboard },
  { id: "packages", title: "Paket Tryout", href: "/dashboard/paket", icon: Package },
  { id: "history", title: "Riwayat", href: "/dashboard/riwayat", icon: History },
  { id: "profile", title: "Profil", href: "/dashboard/profil", icon: UserRound },
] as const;

type NavItemId = (typeof NAV_ITEMS)[number]["id"];

interface DashboardSidebarProps {
  userName: string;
  userEmail: string;
  userImage?: string | null;
  isAdmin?: boolean;
}

function getActiveItem(pathname: string): NavItemId {
  if (pathname.startsWith("/dashboard/paket")) return "packages";
  if (
    pathname.startsWith("/dashboard/riwayat") ||
    /^\/dashboard\/\d+\/(hasil|pembahasan)(?:\/|$)/.test(pathname)
  ) {
    return "history";
  }
  if (pathname.startsWith("/dashboard/profil")) return "profile";
  return "overview";
}

export function DashboardSidebar({
  userName,
  userEmail,
  userImage,
  isAdmin = false,
}: DashboardSidebarProps) {
  const pathname = usePathname();
  const { isMobile, setOpenMobile, state } = useSidebar();
  const activeItem = getActiveItem(pathname);
  const isCollapsed = state === "collapsed" && !isMobile;

  const initials = userName
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();

  return (
    <Sidebar
      collapsible="icon"
      variant="sidebar"
      className="border-sidebar-border [&_[data-sidebar=sidebar]]:bg-[linear-gradient(180deg,#1270A0_0%,#1A8CC8_55%,#1E8EC4_100%)]"
      style={{
        "--sidebar": "#1270A0",
        "--sidebar-foreground": "#FFFFFF",
        "--sidebar-primary": "#269DD8",
        "--sidebar-primary-foreground": "#FFFFFF",
        "--sidebar-accent": "rgba(255, 255, 255, 0.14)",
        "--sidebar-accent-foreground": "#FFFFFF",
        "--sidebar-border": "rgba(255, 255, 255, 0.16)",
        "--sidebar-ring": "#BAE6FD",
      } as React.CSSProperties}
    >
      <SidebarHeader className="px-3 pb-5 pt-5 group-data-[collapsible=icon]:px-2">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              asChild
              size="lg"
              tooltip={{ children: "ASNPedia", sideOffset: 10 }}
              className="h-11 gap-2.5 rounded-xl px-2.5 text-white hover:bg-transparent hover:text-white active:bg-transparent group-data-[collapsible=icon]:size-8! group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:p-0!"
            >
              <Link href="/dashboard" aria-label="ASNPedia, ringkasan dashboard">
                <BrandLogo
                  tone="inverse"
                  className="gap-2.5"
                  markClassName="size-8 rounded-[9px] shadow-xs"
                  textClassName="text-lg tracking-[-0.025em] group-data-[collapsible=icon]:hidden"
                />
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarContent className="px-3 group-data-[collapsible=icon]:px-2">
        <SidebarGroup className="p-0">
          <SidebarGroupLabel className="px-2.5 pb-2 text-[10px] font-bold uppercase tracking-[0.16em] text-white/60 group-data-[collapsible=icon]:hidden">
            Menu Utama
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu className="gap-1">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                return (
                  <SidebarMenuItem key={item.id}>
                    <SidebarMenuButton
                      asChild
                      tooltip={{ children: item.title, sideOffset: 10 }}
                      isActive={activeItem === item.id}
                      className="h-10 gap-3 rounded-xl px-2.5 text-sm font-medium text-white/85 transition-colors hover:bg-white/12 hover:text-white data-[active=true]:bg-white/20 data-[active=true]:font-semibold data-[active=true]:text-white data-[active=true]:shadow-2xs group-data-[collapsible=icon]:size-8! group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:p-0!"
                    >
                      <Link
                        href={item.href}
                        onClick={() => {
                          if (isMobile) setOpenMobile(false);
                        }}
                      >
                        <Icon className="size-[18px] shrink-0 group-data-[collapsible=icon]:size-4" aria-hidden="true" />
                        <span className="group-data-[collapsible=icon]:hidden">{item.title}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="mt-auto px-3 pb-4 pt-3 group-data-[collapsible=icon]:px-2">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <SidebarMenuButton
              aria-label={`Menu akun ${userName}`}
              className="h-14 gap-2.5 rounded-xl border border-white/20 bg-white/10 px-2.5 text-white transition-colors hover:bg-white/16 hover:text-white group-data-[collapsible=icon]:size-8! group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:rounded-full! group-data-[collapsible=icon]:border-0! group-data-[collapsible=icon]:bg-transparent! group-data-[collapsible=icon]:p-0!"
            >
              <Avatar className="size-8 shrink-0 border border-white/25">
                <AvatarImage src={userImage ?? undefined} alt={`Profil ${userName}`} />
                <AvatarFallback className="bg-white/20 text-xs font-bold text-white">
                  {initials || "AP"}
                </AvatarFallback>
              </Avatar>
              <span className="min-w-0 flex-1 text-left group-data-[collapsible=icon]:hidden">
                <span className="block truncate text-sm font-semibold">{userName}</span>
                <span className="block text-[11px] font-medium text-white/70">
                  {isAdmin ? "Akun admin" : "Akun peserta"}
                </span>
              </span>
              <ChevronDown className="size-4 text-white/75 group-data-[collapsible=icon]:hidden" aria-hidden="true" />
            </SidebarMenuButton>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            side={isCollapsed ? "right" : "top"}
            align={isCollapsed ? "end" : "start"}
            sideOffset={isCollapsed ? 12 : 8}
            className="w-60 rounded-xl border-sky-100 bg-white p-1.5 shadow-[0_14px_34px_-16px_rgba(18,112,160,0.35)]"
          >
            <DropdownMenuLabel className="px-2.5 py-2 font-normal">
              <span className="block truncate text-xs font-semibold text-slate-800">
                {userName}
              </span>
              {userEmail ? (
                <span className="mt-0.5 block truncate text-[11px] text-slate-500">
                  {userEmail}
                </span>
              ) : null}
            </DropdownMenuLabel>
            <DropdownMenuSeparator className="bg-sky-100" />
            {isAdmin ? (
              <DropdownMenuItem asChild className="cursor-pointer rounded-lg text-xs font-medium text-slate-700 focus:bg-[#F7FBFE] focus:text-[#1270A0]">
                <Link href="/admin">
                  <ShieldCheck className="size-4 text-[#269DD8]" aria-hidden="true" />
                  Panel Admin
                </Link>
              </DropdownMenuItem>
            ) : null}
            <DropdownMenuItem
              variant="destructive"
              className="cursor-pointer rounded-lg text-xs font-medium"
              onSelect={() => void logoutAction()}
            >
              <LogOut className="size-4" aria-hidden="true" />
              Keluar akun
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarFooter>
    </Sidebar>
  );
}

export function DashboardMobileNav() {
  const pathname = usePathname();
  const activeItem = getActiveItem(pathname);
  const [pendingNavigation, setPendingNavigation] = useState<{
    fromPath: string;
    item: NavItemId;
  } | null>(null);
  const pendingItem = pendingNavigation?.fromPath === pathname ? pendingNavigation.item : null;

  return (
    <nav
      aria-label="Navigasi dashboard"
      className="fixed inset-x-0 bottom-0 z-50 h-[calc(4.5rem+env(safe-area-inset-bottom))] border-t border-sky-100 bg-white/95 pb-[env(safe-area-inset-bottom)] shadow-[0_-8px_24px_-18px_rgba(18,112,160,0.2)] backdrop-blur supports-backdrop-filter:bg-white/85 md:hidden"
    >
      <div className="mx-auto flex h-full max-w-lg items-stretch justify-around px-2">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = (pendingItem ?? activeItem) === item.id;

          return (
            <Link
              key={item.id}
              href={item.href}
              aria-current={isActive ? "page" : undefined}
              onClick={(event) => {
                if (
                  event.defaultPrevented ||
                  event.button !== 0 ||
                  event.metaKey ||
                  event.ctrlKey ||
                  event.shiftKey ||
                  event.altKey ||
                  item.href === pathname
                ) return;

                setPendingNavigation({ fromPath: pathname, item: item.id });
              }}
              className={`flex min-w-0 flex-1 flex-col items-center justify-center gap-0.5 rounded-xl px-1 text-[11px] font-semibold touch-manipulation transition-[color,transform] duration-100 ease-out active:scale-[0.96] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#269DD8] motion-reduce:transition-none ${isActive ? "text-[#269DD8]" : "text-slate-500 hover:text-slate-800"}`}
            >
              <span
                className={`flex min-w-14 items-center justify-center rounded-full px-4 py-1 transition-colors duration-100 ${isActive ? "bg-[#269DD8]/10" : "active:bg-[#269DD8]/10"}`}
              >
                <Icon className="size-5" aria-hidden="true" />
              </span>
              <span className="truncate">{item.title}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
