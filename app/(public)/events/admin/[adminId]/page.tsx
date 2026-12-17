import type { Metadata } from "next";
import { getEventsByAdmin } from "@/app/actions/public/eventActions";
import { Calendar, Clock, ArrowRight, Briefcase } from "lucide-react";
import Link from "next/link";
import { verifyUser } from "@/lib/auth/check-auth";

export const metadata: Metadata = {
  title: "Consultations | KS Global Services",
  robots: { index: false, follow: false },
};

interface AdminDetailsProps {
  params: Promise<{
    adminId: string;
  }>;
}

export default async function AdminDetails({ params }: AdminDetailsProps) {
  const [{ adminId }] = await Promise.all([params, verifyUser()]);
  const response = await getEventsByAdmin(adminId);
  const events = response.success ? response.data : [];

  return (
    <div className="bg-white min-h-screen">
      <section className="relative block px-4 sm:px-6 py-10 md:py-20 md:px-10 border-t border-b border-gray-100 bg-gray-50/50">
        {/* Header Section */}
        <div className="relative mx-auto max-w-5xl text-center mb-12 sm:mb-16">
          <h1 className="block w-full bg-linear-to-b from-gray-900 to-gray-600 bg-clip-text font-bold text-transparent text-2xl sm:text-5xl">
            PROFESSIONAL{" "}
            <span className="bg-linear-to-b from-blue-900 to-blue-600 bg-clip-text text-transparent">
              CONSULTATIONS
            </span>
          </h1>
          <p className="mx-auto my-4 w-full max-w-xl text-center font-medium leading-relaxed tracking-wide text-gray-500">
            Select a service below to begin your journey with KS Global
            Services. We offer tailored solutions designed for your specific
            needs.
          </p>
        </div>

        {/* Events Grid */}
        <div className="relative z-10 mx-auto grid max-w-7xl grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {events.length > 0 ? (
            events.map((event) => {
              const isFree = event.isFree ?? event.price === 0;
              return (
                <div
                  key={event._id}
                  className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs transition-all duration-200 hover:border-blue-200 hover:shadow-md hover:shadow-slate-900/5 sm:p-8"
                >
                  <div>
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-blue-100 bg-blue-50/80 text-blue-700">
                        <Briefcase className="size-5" />
                      </div>

                      {isFree ? (
                        <span className="shrink-0 rounded-md border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
                          Free
                        </span>
                      ) : (
                        <span className="shrink-0 text-xl font-semibold tabular-nums text-slate-900">
                          ${event.price}
                        </span>
                      )}
                    </div>

                    <h2 className="mt-5 text-lg font-semibold leading-snug tracking-tight text-slate-900 sm:text-xl">
                      {event.name}
                    </h2>

                    <div className="mt-2.5 flex items-center gap-1.5 text-sm font-medium text-slate-500">
                      <Clock className="size-4 text-slate-400" />
                      <span>{event.durationMinutes} minutes</span>
                    </div>

                    <p className="mt-4 text-[15px] leading-relaxed text-slate-600 line-clamp-4">
                      {event.description ||
                        "Expert professional guidance tailored to your requirements."}
                    </p>
                  </div>

                  <div className="mt-7 border-t border-slate-100 pt-5">
                    <Link
                      href={`/events/${event._id}`}
                      className="group/btn inline-flex w-full items-center justify-center gap-2 rounded-xl bg-blue-700 px-5 py-3 text-sm font-semibold text-white transition-colors duration-200 hover:bg-blue-800"
                    >
                      Schedule Consultation
                      <ArrowRight className="size-4 transition-transform duration-200 group-hover/btn:translate-x-0.5" />
                    </Link>
                  </div>
                </div>
              );
            })
          ) : (
            <div className="col-span-full text-center px-6 py-14 sm:py-20 bg-white rounded-2xl border-2 border-dashed border-slate-200">
              <Calendar className="w-12 h-12 text-slate-300 mx-auto mb-4" />
              <p className="text-slate-500 font-medium">
                No active consultation dates available at this time for this
                expert professional.
              </p>
            </div>
          )}
        </div>

        {/* Decorative Background Elements */}
        <div
          className="absolute bottom-0 left-0 z-0 h-1/3 w-full opacity-10 pointer-events-none"
          style={{
            backgroundImage:
              "linear-gradient(to right top, #2563eb 0%, transparent 50%)",
          }}
        />
        <div
          className="absolute top-0 right-0 z-0 h-1/3 w-full opacity-10 pointer-events-none"
          style={{
            backgroundImage:
              "linear-gradient(to left bottom, #64748b 0%, transparent 50%)",
          }}
        />
      </section>
    </div>
  );
}
