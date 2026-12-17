"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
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
    <div className="container mx-auto py-10 px-4 sm:px-6 lg:px-8 bg-blue-100">
      <div className="flex flex-wrap justify-between items-center gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold">Services</h1>
          <p className="text-muted-foreground mt-2">
            Manage your service types
          </p>
        </div>
        <Button
          className="bg-blue-600 hover:bg-blue-700 cursor-pointer"
          onClick={() => router.push("/admin/events/new")}
        >
          <Plus className="h-4 w-4 mr-1" />
          New Service
        </Button>
      </div>

      {events.length === 0 ? (
        <div className="text-center py-20 border-2 border-dashed rounded-lg">
          <h3 className="text-lg font-semibold mb-2">No services yet</h3>
          <p className="text-muted-foreground mb-6">
            Create your first service to start accepting bookings
          </p>
          <Button
            className="bg-blue-600 hover:bg-blue-700 cursor-pointer"
            onClick={() => router.push("/admin/events/new")}
          >
            <Plus className="h-4 w-4 mr-1" />
            Create Service
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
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
  );
}
