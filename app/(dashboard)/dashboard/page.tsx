import { fetchBookingByUserIdAction } from "@/app/actions/fetchBookingByUserId";
import { fetchBookingByAdminIdAction } from "@/app/actions/fetchBookingByAdminId";
import { getAdminTimezoneById } from "@/app/actions/timezoneAction";
import { verifyUser } from "@/lib/auth/check-auth";
import { cn } from "@/lib/utils";
import Link from "next/link";
import {
  Calendar,
  Clock,
  Briefcase,
  Video,
  Phone,
  ExternalLink,
  ShieldCheck,
  LayoutDashboard,
  ArrowRight,
} from "lucide-react";
import {
  FormattedDate,
  FormattedTimeRange,
} from "@/components/FormattedBookingDateTime";

interface DashboardBookingItem {
  _id: string;
  startTime: string;
  endTime: string;
  consultationType: "phone" | "video";
  phoneNumber?: string;
  zoomStartUrl?: string;
  zoomJoinUrl?: string;
  user?: { name?: string } | null;
  adminId?: { name?: string } | null;
  event?: { name?: string } | null;
  eventId?: { name?: string } | null;
}

export default async function HomeDashboard() {
  const user = await verifyUser();
  const isAdmin = user.role === "admin" || user.role === "super-admin";

  let displayBookings: DashboardBookingItem[] = [];
  let totalPastCount = 0;
  let adminUpcomingCount = 0;
  let adminTimezone: string | undefined;

  if (isAdmin) {
    const [adminBookings, resolvedTz] = await Promise.all([
      fetchBookingByAdminIdAction(1, 3),
      getAdminTimezoneById(user.id),
    ]);
    displayBookings = adminBookings.upcoming.slice(0, 3);
    adminUpcomingCount = adminBookings.totalUpcoming;
    totalPastCount = adminBookings.totalPast;
    adminTimezone = resolvedTz;
  } else {
    const userBookings = await fetchBookingByUserIdAction();
    displayBookings = userBookings.upcoming.slice(0, 3);
  }

  return (
    <div className="min-h-screen w-full bg-slate-200/85">
      <div className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6 md:py-10 lg:px-8">
        {/* Header Section */}
        <div className="flex flex-col justify-between gap-4 border-b border-slate-300 pb-6 sm:flex-row sm:items-end">
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight text-slate-950 sm:text-3xl">
              {isAdmin ? "Admin Overview" : "My Schedule"}
            </h1>
            <p className="mt-1.5 text-sm font-medium text-slate-700 sm:text-base">
              {isAdmin
                ? `You have ${adminUpcomingCount} upcoming sessions to manage.`
                : `Welcome back, ${user.name}. View your upcoming consultations below.`}
            </p>
          </div>

          <Link
            href={isAdmin ? "/admin/bookings" : "/client/bookings"}
            className="group inline-flex w-fit items-center gap-2.5 rounded-xl bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white shadow-2xs transition-colors hover:bg-blue-800"
          >
            View Full Schedule
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
          </Link>
        </div>

        {/* Main Table Section */}
        <section>
          <div className="mb-4 flex items-center gap-2 text-slate-950">
            <LayoutDashboard className="h-5 w-5 text-blue-700" />
            <h2 className="text-lg font-extrabold tracking-tight">
              {isAdmin ? "Priority Sessions" : "Upcoming Sessions"}
            </h2>
          </div>

          {displayBookings.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white px-4 py-16 text-center">
              <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-slate-100 text-slate-400">
                <Calendar className="h-6 w-6" />
              </div>
              <p className="text-xs font-bold uppercase tracking-widest text-slate-500">
                No sessions scheduled.
              </p>
            </div>
          ) : (
            <div className="overflow-hidden rounded-2xl border border-slate-300 bg-white shadow-sm">
              <div className="overflow-x-auto">
                <table className="block w-full border-collapse text-left md:table">
                  <thead className="hidden border-b border-slate-300/80 bg-slate-200/55 md:table-header-group">
                    <tr>
                      <th className="px-6 py-3.5 text-xs font-bold uppercase tracking-wider text-slate-700">
                        Participant
                      </th>
                      <th className="px-6 py-3.5 text-xs font-bold uppercase tracking-wider text-slate-700">
                        Service
                      </th>
                      <th className="px-6 py-3.5 text-xs font-bold uppercase tracking-wider text-slate-700">
                        Schedule
                      </th>
                      <th className="px-6 py-3.5 text-xs font-bold uppercase tracking-wider text-slate-700">
                        Type
                      </th>
                      <th className="px-6 py-3.5 text-right text-xs font-bold uppercase tracking-wider text-slate-700">
                        Action
                      </th>
                    </tr>
                  </thead>
                  <tbody className="block divide-y divide-slate-200 md:table-row-group">
                    {displayBookings.map((booking) => (
                      <BookingRow
                        key={booking._id}
                        booking={booking}
                        isAdmin={isAdmin}
                        timeZone={adminTimezone}
                      />
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </section>

        {/* Admin Stats */}
        {isAdmin && (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <div className="flex items-center justify-between rounded-2xl border border-slate-300 bg-white p-6 shadow-sm">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-slate-600">
                  Total Active
                </p>
                <p className="mt-1.5 text-3xl font-extrabold tabular-nums text-slate-950">
                  {adminUpcomingCount}
                </p>
              </div>
              <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-blue-200 bg-blue-50 text-blue-700">
                <Clock className="h-6 w-6" />
              </div>
            </div>

            <div className="flex items-center justify-between rounded-2xl border border-slate-300 bg-white p-6 shadow-sm">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-slate-600">
                  Lifetime Completed
                </p>
                <p className="mt-1.5 text-3xl font-extrabold tabular-nums text-slate-950">
                  {totalPastCount}
                </p>
              </div>
              <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-emerald-200 bg-emerald-50 text-emerald-700">
                <ShieldCheck className="h-6 w-6" />
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function BookingRow({
  booking,
  isAdmin,
  timeZone,
}: {
  booking: DashboardBookingItem;
  isAdmin: boolean;
  timeZone?: string;
}) {
  const displayName = isAdmin
    ? booking.user?.name || "Private Client"
    : booking.adminId?.name || "Consultant";

  const actionUrl = isAdmin ? booking.zoomStartUrl : booking.zoomJoinUrl;

  return (
    <tr className="group flex flex-col transition-colors hover:bg-slate-50 md:table-row">
      {/* Participant */}
      <td className="px-4 pt-4 pb-1.5 md:px-6 md:py-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-900 text-sm font-bold text-white">
            {displayName.charAt(0)}
          </div>
          <div className="flex min-w-0 flex-col">
            <span className="truncate text-sm font-bold text-slate-950">
              {displayName}
            </span>
            <span className="text-[10px] font-bold uppercase tracking-tighter text-slate-500 md:hidden">
              {isAdmin ? "Client" : "Consultant"}
            </span>
          </div>
        </div>
      </td>

      {/* Service */}
      <td className="px-4 py-1.5 md:px-6 md:py-4">
        <div className="flex items-center gap-2 text-slate-700">
          <Briefcase className="h-4 w-4 shrink-0 text-slate-500" />
          <span className="min-w-0 flex-1 truncate text-sm font-semibold text-slate-900 md:max-w-[180px]">
            {booking.event?.name || booking.eventId?.name || "Consultation"}
          </span>
        </div>
      </td>

      {/* Schedule */}
      <td className="px-4 py-1.5 md:px-6 md:py-4">
        <div className="flex flex-col">
          <FormattedDate
            value={booking.startTime}
            timeZone={timeZone}
            className="text-sm font-bold text-slate-900"
          />
          <FormattedTimeRange
            startTime={booking.startTime}
            timeZone={timeZone}
            className="text-xs font-medium text-slate-600"
          />
        </div>
      </td>

      {/* Type Badge */}
      <td className="px-4 py-1.5 md:px-6 md:py-4">
        <div
          className={cn(
            "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-bold uppercase tracking-wide",
            booking.consultationType === "video"
              ? "border-blue-200 bg-blue-50 text-blue-700"
              : "border-indigo-200 bg-indigo-50 text-indigo-700",
          )}
        >
          {booking.consultationType === "video" ? (
            <Video className="h-3.5 w-3.5" />
          ) : (
            <Phone className="h-3.5 w-3.5" />
          )}
          {booking.consultationType}
        </div>
      </td>

      {/* Action */}
      <td className="px-4 pt-2 pb-4 text-left md:px-6 md:py-4 md:text-right">
        {booking.consultationType === "video" ? (
          actionUrl ? (
            <a
              href={actionUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-blue-700 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-blue-800 md:w-auto"
            >
              Join <ExternalLink className="h-3.5 w-3.5" />
            </a>
          ) : (
            <span className="text-xs font-semibold text-slate-500">
              Pending
            </span>
          )
        ) : (
          <span className="text-sm font-bold text-slate-950">
            {booking.phoneNumber || "N/A"}
          </span>
        )}
      </td>
    </tr>
  );
}
