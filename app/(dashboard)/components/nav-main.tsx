"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import {
  SidebarGroup,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubItem,
  SidebarMenuSubButton,
  useSidebar,
} from "@/components/ui/sidebar";

import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";

import {
  Home,
  Timer,
  CalendarPlus,
  CalendarDays,
  UserRoundCog,
  ChevronRight,
} from "lucide-react";

import { authClient } from "@/lib/auth/auth-client";

export function NavMain() {
  const pathname = usePathname();
  const { data: session, isPending } = authClient.useSession();
  const { isMobile, setOpenMobile } = useSidebar();

  const role = session?.user?.role;

  const handleNavClick = () => {
    if (isMobile) {
      setOpenMobile(false);
    }
  };

  const getClass = (path: string) => {
    const isActive = pathname === path;
    return `transition-colors duration-200 font-semibold ${
      isActive
        ? "bg-blue-700 text-white shadow-2xs hover:bg-blue-800 hover:text-white"
        : "text-slate-700 hover:bg-slate-200/80 hover:text-slate-950"
    }`;
  };

  if (isPending) return null;

  return (
    <SidebarGroup>
      <SidebarGroupContent>
        <SidebarMenu>
          {/* OVERVIEW */}
          <SidebarMenuItem>
            <SidebarMenuButton asChild className={getClass("/dashboard")}>
              <Link href="/dashboard" onClick={handleNavClick}>
                <Home />
                <span>Overview</span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>

          {/* ADMIN + SUPER ADMIN SECTION */}
          {(role === "super-admin" || role === "admin") && (
            <>
              <SidebarMenuItem>
                <SidebarMenuButton
                  asChild
                  className={getClass("/admin/events")}
                >
                  <Link href="/admin/events" onClick={handleNavClick}>
                    <CalendarPlus />
                    <span>Services</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>

              <SidebarMenuItem>
                <SidebarMenuButton
                  asChild
                  className={getClass("/admin/schedule")}
                >
                  <Link href="/admin/schedule" onClick={handleNavClick}>
                    <CalendarDays />
                    <span>Schedule</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>

              {/* COLLAPSIBLE BOOKINGS */}
              <Collapsible
                asChild
                defaultOpen={
                  pathname === "/admin/bookings" ||
                  pathname === "/admin/all-bookings"
                }
                className="group/collapsible"
              >
                <SidebarMenuItem>
                  <CollapsibleTrigger asChild>
                    <SidebarMenuButton
                      tooltip="Bookings"
                      className="font-semibold text-slate-700 transition-colors duration-200 hover:bg-slate-200/80 hover:text-slate-950"
                    >
                      <Timer />
                      <span>Bookings</span>
                      <ChevronRight className="ml-auto transition-transform duration-200 group-data-[state=open]/collapsible:rotate-90" />
                    </SidebarMenuButton>
                  </CollapsibleTrigger>
                  <CollapsibleContent>
                    <SidebarMenuSub>
                      <SidebarMenuSubItem>
                        <SidebarMenuSubButton
                          asChild
                          className={getClass("/admin/bookings")}
                        >
                          <Link
                            href="/admin/bookings"
                            onClick={handleNavClick}
                          >
                            <span>My Bookings</span>
                          </Link>
                        </SidebarMenuSubButton>
                      </SidebarMenuSubItem>
                      {role === "super-admin" && (
                        <SidebarMenuSubItem>
                          <SidebarMenuSubButton
                            asChild
                            className={getClass("/admin/all-bookings")}
                          >
                            <Link
                              href="/admin/all-bookings"
                              onClick={handleNavClick}
                            >
                              <span>All Bookings</span>
                            </Link>
                          </SidebarMenuSubButton>
                        </SidebarMenuSubItem>
                      )}
                    </SidebarMenuSub>
                  </CollapsibleContent>
                </SidebarMenuItem>
              </Collapsible>
            </>
          )}

          {/* USER ONLY */}
          {role === "user" && (
            <SidebarMenuItem>
              <SidebarMenuButton
                asChild
                className={getClass("/client/bookings")}
              >
                <Link href="/client/bookings" onClick={handleNavClick}>
                  <Timer />
                  <span>My Bookings</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          )}

          {/* SUPER ADMIN ONLY - MANAGE TEAM */}
          {role === "super-admin" && (
            <SidebarMenuItem>
              <SidebarMenuButton
                asChild
                className={getClass("/admin/manageAdmin")}
              >
                <Link href="/admin/manageAdmin" onClick={handleNavClick}>
                  <UserRoundCog />
                  <span>Manage Team</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          )}
        </SidebarMenu>
      </SidebarGroupContent>
    </SidebarGroup>
  );
}
