import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

function SkeletonStatus({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      role="status"
      aria-busy="true"
      className={cn("animate-in fade-in duration-300", className)}
    >
      <span className="sr-only">Loading...</span>
      {children}
    </div>
  );
}

function SpecialistCardSkeleton({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "flex w-[252px] shrink-0 flex-col items-center rounded-2xl border border-blue-200 bg-blue-100/75 p-6 text-center shadow-xs sm:w-[272px]",
        className
      )}
    >
      <Skeleton className="mb-4 h-28 w-28 rounded-full sm:h-32 sm:w-32" />
      <Skeleton className="h-5 w-36 rounded-md" />
      <Skeleton className="mt-2 h-3.5 w-28 rounded-md" />
      <Skeleton className="mt-5 h-10 w-full rounded-full" />
    </div>
  );
}

export function HomePageSkeleton() {
  return (
    <SkeletonStatus className="bg-white">
      {/* Hero Skeleton */}
      <section className="relative w-full overflow-hidden border-b border-slate-100 bg-white pt-10 pb-14 md:pt-16 md:pb-20">
        <div className="mx-auto max-w-3xl px-4 text-center sm:px-6">
          <Skeleton className="mx-auto mb-3 h-3.5 w-36 rounded-full" />
          <Skeleton className="mx-auto h-11 w-72 max-w-full rounded-xl sm:h-14 sm:w-96" />
          <Skeleton className="mx-auto mt-4 h-4 w-full max-w-lg rounded-md" />
          <Skeleton className="mx-auto mt-2 h-4 w-3/4 max-w-sm rounded-md" />
        </div>

        <div className="relative mx-auto mt-10 max-w-7xl overflow-hidden md:mt-14">
          <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-10 bg-gradient-to-r from-white to-transparent sm:w-20" />
          <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-10 bg-gradient-to-l from-white to-transparent sm:w-20" />
          <div className="flex justify-center gap-5 px-4 py-3">
            {Array.from({ length: 4 }).map((_, index) => (
              <SpecialistCardSkeleton key={index} />
            ))}
          </div>
          <Skeleton className="mx-auto mt-4 h-3 w-56 rounded-full" />
        </div>
      </section>

      {/* Why Choose Us Skeleton */}
      <section className="border-y border-slate-200/90 bg-slate-100/85 px-4 py-16 sm:px-6 md:py-24 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <Skeleton className="mx-auto mb-3 h-3.5 w-36 rounded-full" />
          <Skeleton className="mx-auto h-9 w-80 max-w-full rounded-xl sm:w-[440px]" />
          <Skeleton className="mx-auto mt-4 h-4 w-full max-w-md rounded-md" />
        </div>

        <div className="mx-auto mt-12 grid max-w-6xl grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-6 lg:mt-14 lg:grid-cols-6">
          {Array.from({ length: 5 }).map((_, index) => {
            const spanClass =
              index < 3
                ? "lg:col-span-2"
                : index === 3
                  ? "lg:col-span-3"
                  : "sm:col-span-2 lg:col-span-3";
            return (
              <div
                key={index}
                className={cn(
                  "rounded-2xl border border-slate-200/80 bg-white p-7 shadow-xs sm:p-8",
                  spanClass
                )}
              >
                <Skeleton className="h-11 w-11 rounded-xl" />
                <Skeleton className="mt-5 h-5 w-44 rounded-md" />
                <Skeleton className="mt-3 h-3.5 w-full rounded-md" />
                <Skeleton className="mt-2 h-3.5 w-5/6 rounded-md" />
              </div>
            );
          })}
        </div>
      </section>
    </SkeletonStatus>
  );
}

export function SpecialistsCategorySkeleton() {
  return (
    <SkeletonStatus className="min-h-screen w-full bg-gray-100 px-6 py-16 md:py-24 lg:py-32">
      <div className="mx-auto max-w-7xl">
        <div className="mb-16 space-y-4 text-center md:mb-24 md:space-y-6">
          <Skeleton className="mx-auto h-4 w-40 rounded-full" />
          <Skeleton className="mx-auto h-12 w-72 max-w-full rounded-xl sm:w-[420px] md:h-16" />
          <Skeleton className="mx-auto h-6 w-64 rounded-full" />
        </div>

        <div className="grid grid-cols-1 justify-items-center gap-x-8 gap-y-16 sm:grid-cols-2 md:gap-y-24 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <div key={index} className="flex w-full flex-col items-center">
              <Skeleton className="mb-6 h-48 w-48 rounded-full md:mb-8 md:h-56 md:w-56 lg:h-64 lg:w-64" />
              <Skeleton className="mb-6 h-7 w-48 rounded-lg md:mb-8" />
              <Skeleton className="h-14 w-full max-w-[260px] rounded-full" />
            </div>
          ))}
        </div>
      </div>
    </SkeletonStatus>
  );
}

export function AdminConsultationsSkeleton() {
  return (
    <SkeletonStatus className="min-h-screen bg-white">
      <section className="border-t border-b border-gray-100 bg-gray-50/50 px-6 py-10 md:px-10 md:py-20">
        <div className="mx-auto mb-16 max-w-5xl text-center">
          <Skeleton className="mx-auto h-10 w-80 max-w-full rounded-xl sm:h-12 sm:w-[460px]" />
          <Skeleton className="mx-auto mt-4 h-4 w-full max-w-lg rounded-md" />
          <Skeleton className="mx-auto mt-2 h-4 w-2/3 max-w-sm rounded-md" />
        </div>

        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <div
              key={index}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-7 shadow-2xs sm:p-8"
            >
              <div>
                <div className="flex items-start justify-between gap-4">
                  <Skeleton className="h-10 w-10 shrink-0 rounded-lg" />
                  <Skeleton className="h-6 w-14 rounded-md" />
                </div>
                <Skeleton className="mt-5 h-6 w-3/4 rounded-md" />
                <Skeleton className="mt-2.5 h-4 w-24 rounded-md" />
                <Skeleton className="mt-4 h-3.5 w-full rounded-md" />
                <Skeleton className="mt-2 h-3.5 w-5/6 rounded-md" />
                <Skeleton className="mt-2 h-3.5 w-full rounded-md" />
                <Skeleton className="mt-2 h-3.5 w-2/3 rounded-md" />
              </div>
              <div className="mt-7 border-t border-slate-100 pt-5">
                <Skeleton className="h-11 w-full rounded-xl" />
              </div>
            </div>
          ))}
        </div>
      </section>
    </SkeletonStatus>
  );
}

export function BookingFlowSkeleton() {
  return (
    <SkeletonStatus className="min-h-screen bg-slate-50/50 pb-20">
      <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6 sm:py-6">
        <Skeleton className="h-4 w-32 rounded-md" />
      </div>

      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-6 px-4 sm:px-6 lg:grid-cols-12 lg:gap-8">
        {/* Left Summary Card */}
        <div className="lg:col-span-4">
          <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-8">
            <Skeleton className="h-6 w-36 rounded-full" />
            <Skeleton className="mt-4 mb-6 h-9 w-4/5 rounded-lg" />

            <div className="mb-8 space-y-3">
              <Skeleton className="h-12 w-full rounded-2xl" />
              <Skeleton className="h-12 w-full rounded-2xl" />
            </div>

            <div className="flex items-start gap-3 border-t border-slate-100 pt-6">
              <Skeleton className="h-8 w-8 shrink-0 rounded-lg" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-3 w-full rounded-md" />
                <Skeleton className="h-3 w-4/5 rounded-md" />
              </div>
            </div>
          </div>
        </div>

        {/* Right Multi-Step Flow Card */}
        <div className="lg:col-span-8">
          <div className="flex flex-col rounded-3xl border border-slate-200 bg-white shadow-sm md:min-h-[600px]">
            <div className="flex items-center justify-between gap-3 border-b border-slate-100 p-5 sm:p-8">
              <div className="flex min-w-0 items-center gap-3">
                <Skeleton className="h-9 w-9 shrink-0 rounded-xl" />
                <Skeleton className="h-6 w-32 max-w-full rounded-md sm:w-48" />
              </div>
              <div className="flex shrink-0 gap-1">
                <Skeleton className="h-1.5 w-8 rounded-full" />
                <Skeleton className="h-1.5 w-8 rounded-full" />
              </div>
            </div>

            <div className="flex flex-1 flex-col gap-6 p-4 sm:gap-10 sm:p-8 md:flex-row">
              <div className="flex-1">
                <Skeleton className="h-[320px] w-full rounded-2xl" />
              </div>
              <div className="flex-1 space-y-4">
                <Skeleton className="h-5 w-36 rounded-md" />
                <div className="grid grid-cols-2 gap-3">
                  {Array.from({ length: 6 }).map((_, index) => (
                    <Skeleton key={index} className="h-12 rounded-xl" />
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </SkeletonStatus>
  );
}

export function FormFieldsSkeleton() {
  return (
    <div className="space-y-6 p-6 sm:p-10">
      <div className="space-y-2 border-b border-slate-100 pb-5">
        <Skeleton className="h-6 w-56 rounded-md" />
        <Skeleton className="h-4 w-80 max-w-full rounded-md" />
      </div>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
        {Array.from({ length: 4 }).map((_, index) => (
          <div key={index} className="space-y-2">
            <Skeleton className="h-4 w-28 rounded-md" />
            <Skeleton className="h-11 w-full rounded-lg" />
          </div>
        ))}
      </div>

      {Array.from({ length: 2 }).map((_, index) => (
        <div key={index} className="space-y-2">
          <Skeleton className="h-4 w-36 rounded-md" />
          <Skeleton className="h-11 w-full rounded-lg" />
        </div>
      ))}

      <div className="space-y-2">
        <Skeleton className="h-4 w-32 rounded-md" />
        <Skeleton className="h-28 w-full rounded-lg" />
      </div>

      <div className="pt-2">
        <Skeleton className="h-11 w-44 rounded-lg" />
      </div>
    </div>
  );
}

export function FormPageSkeleton() {
  return (
    <SkeletonStatus className="container mx-auto max-w-5xl px-4 py-10">
      <div className="mb-8 space-y-2">
        <Skeleton className="h-9 w-80 max-w-full rounded-lg" />
        <Skeleton className="h-4 w-96 max-w-full rounded-md" />
      </div>

      <div className="min-h-[800px] w-full overflow-hidden rounded-xl border bg-white shadow-lg">
        <FormFieldsSkeleton />
      </div>
    </SkeletonStatus>
  );
}

export function DashboardShellSkeleton() {
  return (
    <SkeletonStatus className="flex min-h-screen w-full bg-slate-50/40">
      {/* Sidebar Skeleton */}
      <aside className="hidden w-52 shrink-0 flex-col justify-between border-r border-slate-200/80 bg-white p-4 md:flex">
        <div className="space-y-6">
          <div className="flex items-center gap-2.5 px-2 pt-1">
            <Skeleton className="h-8 w-8 rounded-lg" />
            <Skeleton className="h-5 w-24 rounded-md" />
          </div>
          <div className="space-y-2">
            {Array.from({ length: 6 }).map((_, index) => (
              <div key={index} className="flex items-center gap-3 px-2 py-1.5">
                <Skeleton className="h-4 w-4 rounded-sm" />
                <Skeleton className="h-4 flex-1 rounded-md" />
              </div>
            ))}
          </div>
        </div>
        <div className="flex items-center gap-3 border-t border-slate-100 pt-4">
          <Skeleton className="h-9 w-9 rounded-full" />
          <div className="flex-1 space-y-1.5">
            <Skeleton className="h-3.5 w-24 rounded-md" />
            <Skeleton className="h-3 w-16 rounded-md" />
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col bg-slate-200/85">
        <header className="flex h-12 items-center justify-between border-b border-slate-300/80 bg-white/95 px-4 md:px-6">
          <div className="flex items-center gap-3">
            <Skeleton className="h-7 w-7 rounded-md" />
            <Skeleton className="h-4 w-36 rounded-md" />
          </div>
          <Skeleton className="h-8 w-24 rounded-full" />
        </header>

        <div className="mx-auto w-full max-w-7xl space-y-8 px-4 py-8 sm:px-6 md:py-10 lg:px-8">
          <div className="flex flex-col justify-between gap-4 border-b border-slate-300 pb-6 md:flex-row md:items-end">
            <div className="space-y-2">
              <Skeleton className="h-9 w-56 rounded-lg" />
              <Skeleton className="h-4 w-72 max-w-full rounded-md" />
            </div>
            <Skeleton className="h-10 w-44 rounded-xl" />
          </div>

          <div className="rounded-2xl border border-slate-300 bg-white p-6 shadow-sm">
            <div className="space-y-4">
              {Array.from({ length: 4 }).map((_, index) => (
                <div
                  key={index}
                  className="flex flex-col gap-3 border-b border-slate-200 pb-4 last:border-none last:pb-0 md:flex-row md:items-center md:justify-between"
                >
                  <div className="flex items-center gap-3">
                    <Skeleton className="h-10 w-10 rounded-xl" />
                    <Skeleton className="h-4 w-36 rounded-md" />
                  </div>
                  <Skeleton className="h-4 w-32 rounded-md" />
                  <Skeleton className="h-4 w-28 rounded-md" />
                  <Skeleton className="h-7 w-20 rounded-full" />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </SkeletonStatus>
  );
}

export function DashboardHomeSkeleton() {
  return (
    <SkeletonStatus className="min-h-screen w-full bg-slate-200/85">
      <div className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6 md:py-10 lg:px-8">
        <div className="flex flex-col justify-between gap-4 border-b border-slate-300 pb-6 sm:flex-row sm:items-end">
          <div className="space-y-2">
            <Skeleton className="h-9 w-56 rounded-lg" />
            <Skeleton className="h-4 w-80 max-w-full rounded-md" />
          </div>
          <Skeleton className="h-10 w-44 rounded-xl" />
        </div>

        <section className="space-y-4">
          <div className="flex items-center gap-2">
            <Skeleton className="h-5 w-5 rounded-md" />
            <Skeleton className="h-6 w-44 rounded-md" />
          </div>

          <div className="overflow-hidden rounded-2xl border border-slate-300/80 bg-white shadow-sm">
            <div className="hidden grid-cols-5 gap-4 border-b border-slate-200 bg-slate-100 px-6 py-3.5 md:grid">
              {Array.from({ length: 5 }).map((_, index) => (
                <Skeleton key={index} className="h-3 w-20 rounded-full" />
              ))}
            </div>
            <div className="divide-y divide-slate-200">
              {Array.from({ length: 3 }).map((_, index) => (
                <div
                  key={index}
                  className="flex flex-col gap-4 px-6 py-4 md:grid md:grid-cols-5 md:items-center"
                >
                  <div className="flex items-center gap-3">
                    <Skeleton className="h-10 w-10 shrink-0 rounded-xl" />
                    <Skeleton className="h-4 w-28 rounded-md" />
                  </div>
                  <Skeleton className="h-4 w-32 rounded-md" />
                  <div className="space-y-1.5">
                    <Skeleton className="h-4 w-24 rounded-md" />
                    <Skeleton className="h-3 w-20 rounded-md" />
                  </div>
                  <Skeleton className="h-6 w-20 rounded-full" />
                  <div className="md:flex md:justify-end">
                    <Skeleton className="h-8 w-20 rounded-xl" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {Array.from({ length: 2 }).map((_, index) => (
            <div
              key={index}
              className="flex items-center justify-between rounded-2xl border border-slate-300/80 bg-white p-6 shadow-sm"
            >
              <div className="space-y-2">
                <Skeleton className="h-3 w-28 rounded-full" />
                <Skeleton className="h-9 w-16 rounded-lg" />
              </div>
              <Skeleton className="h-12 w-12 rounded-xl" />
            </div>
          ))}
        </div>
      </div>
    </SkeletonStatus>
  );
}

function BookingCardSkeleton() {
  return (
    <div className="flex flex-col rounded-2xl border border-slate-300/80 bg-white p-6 shadow-sm">
      <div className="mb-5 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3.5">
          <Skeleton className="h-11 w-11 shrink-0 rounded-xl" />
          <div className="space-y-2">
            <Skeleton className="h-4 w-32 rounded-md" />
            <Skeleton className="h-3 w-40 rounded-md" />
          </div>
        </div>
        <Skeleton className="h-8 w-8 shrink-0 rounded-xl" />
      </div>

      <div className="space-y-3.5 rounded-xl border border-slate-200 bg-slate-100 p-4">
        <div className="flex items-start gap-3">
          <Skeleton className="h-7 w-7 shrink-0 rounded-lg" />
          <div className="flex-1 space-y-1.5">
            <Skeleton className="h-2.5 w-20 rounded-full" />
            <Skeleton className="h-4 w-44 rounded-md" />
          </div>
        </div>
        <div className="flex items-start gap-3">
          <Skeleton className="h-7 w-7 shrink-0 rounded-lg" />
          <div className="flex-1 space-y-1.5">
            <Skeleton className="h-2.5 w-24 rounded-full" />
            <Skeleton className="h-4 w-40 rounded-md" />
            <Skeleton className="h-3 w-28 rounded-md" />
          </div>
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between">
        <Skeleton className="h-6 w-20 rounded-full" />
        <Skeleton className="h-6 w-14 rounded-md" />
      </div>

      <div className="mt-5 space-y-3 border-t border-slate-200/80 pt-4">
        <Skeleton className="h-10 w-full rounded-xl" />
        <Skeleton className="mx-auto h-3 w-36 rounded-full" />
      </div>
    </div>
  );
}

export function BookingsGridSkeleton({
  showCounters = false,
}: {
  showCounters?: boolean;
}) {
  return (
    <SkeletonStatus className="min-h-screen w-full bg-slate-200/85">
      <div className="mx-auto max-w-7xl space-y-10 px-4 py-8 sm:px-6 md:py-10 lg:px-8">
        <div className="flex flex-col justify-between gap-6 border-b border-slate-300 pb-6 md:flex-row md:items-end">
          <div className="space-y-2">
            <Skeleton className="h-9 w-64 rounded-lg" />
            <Skeleton className="h-4 w-80 max-w-full rounded-md" />
          </div>
          {showCounters && (
            <div className="flex w-fit items-center gap-2 rounded-2xl border border-slate-300/80 bg-white p-1.5 shadow-sm">
              <Skeleton className="h-12 w-24 rounded-xl" />
              <Skeleton className="h-12 w-20 rounded-xl" />
            </div>
          )}
        </div>

        <section className="space-y-6">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <Skeleton className="h-6 w-48 rounded-md" />
            <Skeleton className="h-8 w-36 rounded-lg" />
          </div>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 3 }).map((_, index) => (
              <BookingCardSkeleton key={index} />
            ))}
          </div>
        </section>

        <section className="space-y-6 pt-2">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <Skeleton className="h-6 w-44 rounded-md" />
            <Skeleton className="h-8 w-36 rounded-lg" />
          </div>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 3 }).map((_, index) => (
              <BookingCardSkeleton key={index} />
            ))}
          </div>
        </section>
      </div>
    </SkeletonStatus>
  );
}

export function AllBookingsSkeleton() {
  return (
    <SkeletonStatus className="min-h-screen w-full bg-slate-200/85">
      <div className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6 md:py-10 lg:px-8">
        <div className="flex flex-col justify-between gap-4 border-b border-slate-300 pb-6 md:flex-row md:items-end">
          <div className="space-y-2">
            <Skeleton className="h-9 w-56 rounded-lg" />
            <Skeleton className="h-4 w-80 max-w-full rounded-md" />
          </div>
          <Skeleton className="h-10 w-40 rounded-2xl" />
        </div>

        <div className="space-y-3">
          <div className="hidden grid-cols-12 px-6 py-2 lg:grid">
            <Skeleton className="col-span-3 h-3 w-28 rounded-full" />
            <Skeleton className="col-span-3 h-3 w-24 rounded-full" />
            <Skeleton className="col-span-3 h-3 w-24 rounded-full" />
            <Skeleton className="col-span-2 mx-auto h-3 w-16 rounded-full" />
            <Skeleton className="col-span-1 ml-auto h-3 w-12 rounded-full" />
          </div>

          <div className="grid grid-cols-1 gap-3.5">
            {Array.from({ length: 6 }).map((_, index) => (
              <div
                key={index}
                className="grid grid-cols-1 items-center gap-4 rounded-2xl border border-slate-300/80 bg-white p-5 shadow-sm lg:grid-cols-12 lg:px-6 lg:py-4"
              >
                <div className="flex items-center gap-3.5 lg:col-span-3">
                  <Skeleton className="h-11 w-11 shrink-0 rounded-xl" />
                  <div className="space-y-1.5">
                    <Skeleton className="h-4 w-32 rounded-md" />
                    <Skeleton className="h-3 w-20 rounded-md" />
                  </div>
                </div>
                <div className="flex items-center gap-3 lg:col-span-3">
                  <Skeleton className="h-9 w-9 shrink-0 rounded-full" />
                  <div className="space-y-1.5">
                    <Skeleton className="h-4 w-28 rounded-md" />
                    <Skeleton className="h-3 w-36 rounded-md" />
                  </div>
                </div>
                <div className="flex items-center gap-3 lg:col-span-3">
                  <Skeleton className="h-9 w-9 shrink-0 rounded-xl" />
                  <div className="space-y-1.5">
                    <Skeleton className="h-4 w-28 rounded-md" />
                    <Skeleton className="h-3 w-36 rounded-md" />
                  </div>
                </div>
                <div className="flex justify-start lg:col-span-2 lg:justify-center">
                  <Skeleton className="h-8 w-20 rounded-xl" />
                </div>
                <div className="flex flex-col items-end space-y-1.5 lg:col-span-1">
                  <Skeleton className="h-4 w-14 rounded-md" />
                  <Skeleton className="h-3 w-10 rounded-md" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </SkeletonStatus>
  );
}

export function AdminEventsSkeleton() {
  return (
    <SkeletonStatus className="min-h-screen w-full bg-slate-200/85">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 md:py-10 lg:px-8">
        <div className="mb-8 flex flex-col justify-between gap-4 border-b border-slate-300 pb-6 sm:flex-row sm:items-end">
          <div className="space-y-2">
            <div className="flex items-center gap-3">
              <Skeleton className="h-9 w-32 rounded-lg" />
              <Skeleton className="h-6 w-32 rounded-full" />
            </div>
            <Skeleton className="h-4 w-80 max-w-full rounded-md" />
          </div>
          <Skeleton className="h-10 w-32 rounded-xl" />
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <div
              key={index}
              className="flex flex-col justify-between rounded-2xl border border-slate-300/80 bg-white p-6 shadow-sm"
            >
              <div>
                <div className="flex items-center justify-between gap-3">
                  <Skeleton className="h-6 w-20 rounded-full" />
                  <Skeleton className="h-6 w-14 rounded-md" />
                </div>
                <Skeleton className="mt-4 h-6 w-3/4 rounded-md" />
                <Skeleton className="mt-2 h-4 w-full rounded-md" />
                <Skeleton className="mt-1.5 h-4 w-2/3 rounded-md" />
                <div className="mt-5 space-y-2 rounded-xl border border-slate-200/80 bg-slate-100/80 p-3.5">
                  <div className="flex justify-between">
                    <Skeleton className="h-4 w-20 rounded-md" />
                    <Skeleton className="h-4 w-14 rounded-md" />
                  </div>
                  <div className="flex justify-between">
                    <Skeleton className="h-4 w-16 rounded-md" />
                    <Skeleton className="h-4 w-14 rounded-md" />
                  </div>
                </div>
              </div>
              <div className="mt-6 flex items-center gap-2.5 border-t border-slate-100 pt-4">
                <Skeleton className="h-9 flex-1 rounded-xl" />
                <Skeleton className="h-9 w-9 shrink-0 rounded-xl" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </SkeletonStatus>
  );
}

export function EditEventSkeleton() {
  return (
    <SkeletonStatus className="min-h-screen w-full bg-slate-200/85">
      <div className="mx-auto w-full max-w-3xl px-4 py-8 sm:px-6 md:py-10">
        <div className="mb-8 space-y-2 border-b border-slate-300 pb-6">
          <Skeleton className="h-9 w-44 rounded-lg" />
          <Skeleton className="h-4 w-56 rounded-md" />
        </div>

        <div className="mx-auto max-w-3xl space-y-6 rounded-2xl border border-slate-300/80 bg-white p-6 shadow-sm sm:p-8">
          {Array.from({ length: 4 }).map((_, index) => (
            <div key={index} className="space-y-2">
              <Skeleton className="h-4 w-32 rounded-md" />
              <Skeleton className="h-10 w-full rounded-md" />
            </div>
          ))}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Skeleton className="h-4 w-24 rounded-md" />
              <Skeleton className="h-10 w-full rounded-md" />
            </div>
            <div className="space-y-2">
              <Skeleton className="h-4 w-28 rounded-md" />
              <Skeleton className="h-10 w-full rounded-md" />
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-4">
            <Skeleton className="h-10 w-24 rounded-xl" />
            <Skeleton className="h-10 w-32 rounded-xl" />
          </div>
        </div>
      </div>
    </SkeletonStatus>
  );
}

export function SchedulePageSkeleton() {
  return (
    <SkeletonStatus className="min-h-screen w-full bg-slate-200/85">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 md:py-10 lg:px-8">
        <div className="mb-8 flex flex-col justify-between gap-4 border-b border-slate-300 pb-6 sm:flex-row sm:items-end">
          <div className="space-y-2">
            <Skeleton className="h-9 w-64 rounded-lg" />
            <Skeleton className="h-4 w-80 max-w-full rounded-md" />
          </div>
          <Skeleton className="h-10 w-56 rounded-xl" />
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {Array.from({ length: 7 }).map((_, index) => (
            <div
              key={index}
              className="flex flex-col justify-between rounded-2xl border border-slate-300/80 bg-white p-5 shadow-sm"
            >
              <div>
                <div className="mb-4 flex items-center justify-between border-b border-slate-100 pb-3">
                  <Skeleton className="h-6 w-28 rounded-md" />
                  <Skeleton className="h-8 w-20 rounded-xl" />
                </div>
                <div className="space-y-2.5">
                  <Skeleton className="h-12 w-full rounded-xl" />
                  <Skeleton className="h-12 w-full rounded-xl" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </SkeletonStatus>
  );
}

export function ProfilePageSkeleton() {
  return (
    <SkeletonStatus className="min-h-screen w-full bg-slate-200/85">
      <div className="mx-auto w-full max-w-3xl space-y-6 px-4 py-8 sm:px-6 md:py-10">
        <div className="space-y-2 border-b border-slate-300 pb-6">
          <Skeleton className="h-9 w-56 rounded-lg" />
          <Skeleton className="h-4 w-80 max-w-full rounded-md" />
        </div>

        {/* Avatar Card */}
        <div className="rounded-2xl border border-slate-300/80 bg-white p-6 shadow-sm">
          <div className="flex flex-col items-center gap-6 sm:flex-row">
            <Skeleton className="h-28 w-28 shrink-0 rounded-full" />
            <div className="space-y-2 text-center sm:text-left">
              <Skeleton className="mx-auto h-5 w-32 rounded-md sm:mx-0" />
              <Skeleton className="h-4 w-48 rounded-md" />
            </div>
          </div>
        </div>

        {/* Personal Information Card */}
        <div className="space-y-6 rounded-2xl border border-slate-300/80 bg-white p-6 shadow-sm">
          <Skeleton className="h-6 w-44 rounded-md" />
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
            <div className="space-y-2">
              <Skeleton className="h-4 w-24 rounded-md" />
              <Skeleton className="h-10 w-full rounded-xl" />
            </div>
            <div className="space-y-2">
              <Skeleton className="h-4 w-24 rounded-md" />
              <Skeleton className="h-10 w-full rounded-xl" />
            </div>
          </div>
          <div className="space-y-2">
            <Skeleton className="h-4 w-28 rounded-md" />
            <Skeleton className="h-11 w-full rounded-xl" />
          </div>
        </div>

        {/* Security Card */}
        <div className="space-y-6 rounded-2xl border border-slate-300/80 bg-white p-6 shadow-sm">
          <Skeleton className="h-6 w-28 rounded-md" />
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
            <div className="space-y-2">
              <Skeleton className="h-4 w-32 rounded-md" />
              <Skeleton className="h-10 w-full rounded-xl" />
            </div>
            <div className="space-y-2">
              <Skeleton className="h-4 w-28 rounded-md" />
              <Skeleton className="h-10 w-full rounded-xl" />
            </div>
          </div>
        </div>

        <div className="flex gap-3 border-t border-slate-200 pt-4">
          <Skeleton className="h-10 w-24 rounded-xl" />
          <Skeleton className="h-10 w-36 rounded-xl" />
        </div>
      </div>
    </SkeletonStatus>
  );
}

export function AdminTableSkeleton() {
  return (
    <SkeletonStatus className="w-full">
      <div className="flex items-center justify-between border-b border-slate-200 bg-slate-100/80 px-6 py-4">
        <Skeleton className="h-5 w-20 rounded-md" />
        <Skeleton className="h-6 w-24 rounded-full" />
      </div>
      <div className="divide-y divide-slate-200">
        {Array.from({ length: 5 }).map((_, index) => (
          <div
            key={index}
            className="flex items-center justify-between gap-4 px-6 py-4"
          >
            <div className="flex items-center gap-4">
              <Skeleton className="h-10 w-10 shrink-0 rounded-full" />
              <Skeleton className="h-4 w-36 rounded-md" />
            </div>
            <Skeleton className="hidden h-6 w-20 rounded-md md:block" />
            <Skeleton className="h-8 w-8 rounded-full" />
          </div>
        ))}
      </div>
    </SkeletonStatus>
  );
}

export function ManageAdminPageSkeleton() {
  return (
    <SkeletonStatus className="min-h-screen w-full bg-slate-200/85">
      <div className="mx-auto max-w-5xl space-y-8 px-4 py-8 sm:px-6 md:py-10 lg:px-8">
        <div className="space-y-2 border-b border-slate-300 pb-6">
          <Skeleton className="h-4 w-28 rounded-full" />
          <Skeleton className="h-9 w-64 rounded-lg" />
          <Skeleton className="h-4 w-96 max-w-full rounded-md" />
        </div>

        <div className="flex justify-center">
          <Skeleton className="h-10 w-full max-w-md rounded-xl" />
        </div>

        <div className="overflow-hidden rounded-2xl border border-slate-300/80 bg-white shadow-sm">
          <AdminTableSkeleton />
        </div>
      </div>
    </SkeletonStatus>
  );
}

export function SubmissionsTableSkeleton() {
  return (
    <SkeletonStatus className="min-h-screen w-full bg-slate-200/85">
      <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6 md:py-10 lg:px-8">
        <div className="space-y-2 border-b border-slate-300 pb-6">
          <Skeleton className="h-8 w-72 max-w-full rounded-lg" />
          <Skeleton className="h-4 w-64 max-w-full rounded-md" />
        </div>

        <div className="overflow-hidden rounded-2xl border border-slate-300/80 bg-white shadow-sm">
          <div className="grid grid-cols-4 gap-2 border-b border-slate-200 bg-slate-100 px-4 py-3.5 sm:gap-4">
            <Skeleton className="h-4 w-full max-w-28 rounded-md" />
            <Skeleton className="h-4 w-full max-w-16 rounded-md" />
            <Skeleton className="h-4 w-full max-w-16 rounded-md" />
            <Skeleton className="ml-auto h-4 w-full max-w-16 rounded-md" />
          </div>
          <div className="divide-y divide-slate-200">
            {Array.from({ length: 6 }).map((_, index) => (
              <div
                key={index}
                className="grid grid-cols-4 items-center gap-2 px-4 py-3.5 sm:gap-4"
              >
                <Skeleton className="h-4 w-full max-w-32 rounded-md" />
                <Skeleton className="h-4 w-full max-w-24 rounded-md" />
                <Skeleton className="h-6 w-full max-w-20 rounded-full" />
                <Skeleton className="ml-auto h-4 w-full max-w-20 rounded-md" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </SkeletonStatus>
  );
}

export function AuthCardSkeleton({ compact = false }: { compact?: boolean }) {
  return (
    <SkeletonStatus className="flex min-h-screen items-center justify-center bg-gray-50 p-4">
      <div className="w-full max-w-md space-y-6 rounded-xl border bg-white p-6 shadow-sm sm:p-8">
        <div className="flex flex-col items-center space-y-3 text-center">
          <Skeleton className="h-12 w-12 rounded-full" />
          <Skeleton className="h-7 w-48 rounded-lg" />
          <Skeleton className="h-4 w-64 max-w-full rounded-md" />
        </div>

        {!compact && (
          <div className="space-y-4">
            <div className="space-y-2">
              <Skeleton className="h-4 w-24 rounded-md" />
              <Skeleton className="h-10 w-full rounded-md" />
            </div>
            <div className="space-y-2">
              <Skeleton className="h-4 w-24 rounded-md" />
              <Skeleton className="h-10 w-full rounded-md" />
            </div>
          </div>
        )}

        <Skeleton className="h-10 w-full rounded-md" />
        {!compact && <Skeleton className="mx-auto h-4 w-44 rounded-md" />}
      </div>
    </SkeletonStatus>
  );
}

