"use client";

import { AppSidebar } from "./components/app-sidebar";
import { AppHeader } from "./components/app-header";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import React, { useEffect } from "react";
import { Toaster } from "@/components/ui/sonner";
import { authClient } from "@/lib/auth/auth-client";
import { useRouter } from "next/navigation";
import { DashboardShellSkeleton } from "@/components/skeletons/PageSkeletons";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { data: session, isPending } = authClient.useSession();
  const router = useRouter();

  useEffect(() => {
    if (!isPending && !session) {
      router.replace("/auth/sign-in");
    }
  }, [session, isPending, router]);

  if (isPending || !session) {
    return <DashboardShellSkeleton />;
  }

  return (
    <SidebarProvider
      style={
        {
          "--sidebar-width": "calc(var(--spacing) * 50)",
          "--header-height": "calc(var(--spacing) * 12)",
        } as React.CSSProperties
      }
    >
      <AppSidebar variant="inset" />
      <SidebarInset className="min-w-0 overflow-x-clip">
        <AppHeader />
        <main className="flex flex-1 flex-col w-full min-w-0 bg-slate-200/85">
          {children}
        </main>
      </SidebarInset>
      <Toaster position="top-right" richColors />
    </SidebarProvider>
  );
}
