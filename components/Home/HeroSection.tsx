"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState, type CSSProperties } from "react";
import { CalendarDays } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Marquee } from "@/components/ui/marquee";
import { Skeleton } from "@/components/ui/skeleton";
import { getAdmins } from "@/app/actions/public/adminAction";
import {
  optimizeCloudinaryUrl,
  shouldUseNextImageOptimization,
} from "@/lib/image-utils";

export type HeroAdmin = {
  _id: string;
  name: string;
  image?: string;
};

function SpecialistCard({ admin }: { admin: HeroAdmin }) {
  const [hasImgError, setHasImgError] = useState(false);
  const trimmedName = admin.name.trim();
  const primarySrc = admin.image
    ? optimizeCloudinaryUrl(admin.image, 320)
    : "/logo.png";
  const imageSrc = hasImgError ? "/logo.png" : primarySrc;

  return (
    <div className="group/card flex w-[252px] shrink-0 flex-col items-center rounded-2xl border border-blue-200 bg-blue-100/75 p-6 text-center shadow-xs transition-all duration-300 hover:-translate-y-1 hover:border-blue-300 hover:bg-blue-100 hover:shadow-lg hover:shadow-blue-900/5 sm:w-[272px]">
      <div className="relative mb-4 h-28 w-28 overflow-hidden rounded-full bg-slate-100 ring-4 ring-white transition-transform duration-300 group-hover/card:scale-[1.03] sm:h-32 sm:w-32">
        <Image
          src={imageSrc}
          alt={trimmedName}
          fill
          sizes="(max-width: 640px) 112px, 128px"
          unoptimized={!shouldUseNextImageOptimization(imageSrc)}
          onError={() => setHasImgError(true)}
          className="object-cover object-top"
        />
      </div>

      <h3 className="line-clamp-1 w-full text-lg font-semibold tracking-tight text-slate-900 transition-colors group-hover/card:text-blue-700">
        {trimmedName}
      </h3>
      <p className="mt-1 text-xs font-medium text-slate-600">
        KS Global Specialist
      </p>

      <Button
        asChild
        className="mt-5 h-10 w-full rounded-full bg-blue-600 text-sm font-medium text-white shadow-none transition-colors hover:bg-blue-700"
      >
        <Link href={`/events/admin/${admin._id}`}>
          <CalendarDays className="size-4" />
          Schedule Consultation
        </Link>
      </Button>
    </div>
  );
}

function HeroMarqueeSkeleton() {
  return (
    <div
      role="status"
      aria-busy="true"
      className="relative mx-auto mt-10 max-w-7xl overflow-hidden md:mt-14 animate-in fade-in duration-300"
    >
      <span className="sr-only">Loading specialists...</span>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 z-10 w-10 bg-gradient-to-r from-white to-transparent sm:w-20"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 right-0 z-10 w-10 bg-gradient-to-l from-white to-transparent sm:w-20"
      />
      <div className="flex justify-center gap-5 px-4 py-3">
        {Array.from({ length: 4 }).map((_, index) => (
          <div
            key={index}
            className="flex w-[252px] shrink-0 flex-col items-center rounded-2xl border border-blue-200 bg-blue-100/75 p-6 text-center sm:w-[272px]"
          >
            <Skeleton className="mb-4 h-28 w-28 rounded-full sm:h-32 sm:w-32" />
            <Skeleton className="h-5 w-36 rounded-md" />
            <Skeleton className="mt-2 h-3.5 w-28 rounded-md" />
            <Skeleton className="mt-5 h-10 w-full rounded-full" />
          </div>
        ))}
      </div>
    </div>
  );
}

export default function HeroSection({
  initialAdmins,
}: {
  initialAdmins?: HeroAdmin[];
}) {
  const [fetchedAdmins, setFetchedAdmins] = useState<HeroAdmin[]>([]);
  const [hasFetched, setHasFetched] = useState(false);

  useEffect(() => {
    if (initialAdmins !== undefined) {
      return;
    }

    let isMounted = true;
    async function fetchAdmins() {
      const res = await getAdmins();
      if (isMounted) {
        if (res.success && Array.isArray(res.data)) {
          setFetchedAdmins(res.data as HeroAdmin[]);
        }
        setHasFetched(true);
      }
    }
    fetchAdmins();
    return () => {
      isMounted = false;
    };
  }, [initialAdmins]);

  const admins = initialAdmins ?? fetchedAdmins;
  const isReady = initialAdmins !== undefined || hasFetched;

  const repeatCount = admins.length <= 2 ? 6 : admins.length <= 5 ? 4 : 2;
  const durationSeconds = Math.max(25, admins.length * 7);

  return (
    <section
      id="hero"
      className="relative w-full overflow-hidden border-b border-slate-100 bg-white pt-10 pb-14 md:pt-16 md:pb-20"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_75%_50%_at_50%_-10%,rgba(37,99,235,0.06),transparent)]"
      />

      <div className="relative z-10 mx-auto max-w-3xl px-4 text-center sm:px-6">
        <p className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-blue-600">
          Our Professionals
        </p>
        <h1 className="bg-gradient-to-b from-gray-900 to-gray-600 bg-clip-text text-4xl font-bold uppercase leading-[1.08] tracking-tight text-transparent sm:text-5xl md:text-6xl">
          Meet the{" "}
          <span className="bg-gradient-to-b from-blue-900 to-blue-600 bg-clip-text text-transparent">
            team.
          </span>
        </h1>
        <p className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg">
          Connect with our experts to schedule a one-on-one consultation, or
          fill out a free form anytime from the menu.
        </p>
      </div>

      {!isReady ? (
        <HeroMarqueeSkeleton />
      ) : admins.length > 0 ? (
        <div className="relative z-10 mx-auto mt-10 max-w-7xl md:mt-14">
          <div className="relative overflow-hidden">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 left-0 z-10 w-10 bg-gradient-to-r from-white to-transparent sm:w-20"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 right-0 z-10 w-10 bg-gradient-to-l from-white to-transparent sm:w-20"
            />

            <Marquee
              pauseOnHover
              repeat={repeatCount}
              className="py-3 [--gap:1.25rem]"
              style={{ "--duration": `${durationSeconds}s` } as CSSProperties}
            >
              {admins.map((admin) => (
                <SpecialistCard key={admin._id} admin={admin} />
              ))}
            </Marquee>
          </div>

          <p className="mt-4 text-center text-xs text-slate-400">
            <span className="hidden sm:inline">Hover to pause · </span>Select a specialist to book online
          </p>
        </div>
      ) : null}
    </section>
  );
}
