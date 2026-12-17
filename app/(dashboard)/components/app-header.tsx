"use client";

import { Separator } from "@/components/ui/separator";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { InfoUser } from "./info-user";
import { authClient } from "@/lib/auth/auth-client";

export function AppHeader() {
  const { data: session } = authClient.useSession();

  return (
    <header className="sticky top-0 z-30 flex h-(--header-height) shrink-0 items-center gap-2 border-b border-slate-300/80 bg-white/95 backdrop-blur-md transition-[width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-(--header-height)">
      <div className="flex w-full min-w-0 items-center gap-1 px-4 lg:gap-2 lg:px-6">
        <SidebarTrigger className="-ml-1 size-9 shrink-0 md:size-7" />

        <Separator
          orientation="vertical"
          className="mx-2 shrink-0 data-[orientation=vertical]:h-4"
        />

        <h1 className="text-base font-bold text-slate-900 truncate min-w-0">
          Dashboard
        </h1>

        <div className="ml-auto flex shrink-0 items-center gap-2">
          <InfoUser
            user={
              session?.user
                ? {
                    name: session.user.name,
                    email: session.user.email,
                    avatar: session.user.image ?? "/logo.png",
                  }
                : undefined
            }
          />
        </div>
      </div>
    </header>
  );
}
