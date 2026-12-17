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
    <div className="p-4 md:p-10 max-w-7xl mx-auto space-y-10 bg-white min-h-screen w-full">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-end justify-between border-b border-slate-100 pb-8 gap-6">
        <div>
          <h1 className="text-4xl font-black text-slate-900 tracking-tight">
            {isAdmin ? "Admin Overview" : "My Schedule"}
          </h1>
          <p className="text-slate-500 mt-2 font-medium">
            {isAdmin
              ? `You have ${adminUpcomingCount} upcoming sessions to manage.`
              : `Welcome back, ${user.name}. View your upcoming consultations below.`}
          </p>
        </div>

        <Link
          href={isAdmin ? "/admin/bookings" : "/client/bookings"}
          className="group flex w-fit items-center gap-3 bg-blue-700 hover:bg-blue-800 text-white px-6 py-3 rounded-2xl font-bold transition-all shadow-xl shadow-slate-200"
        >
          View Full Schedule
          <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
        </Link>
      </div>

      {/* Main Table Section */}
      <section className="bg-white">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2 text-slate-900">
            <LayoutDashboard className="h-5 w-5 text-blue-600" />
            <h2 className="text-xl font-bold tracking-tight">
              {isAdmin ? "Priority Sessions" : "Upcoming Sessions"}
            </h2>
          </div>
        </div>

        {displayBookings.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 border-2 border-dashed border-slate-100 rounded-[2rem] bg-slate-50/50">
            <Calendar className="h-10 w-10 text-slate-200 mb-4" />
            <p className="text-slate-400 font-bold text-xs uppercase tracking-widest">
              No sessions scheduled.
            </p>
          </div>
        ) : (
          <div className="overflow-hidden rounded-[2rem] border border-slate-100 bg-white shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead className="hidden md:table-header-group bg-slate-50/50 border-b border-slate-100">
                  <tr>
                    <th className="px-6 py-4 text-[10px] font-black uppercase text-slate-400 tracking-widest">
                      Participant
                    </th>
                    <th className="px-6 py-4 text-[10px] font-black uppercase text-slate-400 tracking-widest">
                      Service
                    </th>
                    <th className="px-6 py-4 text-[10px] font-black uppercase text-slate-400 tracking-widest">
                      Schedule
                    </th>
                    <th className="px-6 py-4 text-[10px] font-black uppercase text-slate-400 tracking-widest">
                      Type
                    </th>
                    <th className="px-6 py-4 text-right text-[10px] font-black uppercase text-slate-400 tracking-widest">
                      Action
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-300">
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
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="p-8 bg-blue-50/50 rounded-[2.5rem] border border-blue-100 flex items-center justify-between">
            <div>
              <p className="text-[10px] font-black uppercase text-blue-400 tracking-widest">
                Total Active
              </p>
              <p className="text-4xl font-black text-slate-900 mt-1">
                {adminUpcomingCount}
              </p>
            </div>
            <Clock className="h-10 w-10 text-blue-600 opacity-20" />
          </div>
          <div className="p-8 bg-emerald-50/50 rounded-[2.5rem] border border-emerald-100 flex items-center justify-between">
            <div>
              <p className="text-[10px] font-black uppercase text-emerald-400 tracking-widest">
                Lifetime Completed
              </p>
              <p className="text-4xl font-black text-slate-900 mt-1">
                {totalPastCount}
              </p>
            </div>
            <ShieldCheck className="h-10 w-10 text-emerald-600 opacity-20" />
          </div>
        </div>
      )}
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
    <tr className="group flex flex-col md:table-row hover:bg-slate-50/50 transition-colors">
      {/* Participant */}
      <td className="px-6 py-4">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 shrink-0 rounded-xl bg-slate-900 text-white flex items-center justify-center font-bold text-sm">
            {displayName.charAt(0)}
          </div>
          <div className="flex flex-col">
            <span className="text-sm font-bold text-slate-900">
              {displayName}
            </span>
            <span className="text-[10px] font-medium text-slate-400 md:hidden uppercase tracking-tighter">
              {isAdmin ? "Client" : "Consultant"}
            </span>
          </div>
        </div>
      </td>

      {/* Service */}
      <td className="px-6 py-4">
        <div className="flex items-center gap-2 text-slate-600">
          <Briefcase className="h-3.5 w-3.5" />
          <span className="text-sm font-medium truncate max-w-[150px]">
            {booking.event?.name || booking.eventId?.name || "Consultation"}
          </span>
        </div>
      </td>

      {/* Schedule */}
      <td className="px-6 py-4">
        <div className="flex flex-col">
          <FormattedDate
            value={booking.startTime}
            timeZone={timeZone}
            className="text-sm font-bold text-slate-800"
          />
          <FormattedTimeRange
            startTime={booking.startTime}
            timeZone={timeZone}
            className="text-xs text-slate-500 font-medium"
          />
        </div>
      </td>

      {/* Type Badge */}
      <td className="px-6 py-4">
        <div
          className={cn(
            "inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wide",
            booking.consultationType === "video"
              ? "bg-blue-100 text-blue-700"
              : "bg-indigo-100 text-indigo-700",
          )}
        >
          {booking.consultationType === "video" ? (
            <Video className="h-3 w-3" />
          ) : (
            <Phone className="h-3 w-3" />
          )}
          {booking.consultationType}
        </div>
      </td>

      {/* Action */}
      <td className="px-6 py-4 text-right">
        {booking.consultationType === "video" ? (
          actionUrl ? (
            <a
              href={actionUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition-all"
            >
              Join <ExternalLink className="h-3 w-3" />
            </a>
          ) : (
            <span className="text-xs font-medium text-slate-400">Pending</span>
          )
        ) : (
          <span className="text-sm font-bold text-slate-900">
            {booking.phoneNumber || "N/A"}
          </span>
        )}
      </td>
    </tr>
  );
}
