"use client";

import { useState } from "react";
import { Edit2, Trash2, Power, PowerOff, Plus, Clock, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { TimeSlotForm } from "./TimeSlotForm";

interface TimeSlot {
  _id?: string;
  startTime: string;
  endTime: string;
  isEnabled: boolean;
}

interface DayScheduleGridProps {
  dayOfWeek: string;
  timeSlots: TimeSlot[];
  onAddSlot: (
    timeSlot: Omit<TimeSlot, "isEnabled"> & { isEnabled: boolean },
  ) => Promise<boolean>;
  onUpdateSlot: (
    slotIdOrIndex: string | number,
    timeSlot: TimeSlot,
  ) => Promise<boolean>;
  onRemoveSlot: (slotIdOrIndex: string | number) => Promise<void>;
  onToggleSlot: (
    slotIdOrIndex: string | number,
    isEnabled: boolean,
  ) => Promise<void>;
  isLoading: boolean;
}

export function DayScheduleGrid({
  dayOfWeek,
  timeSlots,
  onAddSlot,
  onUpdateSlot,
  onRemoveSlot,
  onToggleSlot,
  isLoading,
}: DayScheduleGridProps) {
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingSlot, setEditingSlot] = useState<{
    targetKey: string | number;
    slot: TimeSlot;
  } | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<string | number | null>(
    null,
  );

  const handleAddSlot = async (data: TimeSlot) => {
    const slotData = {
      startTime: data.startTime,
      endTime: data.endTime,
      isEnabled: data.isEnabled !== undefined ? data.isEnabled : true,
    };
    const success = await onAddSlot(slotData);
    if (success !== false) {
      setShowAddForm(false);
    }
    return success;
  };

  const handleUpdateSlot = async (data: TimeSlot) => {
    if (editingSlot) {
      const success = await onUpdateSlot(editingSlot.targetKey, data);
      if (success !== false) {
        setEditingSlot(null);
      }
      return success;
    }
    return false;
  };

  const handleDelete = async () => {
    if (deleteTarget !== null) {
      await onRemoveSlot(deleteTarget);
      setDeleteTarget(null);
    }
  };

  const formatTimeRange = (start: string, end: string) => {
    return `${start} - ${end}`;
  };

  return (
    <Card className="h-full rounded-2xl border border-slate-300 bg-white shadow-sm">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 border-b border-slate-200 pb-4">
        <CardTitle className="text-lg font-bold text-slate-950">
          {dayOfWeek}
        </CardTitle>
        <Button
          size="sm"
          onClick={() => setShowAddForm(true)}
          disabled={isLoading}
          variant="outline"
          className="cursor-pointer rounded-xl border-slate-300 bg-white font-semibold text-slate-900 hover:bg-slate-100"
        >
          <Plus className="mr-1 h-4 w-4" />
          Add Slot
        </Button>
      </CardHeader>
      <CardContent className="flex flex-1 flex-col pt-4">
        {timeSlots.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50/70 py-6 text-center text-slate-500">
            <Clock className="mb-2 h-8 w-8 text-slate-400" />
            <p className="text-sm font-semibold text-slate-700">
              No time slots added
            </p>
            <p className="mt-0.5 text-xs text-slate-500">
              Click &quot;Add Slot&quot; to set your availability
            </p>
          </div>
        ) : (
          <div className="space-y-2.5">
            {timeSlots.map((slot, index) => {
              const targetKey = slot._id ?? index;
              return (
                <div
                  key={targetKey}
                  className={`flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-300/70 bg-slate-100 p-3 ${
                    !slot.isEnabled ? "opacity-70" : ""
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`text-sm font-bold text-slate-950 ${!slot.isEnabled ? "line-through text-slate-500" : ""}`}
                      >
                        {formatTimeRange(slot.startTime, slot.endTime)}
                      </span>
                      {slot.isEnabled ? (
                        <Badge className="border-0 bg-emerald-50 text-[11px] font-semibold text-emerald-700 ring-1 ring-inset ring-emerald-200/80">
                          Active
                        </Badge>
                      ) : (
                        <Badge
                          variant="secondary"
                          className="bg-slate-200/80 text-[11px] font-semibold text-slate-700"
                        >
                          Disabled
                        </Badge>
                      )}
                    </div>
                  </div>
                  <div className="flex shrink-0 space-x-0.5">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => onToggleSlot(targetKey, !slot.isEnabled)}
                      disabled={isLoading}
                      title={slot.isEnabled ? "Disable" : "Enable"}
                      className="cursor-pointer text-slate-600 hover:bg-white hover:text-slate-950"
                    >
                      {slot.isEnabled ? (
                        <PowerOff className="h-4 w-4" />
                      ) : (
                        <Power className="h-4 w-4" />
                      )}
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setEditingSlot({ targetKey, slot })}
                      disabled={isLoading}
                      title="Edit"
                      className="cursor-pointer text-slate-600 hover:bg-white hover:text-blue-700"
                    >
                      <Edit2 className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setDeleteTarget(targetKey)}
                      disabled={isLoading}
                      title="Remove"
                      className="cursor-pointer text-red-600 hover:bg-red-50 hover:text-red-700"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </CardContent>

      {/* Add Time Slot Dialog */}
      {showAddForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 overflow-y-auto">
          <div className="w-full max-w-md max-h-[90vh] overflow-y-auto">
            <div className="rounded-2xl border border-slate-300 bg-white shadow-xl">
              <div className="flex items-center justify-between gap-2 border-b border-slate-200 p-4">
                <h3 className="min-w-0 truncate text-base font-bold text-slate-950 sm:text-lg">
                  Add Time Slot - {dayOfWeek}
                </h3>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowAddForm(false)}
                  disabled={isLoading}
                  className="shrink-0 cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
              <div className="p-3 sm:p-4">
                <TimeSlotForm
                  onSubmit={handleAddSlot}
                  onCancel={() => setShowAddForm(false)}
                  isLoading={isLoading}
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Edit Time Slot Dialog */}
      {editingSlot && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 overflow-y-auto">
          <div className="w-full max-w-md max-h-[90vh] overflow-y-auto">
            <div className="rounded-2xl border border-slate-300 bg-white shadow-xl">
              <div className="flex items-center justify-between gap-2 border-b border-slate-200 p-4">
                <h3 className="min-w-0 truncate text-base font-bold text-slate-950 sm:text-lg">
                  Edit Time Slot - {dayOfWeek}
                </h3>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setEditingSlot(null)}
                  disabled={isLoading}
                  className="shrink-0 cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
              <div className="p-3 sm:p-4">
                <TimeSlotForm
                  initialData={editingSlot.slot}
                  onSubmit={handleUpdateSlot}
                  onCancel={() => setEditingSlot(null)}
                  isLoading={isLoading}
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      <AlertDialog
        open={deleteTarget !== null}
        onOpenChange={() => setDeleteTarget(null)}
      >
        <AlertDialogContent className="rounded-2xl">
          <AlertDialogHeader>
            <AlertDialogTitle>Remove Time Slot</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to remove this time slot? This action cannot
              be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="cursor-pointer rounded-xl">
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="cursor-pointer rounded-xl bg-red-600 hover:bg-red-700"
            >
              Remove
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Card>
  );
}
