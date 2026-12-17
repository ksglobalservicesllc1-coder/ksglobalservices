import fetchAllBookingsAdminsAction from "@/app/actions/fetchAllBookingsAdminsAction";
import {
  Calendar,
  User,
  ShieldCheck,
  Briefcase,
  DollarSign,
  Search,
} from "lucide-react";
import { Pagination } from "@/components/ui/pagination";
import { DEFAULT_TIMEZONE } from "@/lib/constants/time-zones";

export default async function AllBookingsPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string; limit?: string }>;
}) {
  const params = await searchParams;

  const { items, page, limit, totalPages, totalItems } =
    await fetchAllBookingsAdminsAction(params.page, params.limit ?? 10);

  return (
    <div className="min-h-screen w-full bg-slate-200/85">
      <div className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6 md:py-10 lg:px-8">
        {/* Header Section */}
        <div className="flex flex-col justify-between gap-4 border-b border-slate-300 pb-6 md:flex-row md:items-end">
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight text-slate-950 sm:text-3xl">
              Platform Audit
            </h1>
            <p className="mt-1.5 text-sm font-medium text-slate-700 sm:text-base">
              Monitoring all transactions and bookings across the ecosystem.
            </p>
          </div>

          <div className="flex items-center self-start gap-2 rounded-2xl border border-slate-300 bg-white px-4 py-2 shadow-sm md:self-auto">
            <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
            <span className="whitespace-nowrap text-sm font-bold text-slate-800">
              {totalItems} Total Records
            </span>
          </div>
        </div>

        {items.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white px-4 py-20 text-center">
            <Search className="mb-4 h-10 w-10 text-slate-300" />
            <p className="text-xs font-bold uppercase tracking-widest text-slate-500">
              No system bookings found
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {/* Desktop Table Header */}
            <div className="hidden grid-cols-12 px-6 py-2 text-xs font-bold uppercase tracking-wider text-slate-700 lg:grid">
              <div className="col-span-3">Service & Details</div>
              <div className="col-span-3">Client (User)</div>
              <div className="col-span-3">Expert (Admin)</div>
              <div className="col-span-2 text-center">Amount</div>
              <div className="col-span-1 text-right">Date</div>
            </div>

            {/* Booking Rows */}
            <div className="grid grid-cols-1 gap-3.5">
              {items.map((booking) => (
                <div
                  key={booking._id}
                  className="grid grid-cols-1 items-center gap-4 rounded-2xl border border-slate-300 bg-white p-5 shadow-sm transition-all duration-200 hover:border-blue-300 hover:shadow-md hover:shadow-slate-900/5 lg:grid-cols-12 lg:px-6 lg:py-4"
                >
                  {/* Service Info */}
                  <div className="flex min-w-0 items-center gap-3.5 lg:col-span-3">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-blue-200 bg-blue-50 text-blue-700">
                      <Briefcase className="h-5 w-5" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-bold text-slate-950">
                        {booking.event?.name || "Standard Session"}
                      </p>
                      <p className="text-[11px] font-bold uppercase tracking-tight text-slate-500">
                        ID: {booking._id.slice(-8)}
                      </p>
                    </div>
                  </div>

                  {/* Client Info */}
                  <div className="flex min-w-0 items-center gap-3 lg:col-span-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full border border-slate-200 bg-slate-100 text-slate-600">
                      <User className="h-4 w-4" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-[10px] font-bold uppercase text-blue-700 lg:hidden">
                        Client
                      </p>
                      <p className="truncate text-sm font-bold text-slate-900">
                        {booking.user?.name || "Unknown"}
                      </p>
                      <p className="truncate text-xs font-medium text-slate-600">
                        {booking.user?.email}
                      </p>
                    </div>
                  </div>

                  {/* Admin Info */}
                  <div className="flex min-w-0 items-center gap-3 lg:col-span-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-slate-900 text-white">
                      <ShieldCheck className="h-4 w-4" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-[10px] font-bold uppercase text-slate-500 lg:hidden">
                        Expert
                      </p>
                      <p className="truncate text-sm font-bold text-slate-900">
                        {booking.admin?.name || "Staff"}
                      </p>
                      <p className="truncate text-xs font-medium text-blue-700">
                        {booking.admin?.email}
                      </p>
                    </div>
                  </div>

                  {/* Price */}
                  <div className="flex items-center gap-2 border-y border-slate-100 py-3 lg:col-span-2 lg:justify-center lg:border-none lg:py-0">
                    <p className="text-xs font-bold uppercase text-slate-500 lg:hidden">
                      Fee:
                    </p>
                    <div className="flex items-center gap-1 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-1 text-emerald-700">
                      {booking.paymentStatus === "free" ||
                      (booking.event?.price ?? 0) === 0 ? (
                        <span className="text-sm font-extrabold">Free</span>
                      ) : (
                        <>
                          <DollarSign className="h-3.5 w-3.5" />
                          <span className="text-sm font-extrabold tabular-nums">
                            {booking.event?.price || 0}
                          </span>
                        </>
                      )}
                    </div>
                  </div>

                  {/* Date */}
                  <div className="flex items-center justify-between lg:col-span-1 lg:flex-col lg:items-end">
                    <p className="flex items-center gap-1 text-xs font-bold uppercase text-slate-500 lg:hidden">
                      <Calendar className="h-3.5 w-3.5" /> Booked On
                    </p>
                    <div className="text-right">
                      <p className="text-sm font-bold text-slate-900">
                        {new Date(booking.createdAt).toLocaleDateString(
                          "en-US",
                          {
                            month: "short",
                            day: "numeric",
                            timeZone: DEFAULT_TIMEZONE,
                          },
                        )}
                      </p>
                      <p className="text-[11px] font-bold uppercase text-slate-500">
                        {new Date(booking.createdAt).toLocaleDateString(
                          "en-US",
                          {
                            year: "numeric",
                            timeZone: DEFAULT_TIMEZONE,
                          },
                        )}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="pt-4">
              <Pagination
                page={page}
                totalPages={totalPages}
                totalItems={totalItems}
                limit={limit}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
