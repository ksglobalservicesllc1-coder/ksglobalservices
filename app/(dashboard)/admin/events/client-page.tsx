"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Briefcase, Plus } from "lucide-react";
import { EventCard } from "../../components/events/EventCard";
import { deleteEvent } from "../../../actions/eventAction";
import { toast } from "sonner";

export interface EventItem {
  _id: string;
  name: string;
  description?: string;
  isFree?: boolean;
  price: number;
  durationMinutes: number;
  bufferMinutes?: number;
  minimumNoticeMinutes?: number;
  isActive: boolean;
}

interface EventsClientProps {
  initialEvents: EventItem[];
}

export function EventsClient({ initialEvents }: EventsClientProps) {
  const router = useRouter();
  const [deletedIds, setDeletedIds] = useState<string[]>([]);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const events = initialEvents.filter((e) => !deletedIds.includes(e._id));
  const activeCount = events.filter((e) => e.isActive).length;

  const handleDelete = async (id: string) => {
    try {
      setDeletingId(id);
      await deleteEvent(id);
      setDeletedIds((prev) => [...prev, id]);
      toast.success("Event deleted successfully");
      router.refresh();
    } catch {
      toast.error("Failed to delete event");
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="min-h-screen w-full bg-slate-200/85">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 md:py-10 lg:px-8">
        <div className="mb-8 flex flex-col justify-between gap-4 border-b border-slate-300 pb-6 sm:flex-row sm:items-end">
          <div>
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                Services
              </h1>
              {events.length > 0 && (
                <span className="inline-flex items-center rounded-full border border-slate-200 bg-white px-2.5 py-0.5 text-xs font-medium text-slate-600">
                  {events.length} total · {activeCount} active
                </span>
              )}
            </div>
            <p className="mt-1.5 text-sm text-slate-700 sm:text-base">
              Create and manage the consultation services available for booking.
            </p>
          </div>

          <Button
            className="h-10 cursor-pointer rounded-xl bg-blue-700 px-4 text-sm font-semibold text-white shadow-2xs hover:bg-blue-800"
            onClick={() => router.push("/admin/events/new")}
          >
            <Plus className="size-4" />
            New Service
          </Button>
        </div>

        {events.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-700 ring-1 ring-inset ring-blue-100">
              <Briefcase className="size-6" />
            </div>
            <h3 className="text-lg font-semibold text-slate-900">
              No services yet
            </h3>
            <p className="mx-auto mt-1.5 max-w-sm text-sm text-slate-500">
              Create your first consultation service to start accepting client
              bookings.
            </p>
            <Button
              className="mt-6 h-10 cursor-pointer rounded-xl bg-blue-700 px-5 text-sm font-semibold text-white hover:bg-blue-800"
              onClick={() => router.push("/admin/events/new")}
            >
              <Plus className="size-4" />
              Create Service
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {events.map((event) => (
              <EventCard
                key={event._id}
                event={event}
                onDelete={handleDelete}
                isDeleting={deletingId === event._id}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
