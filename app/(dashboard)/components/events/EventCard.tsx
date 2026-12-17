"use client";

import { Button } from "@/components/ui/button";
import { Calendar, Clock, Edit, Trash2, AlertCircle } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

interface EventCardProps {
  event: {
    _id: string;
    name: string;
    description?: string;
    isFree?: boolean;
    price: number;
    durationMinutes: number;
    bufferMinutes?: number;
    minimumNoticeMinutes?: number;
    isActive: boolean;
  };
  onDelete: (id: string) => Promise<void>;
  isDeleting: boolean;
}

function formatPrice(price: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: Number.isInteger(price) ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(price);
}

export function EventCard({ event, onDelete, isDeleting }: EventCardProps) {
  const handleDelete = async () => {
    await onDelete(event._id);
  };

  const isFree = event.isFree ?? event.price === 0;

  return (
    <div
      className={cn(
        "flex h-full flex-col justify-between rounded-2xl border border-slate-300 bg-white p-6 shadow-sm transition-all duration-200 hover:border-blue-300 hover:shadow-md hover:shadow-slate-900/5",
        !event.isActive && "bg-slate-50/90 opacity-85"
      )}
    >
      <div>
        {/* Top Status & Price Row */}
        <div className="flex items-center justify-between gap-3">
          {event.isActive ? (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700 ring-1 ring-inset ring-emerald-200/80">
              <span className="size-1.5 rounded-full bg-emerald-500" />
              Active
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600 ring-1 ring-inset ring-slate-200">
              <span className="size-1.5 rounded-full bg-slate-400" />
              Inactive
            </span>
          )}

          {isFree ? (
            <span className="rounded-md border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
              Free
            </span>
          ) : (
            <span className="text-xl font-semibold tabular-nums text-slate-900">
              {formatPrice(event.price)}
            </span>
          )}
        </div>

        {/* Title & Description */}
        <h3 className="mt-4 break-words text-lg font-semibold leading-snug tracking-tight text-slate-900">
          {event.name}
        </h3>
        {event.description && (
          <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-slate-700">
            {event.description}
          </p>
        )}

        {/* Metadata Box */}
        <div className="mt-5 space-y-2 rounded-xl border border-slate-300/70 bg-slate-100 p-3.5 text-sm">
          <div className="flex items-center justify-between gap-2">
            <span className="flex items-center gap-2 text-slate-700">
              <Clock className="size-4 text-slate-600" />
              Duration
            </span>
            <span className="font-semibold text-slate-900">
              {event.durationMinutes} min
            </span>
          </div>

          {event.bufferMinutes ? (
            <div className="flex items-center justify-between gap-2">
              <span className="flex items-center gap-2 text-slate-700">
                <Calendar className="size-4 text-slate-600" />
                Buffer
              </span>
              <span className="font-semibold text-slate-900">
                {event.bufferMinutes} min
              </span>
            </div>
          ) : null}

          {event.minimumNoticeMinutes ? (
            <div className="flex items-center justify-between gap-2">
              <span className="flex items-center gap-2 text-slate-700">
                <AlertCircle className="size-4 text-slate-600" />
                Min notice
              </span>
              <span className="font-semibold text-slate-900">
                {event.minimumNoticeMinutes} min
              </span>
            </div>
          ) : null}
        </div>
      </div>

      {/* Footer Actions */}
      <div className="mt-6 flex items-center gap-2.5 border-t border-slate-200/80 pt-4">
        <Button
          asChild
          variant="outline"
          className="flex-1 cursor-pointer rounded-xl border-slate-300 bg-white text-sm font-medium text-slate-900 hover:border-blue-300 hover:bg-blue-50/70 hover:text-blue-700"
        >
          <Link href={`/admin/events/${event._id}/edit`}>
            <Edit className="size-4" />
            Edit
          </Link>
        </Button>

        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button
              type="button"
              variant="outline"
              size="icon"
              disabled={isDeleting}
              aria-label={`Delete ${event.name}`}
              className="h-9 w-9 shrink-0 cursor-pointer rounded-xl border-slate-300 text-slate-600 hover:border-red-300 hover:bg-red-50 hover:text-red-600"
            >
              <Trash2 className="size-4" />
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent className="rounded-2xl">
            <AlertDialogHeader>
              <AlertDialogTitle>Delete service?</AlertDialogTitle>
              <AlertDialogDescription>
                This action cannot be undone. This will permanently delete the
                service &quot;{event.name}&quot;.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel className="cursor-pointer rounded-xl">
                Cancel
              </AlertDialogCancel>
              <AlertDialogAction
                className="cursor-pointer rounded-xl bg-red-600 hover:bg-red-700"
                onClick={handleDelete}
              >
                {isDeleting ? "Deleting..." : "Delete"}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </div>
  );
}
