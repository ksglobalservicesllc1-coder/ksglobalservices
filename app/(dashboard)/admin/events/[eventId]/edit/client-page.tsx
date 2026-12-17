"use client";

import { useRouter } from "next/navigation";
import { EventForm } from "../../../../components/events/EventForm";
import { updateEvent } from "../../../../../actions/eventAction";
import { toast } from "sonner";
import { useState } from "react";
import { EventFormData } from "@/lib/schemas/event.schema";

interface EditEventClientProps {
  initialData: any;
  eventId: string;
}

export function EditEventClient({
  initialData,
  eventId,
}: EditEventClientProps) {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const onSubmit = async (data: EventFormData) => {
    try {
      setIsSubmitting(true);
      await updateEvent(eventId, data);
      toast.success("Event updated successfully");
      router.push("/admin/events");
      router.refresh();
    } catch (error) {
      toast.error("Failed to update event");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen w-full bg-slate-200/85">
      <div className="mx-auto w-full max-w-3xl px-4 py-8 sm:px-6 md:py-10">
        <div className="mb-8 border-b border-slate-300 pb-6">
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-950 sm:text-3xl">
            Edit Service
          </h1>
          <p className="mt-1.5 text-sm font-medium text-slate-700 sm:text-base">
            Update your service settings.
          </p>
        </div>
        <EventForm
          initialData={initialData}
          onSubmit={onSubmit}
          isSubmitting={isSubmitting}
        />
      </div>
    </div>
  );
}
