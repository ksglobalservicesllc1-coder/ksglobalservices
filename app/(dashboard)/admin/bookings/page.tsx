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
    <div className="p-4 md:p-10 max-w-7xl mx-auto space-y-12 bg-white min-h-screen w-full">
      {/* Dashboard Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between border-b border-slate-100 pb-8 gap-6">
        <div>
          <h1 className="text-4xl font-black text-slate-900 tracking-tight">
            Consultation Manager
          </h1>
          <p className="text-slate-500 mt-2 font-medium">
            Manage your professional schedule and client history.
          </p>
        </div>

        <div className="flex items-center w-fit gap-3 bg-slate-50 p-2 rounded-[1.5rem] border border-slate-100 shadow-sm">
          <div className="px-5 py-2 bg-white rounded-xl border border-slate-200 shadow-sm">
            <p className="text-[10px] font-black uppercase text-blue-600 tracking-wider">
              Upcoming
            </p>
            <p className="text-2xl font-black text-slate-900 leading-none mt-1">
              {totalUpcoming}
            </p>
          </div>
          <div className="px-5 py-2">
            <p className="text-[10px] font-black uppercase text-slate-400 tracking-wider">
              History
            </p>
            <p className="text-2xl font-black text-slate-700 leading-none mt-1">
              {totalPast}
            </p>
          </div>
        </div>
      </div>

      {/* Upcoming Section */}
      <section>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div className="flex items-center gap-2 text-blue-700">
            <Clock className="h-5 w-5" />
            <h2 className="text-xl font-bold tracking-tight uppercase">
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
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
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
      <section className="pt-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div className="flex items-center gap-2 text-slate-400">
            <History className="h-5 w-5" />
            <h2 className="text-xl font-bold tracking-tight uppercase">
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
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 opacity-60 grayscale-[0.4] hover:grayscale-0 hover:opacity-100 transition-all duration-500">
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
        "group relative flex flex-col bg-slate-50/50 border rounded-[2rem] p-6 transition-all duration-500",
        isPast
          ? "border-slate-300"
          : "border-blue-200 hover:bg-white hover:shadow-2xl hover:shadow-blue-500/10 hover:-translate-y-1",
      )}
    >
      {/* 1. Client Identity & Consultation Type Badge */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-4 min-w-0">
          <div
            className={cn(
              "h-12 w-12 shrink-0 rounded-2xl flex items-center justify-center text-lg font-bold shadow-sm",
              isPast ? "bg-slate-200 text-slate-500" : "bg-blue-900 text-white",
            )}
          >
            {booking.user?.name?.charAt(0) || <User className="h-5 w-5" />}
          </div>
          <div className="min-w-0">
            <h3 className="font-bold text-slate-900 text-lg leading-tight truncate">
              {booking.user?.name || "Private Client"}
            </h3>
            <p className="text-sm text-blue-600 font-medium flex items-center gap-1.5 truncate">
              <Mail className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">{booking.user?.email}</span>
            </p>
          </div>
        </div>

        <div
          className={cn(
            "p-2 rounded-xl border shrink-0",
            booking.consultationType === "video"
              ? "bg-blue-50 border-blue-100 text-blue-600"
              : "bg-indigo-50 border-indigo-100 text-indigo-600",
          )}
        >
          {booking.consultationType === "video" ? (
            <Video className="h-4 w-4" />
          ) : (
            <Phone className="h-4 w-4" />
          )}
        </div>
      </div>

      {/* 2. Merged Information Block */}
      <div className="space-y-4 py-6 border-y border-slate-300">
        <div className="flex items-start gap-3">
          <div className="mt-1 p-2 bg-white rounded-lg border border-slate-100 shadow-sm shrink-0">
            <Briefcase
              className={cn(
                "h-4 w-4",
                !isPast ? "text-blue-600" : "text-slate-400",
              )}
            />
          </div>
          <div className="min-w-0">
            <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-0.5">
              Service Provided
            </p>
            <p className="text-sm font-bold text-slate-800 truncate">
              {booking.event?.name || "Professional Consultation"}
            </p>
          </div>
        </div>

        <div className="flex items-start gap-3">
          <div className="mt-1 p-2 bg-white rounded-lg border border-slate-100 shadow-sm shrink-0">
            <Calendar
              className={cn(
                "h-4 w-4",
                !isPast ? "text-blue-600" : "text-slate-400",
              )}
            />
          </div>
          <div className="min-w-0">
            <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-0.5">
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
              className="text-sm font-bold text-slate-800 block"
            />
            <p className="text-xs font-semibold text-slate-500 flex items-center gap-1 mt-0.5">
              <Clock className="h-3 w-3 shrink-0" />
              <FormattedTimeRange
                startTime={booking.startTime}
                endTime={booking.endTime}
                timeZone={timeZone}
              />
            </p>
          </div>
        </div>

        {/* Action Row */}
        {!isPast && (
          <div className="pt-2">
            {booking.consultationType === "video" && booking.zoomStartUrl ? (
              <a
                href={booking.zoomStartUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 w-full py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-2xl text-sm font-bold transition-colors shadow-lg shadow-blue-200"
              >
                <Video className="h-4 w-4" />
                Start Zoom (Host)
                <ExternalLink className="h-3 w-3" />
              </a>
            ) : booking.consultationType === "phone" && booking.phoneNumber ? (
              <a
                href={`tel:${booking.phoneNumber}`}
                className="flex items-center justify-center gap-2 w-full py-3 bg-slate-900 hover:bg-black text-white rounded-2xl text-sm font-bold transition-colors shadow-lg shadow-slate-200"
              >
                <Phone className="h-4 w-4" />
                Call {booking.phoneNumber}
              </a>
            ) : null}
          </div>
        )}

        {/* Updated Status & Revenue Row */}
        <div className="flex items-center justify-between gap-4 pt-2">
          <div className="flex flex-col">
            <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-1.5">
              Booking & Status
            </p>
            <div className="flex flex-wrap gap-2">
              <span
                className={cn(
                  "flex items-center gap-1 px-2.5 py-1 rounded-lg text-[10px] font-black uppercase tracking-tighter border",
                  booking.status === "confirmed"
                    ? "bg-emerald-50 text-emerald-700 border-emerald-100"
                    : "bg-amber-50 text-amber-700 border-amber-100",
                )}
              >
                <ShieldCheck className="h-3 w-3" />
                {booking.status}
              </span>
            </div>
          </div>
          <div className="text-right">
            <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-1.5">
              Revenue
            </p>
            <div className="flex items-center justify-end gap-1">
              <span className="text-xl font-black text-slate-900">
                {price === 0 ? "Free" : `$${price}`}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* 3. Footer Meta */}
      <div className="mt-6 flex items-center justify-center">
        <div className="text-[10px] font-bold text-slate-600 flex items-center gap-2">
          <span className="uppercase tracking-widest">
            Ref: {booking._id.toString().slice(-6)}
          </span>
          {!isPast && <span className="h-1 w-1 bg-slate-300 rounded-full" />}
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
    <div className="flex flex-col items-center justify-center py-24 border-2 border-dashed border-slate-100 rounded-[3rem] bg-slate-50/50">
      <div className="p-5 bg-white rounded-full shadow-sm mb-4">
        <Calendar className="h-10 w-10 text-slate-200" />
      </div>
      <p className="text-slate-400 font-bold text-xs uppercase tracking-[0.2em]">
        {message}
      </p>
    </div>
  );
}
