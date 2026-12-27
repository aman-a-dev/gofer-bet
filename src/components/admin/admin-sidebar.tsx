"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { IconDashboard, IconUsers, IconCash, IconArrowUpRight, IconDeviceGamepad2, IconArrowsExchange, IconBuildingStore, IconHome } from "@tabler/icons-react";
import { Sidebar, SidebarContent, SidebarFooter, SidebarGroup, SidebarGroupContent, SidebarGroupLabel, SidebarHeader, SidebarInset, SidebarMenu, SidebarMenuButton, SidebarMenuItem, SidebarProvider, SidebarTrigger, useSidebar } from "@/components/ui/sidebar";
import { Separator } from "@/components/ui/separator";

const NAV = [
  { href: "/admin", label: "Dashboard", icon: IconDashboard },
  { href: "/admin/users", label: "Users", icon: IconUsers },
  { href: "/admin/withdrawals", label: "Withdrawals", icon: IconArrowUpRight },
  { href: "/admin/deposits", label: "Deposits", icon: IconCash },
  { href: "/admin/transactions", label: "Game transactions", icon: IconArrowsExchange },
  { href: "/admin/games", label: "Games", icon: IconDeviceGamepad2 },
  { href: "/admin/providers", label: "Providers", icon: IconBuildingStore },
];

function AdminNavList() {
  const pathname = usePathname();
  const { setOpenMobile } = useSidebar();
  return (
    <SidebarMenu>
      {NAV.map((item) => {
        const active = item.href === "/admin" ? pathname === "/admin" : !!pathname?.startsWith(item.href);
        const Icon = item.icon;
        return (
          <SidebarMenuItem key={item.href}>
            <SidebarMenuButton render={<Link href={item.href} />} isActive={active} tooltip={item.label} onClick={() => setOpenMobile(false)}>
              <Icon className="size-4" /><span>{item.label}</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        );
      })}
    </SidebarMenu>
  );
}

export function AdminShell({ children }: { children: React.ReactNode }) {
  return (
    <SidebarProvider>
      <Sidebar collapsible="icon" className="[&_[data-slot=sidebar-inner]]:bg-sidebar">
        <SidebarHeader>
          <Link href="/admin" className="flex items-center gap-2 px-2 py-1">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/logo.png" alt="" className="size-8 rounded-lg object-contain" />
            <span className="font-heading text-sm font-bold">GoferBet <span className="text-muted-foreground">Admin</span></span>
          </Link>
        </SidebarHeader>
        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupLabel>Monitor</SidebarGroupLabel>
            <SidebarGroupContent><AdminNavList /></SidebarGroupContent>
          </SidebarGroup>
        </SidebarContent>
        <SidebarFooter>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton render={<Link href="/" />} tooltip="Back to site"><IconHome className="size-4" /><span>Back to site</span></SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarFooter>
      </Sidebar>
      <SidebarInset>
        <header className="sticky top-0 z-30 flex h-14 items-center gap-2 border-b bg-background px-4">
          <SidebarTrigger />
          <Separator orientation="vertical" className="h-6" />
          <span className="font-heading text-sm font-bold">Admin panel</span>
        </header>
        <main className="mx-auto w-full max-w-6xl p-4 sm:p-6">{children}</main>
      </SidebarInset>
    </SidebarProvider>
  );
}
