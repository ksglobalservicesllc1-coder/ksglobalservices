import {
  fetchBookingByAdminIdAction,
  AdminBookingItem,
} from "@/app/actions/fetchBookingByAdminId";
import { getAdminTimezone } from "@/app/actions/timezoneAction";
import { cn } from "@/lib/utils";
import {
  Calendar,
  Clock,
  History,
  ShieldCheck,
  Mail,
  User,
  Briefcase,
  Video,
  Phone,
  ExternalLink,
} from "lucide-react";
import {
  FormattedDate,
  FormattedTimeRange,
} from "@/components/FormattedBookingDateTime";
import { Pagination } from "@/components/ui/pagination";

export default async function AdminBookings({
  searchParams,
}: {
  searchParams: Promise<{
    page?: string;
    limit?: string;
    upcomingPage?: string;
    upcomingLimit?: string;
  }>;
}) {
  const params = await searchParams;
  const pastPage = params.page;
  const pastLimit = params.limit ?? 6;
  const upcomingPage = params.upcomingPage;
  const upcomingLimit = params.upcomingLimit ?? 6;

  const [
    {
      upcoming,
      past,
      totalPast,
      totalUpcoming,
      upcomingPagination,
      pastPagination,
    },
    adminTimezone,
  ] = await Promise.all([
    fetchBookingByAdminIdAction({
      pastPage,
      pastLimit,
      upcomingPage,
      upcomingLimit,
    }),
    getAdminTimezone(),
  ]);

  return (
    <div className="min-h-screen w-full bg-slate-200/85">
      <div className="mx-auto max-w-7xl space-y-10 px-4 py-8 sm:px-6 md:py-10 lg:px-8">
        {/* Dashboard Header */}
        <div className="flex flex-col justify-between gap-6 border-b border-slate-300 pb-6 md:flex-row md:items-end">
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight text-slate-950 sm:text-3xl">
              Consultation Manager
            </h1>
            <p className="mt-1.5 text-sm font-medium text-slate-700 sm:text-base">
              Manage your professional schedule and client history.
            </p>
          </div>

          <div className="flex w-fit items-center gap-2 rounded-2xl border border-slate-300 bg-white p-1.5 shadow-sm">
            <div className="rounded-xl bg-blue-50 px-4 py-2 border border-blue-200/80">
              <p className="text-[10px] font-bold uppercase tracking-wider text-blue-700">
                Upcoming
              </p>
              <p className="mt-0.5 text-xl font-extrabold leading-none tabular-nums text-slate-950">
                {totalUpcoming}
              </p>
            </div>
            <div className="rounded-xl px-4 py-2">
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                History
              </p>
              <p className="mt-0.5 text-xl font-extrabold leading-none tabular-nums text-slate-800">
                {totalPast}
              </p>
            </div>
          </div>
        </div>

        {/* Upcoming Section */}
        <section>
          <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div className="flex items-center gap-2 text-slate-950">
              <Clock className="h-5 w-5 text-blue-700" />
              <h2 className="text-lg font-extrabold tracking-tight uppercase">
                Scheduled Sessions
              </h2>
            </div>

            <Pagination
              page={upcomingPagination.page}
              totalPages={upcomingPagination.totalPages}
              totalItems={upcomingPagination.totalItems}
              limit={upcomingPagination.limit}
              pageParamName="upcomingPage"
              limitParamName="upcomingLimit"
              showItemCount={false}
              className="w-auto py-0"
            />
          </div>

          {upcoming.length === 0 ? (
            <EmptyState message="No upcoming sessions found." />
          ) : (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {upcoming.map((booking) => (
                <BookingCard
                  key={booking._id}
                  booking={booking}
                  isPast={false}
                  timeZone={adminTimezone}
                />
              ))}
            </div>
          )}
        </section>

        {/* History Section */}
        <section className="pt-2">
          <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div className="flex items-center gap-2 text-slate-700">
              <History className="h-5 w-5 text-slate-500" />
              <h2 className="text-lg font-extrabold tracking-tight uppercase">
                Completed History
              </h2>
            </div>

            <Pagination
              page={pastPagination.page}
              totalPages={pastPagination.totalPages}
              totalItems={pastPagination.totalItems}
              limit={pastPagination.limit}
              pageParamName="page"
              limitParamName="limit"
              showItemCount={false}
              className="w-auto py-0"
            />
          </div>

          {past.length === 0 ? (
            <EmptyState message="Your history is currently empty." />
          ) : (
            <div className="grid grid-cols-1 gap-6 opacity-85 transition-opacity duration-300 hover:opacity-100 md:grid-cols-2 lg:grid-cols-3">
              {past.map((booking) => (
                <BookingCard
                  key={booking._id}
                  booking={booking}
                  isPast={true}
                  timeZone={adminTimezone}
                />
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

function BookingCard({
  booking,
  isPast,
  timeZone,
}: {
  booking: AdminBookingItem;
  isPast: boolean;
  timeZone: string;
}) {
  const price = booking.event?.price ?? 0;

  return (
    <div
      className={cn(
        "flex h-full flex-col justify-between rounded-2xl border p-4 shadow-sm transition-all duration-200 sm:p-6",
        isPast
          ? "border-slate-300 bg-slate-50/90"
          : "border-slate-300 bg-white hover:border-blue-300 hover:shadow-md hover:shadow-slate-900/5",
      )}
    >
      <div>
        {/* Client Identity & Consultation Type Badge */}
        <div className="mb-5 flex items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3.5">
            <div
              className={cn(
                "flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-base font-bold shadow-2xs",
                isPast
                  ? "bg-slate-200 text-slate-700"
                  : "bg-blue-900 text-white",
              )}
            >
              {booking.user?.name?.charAt(0) || <User className="h-5 w-5" />}
            </div>
            <div className="min-w-0">
              <h3 className="truncate text-base font-bold leading-tight text-slate-950">
                {booking.user?.name || "Private Client"}
              </h3>
              <p className="mt-0.5 flex items-center gap-1.5 truncate text-xs font-medium text-blue-700">
                <Mail className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate">{booking.user?.email}</span>
              </p>
            </div>
          </div>

          <div
            className={cn(
              "shrink-0 rounded-xl border p-2",
              booking.consultationType === "video"
                ? "border-blue-200 bg-blue-50 text-blue-700"
                : "border-indigo-200 bg-indigo-50 text-indigo-700",
            )}
          >
            {booking.consultationType === "video" ? (
              <Video className="h-4 w-4" />
            ) : (
              <Phone className="h-4 w-4" />
            )}
          </div>
        </div>

        {/* Info Box */}
        <div className="space-y-3.5 rounded-xl border border-slate-300/70 bg-slate-100 p-3 sm:p-4">
          <div className="flex items-start gap-3">
            <div className="mt-0.5 shrink-0 rounded-lg border border-slate-200 bg-white p-1.5">
              <Briefcase
                className={cn(
                  "h-4 w-4",
                  !isPast ? "text-blue-700" : "text-slate-500",
                )}
              />
            </div>
            <div className="min-w-0">
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                Service Provided
              </p>
              <p className="truncate text-sm font-bold text-slate-950">
                {booking.event?.name || "Professional Consultation"}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <div className="mt-0.5 shrink-0 rounded-lg border border-slate-200 bg-white p-1.5">
              <Calendar
                className={cn(
                  "h-4 w-4",
                  !isPast ? "text-blue-700" : "text-slate-500",
                )}
              />
            </div>
            <div className="min-w-0">
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                Scheduled Date
              </p>
              <FormattedDate
                value={booking.startTime}
                timeZone={timeZone}
                options={{
                  weekday: "short",
                  month: "long",
                  day: "numeric",
                  year: "numeric",
                }}
                className="block text-sm font-bold text-slate-950"
              />
              <p className="mt-0.5 flex items-center gap-1 text-xs font-semibold text-slate-700">
                <Clock className="h-3 w-3 shrink-0 text-slate-500" />
                <FormattedTimeRange
                  startTime={booking.startTime}
                  endTime={booking.endTime}
                  timeZone={timeZone}
                />
              </p>
            </div>
          </div>
        </div>

        {/* Status & Revenue Row */}
        <div className="mt-4 flex items-center justify-between gap-4">
          <span
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide",
              booking.status === "confirmed"
                ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                : "border-amber-200 bg-amber-50 text-amber-700",
            )}
          >
            <ShieldCheck className="h-3.5 w-3.5" />
            {booking.status}
          </span>

          <span className="text-lg font-extrabold tabular-nums text-slate-950">
            {price === 0 ? "Free" : `$${price}`}
          </span>
        </div>
      </div>

      {/* Action & Footer */}
      <div className="mt-5 space-y-3 border-t border-slate-200/80 pt-4">
        {!isPast &&
          (booking.consultationType === "video" && booking.zoomStartUrl ? (
            <a
              href={booking.zoomStartUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-800"
            >
              <Video className="h-4 w-4 shrink-0" />
              Start Zoom (Host)
              <ExternalLink className="h-3.5 w-3.5 shrink-0" />
            </a>
          ) : booking.consultationType === "phone" && booking.phoneNumber ? (
            <a
              href={`tel:${booking.phoneNumber}`}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-slate-950"
            >
              <Phone className="h-4 w-4 shrink-0" />
              Call {booking.phoneNumber}
            </a>
          ) : null)}

        <div className="flex flex-wrap items-center justify-center gap-2 text-center text-[11px] font-semibold text-slate-600">
          <span className="uppercase tracking-wider">
            Ref: {booking._id.toString().slice(-6)}
          </span>
          {!isPast && <span className="h-1 w-1 rounded-full bg-slate-300" />}
          {!isPast && (
            <span>
              Recorded{" "}
              <FormattedDate value={booking.createdAt} timeZone={timeZone} />
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

function EmptyState({ message }: { message: string }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white px-4 py-16 text-center">
      <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-slate-100 text-slate-400">
        <Calendar className="h-6 w-6" />
      </div>
      <p className="text-xs font-bold uppercase tracking-widest text-slate-500">
        {message}
      </p>
    </div>
  );
}
