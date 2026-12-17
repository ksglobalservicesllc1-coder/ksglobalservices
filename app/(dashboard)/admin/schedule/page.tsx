"use client";

import { useState, useEffect } from "react";
import { toast } from "sonner";
import { SchedulePageSkeleton } from "@/components/skeletons/PageSkeletons";

import { DayScheduleGrid } from "@/app/(dashboard)/components/schedule/DayScheduleGrid";
import {
  getAdminSchedules,
  addTimeSlot,
  removeTimeSlot,
  updateTimeSlot,
  toggleTimeSlotStatus,
} from "@/app/actions/scheduleAction";
import { DAYS_OF_WEEK } from "@/lib/constants/days_of_week";
import { TimezoneForm } from "../../components/timezone/TimezoneForm";

interface TimeSlot {
  _id?: string;
  startTime: string;
  endTime: string;
  isEnabled: boolean;
}

interface Schedule {
  _id: string;
  dayOfWeek: string;
  timeSlots: TimeSlot[];
}

export default function SchedulePage() {
  const [schedules, setSchedules] = useState<Map<string, Schedule>>(new Map());
  const [isLoading, setIsLoading] = useState(false);

  const loadSchedules = async () => {
    setIsLoading(true);
    try {
      const result = await getAdminSchedules();
      if (result.success && result.data) {
        const scheduleMap = new Map<string, Schedule>();

        result.data.forEach((schedule: Schedule) => {
          const timeSlots = Array.isArray(schedule.timeSlots)
            ? schedule.timeSlots
            : [];

          scheduleMap.set(schedule.dayOfWeek, {
            _id: schedule._id,
            dayOfWeek: schedule.dayOfWeek,
            timeSlots: timeSlots.map((slot) => ({
              _id: slot._id,
              startTime: slot.startTime,
              endTime: slot.endTime,
              isEnabled: slot.isEnabled ?? true,
            })),
          });
        });

        setSchedules(scheduleMap);
      } else {
        toast.error(result.error || "Failed to load schedules");
      }
    } catch (error) {
      console.error("Error loading schedules:", error);
      toast.error("An unexpected error occurred");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadSchedules();
  }, []);

  const handleAddSlot = async (
    dayOfWeek: string,
    timeSlot: TimeSlot,
  ): Promise<boolean> => {
    setIsLoading(true);
    try {
      const result = await addTimeSlot(dayOfWeek, timeSlot);
      if (result.success) {
        toast.success("Time slot added successfully");
        await loadSchedules();
        return true;
      } else {
        toast.error(result.error || "Failed to add time slot");
        return false;
      }
    } catch (error) {
      console.error("Error adding slot:", error);
      toast.error("An unexpected error occurred");
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  const handleUpdateSlot = async (
    dayOfWeek: string,
    slotIdOrIndex: string | number,
    timeSlot: TimeSlot,
  ): Promise<boolean> => {
    setIsLoading(true);
    try {
      const result = await updateTimeSlot(dayOfWeek, slotIdOrIndex, timeSlot);
      if (result.success) {
        toast.success("Time slot updated successfully");
        await loadSchedules();
        return true;
      } else {
        toast.error(result.error || "Failed to update time slot");
        return false;
      }
    } catch (error) {
      console.error("Error updating slot:", error);
      toast.error("An unexpected error occurred");
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  const handleRemoveSlot = async (
    dayOfWeek: string,
    slotIdOrIndex: string | number,
  ) => {
    setIsLoading(true);
    try {
      const result = await removeTimeSlot(dayOfWeek, slotIdOrIndex);
      if (result.success) {
        toast.success("Time slot removed successfully");
        await loadSchedules();
      } else {
        toast.error(result.error || "Failed to remove time slot");
      }
    } catch (error) {
      console.error("Error removing slot:", error);
      toast.error("An unexpected error occurred");
    } finally {
      setIsLoading(false);
    }
  };

  const handleToggleSlot = async (
    dayOfWeek: string,
    slotIdOrIndex: string | number,
    isEnabled: boolean,
  ) => {
    setIsLoading(true);
    try {
      const result = await toggleTimeSlotStatus(
        dayOfWeek,
        slotIdOrIndex,
        isEnabled,
      );
      if (result.success) {
        toast.success(
          `Time slot ${isEnabled ? "enabled" : "disabled"} successfully`,
        );
        await loadSchedules();
      } else {
        toast.error(result.error || "Failed to toggle time slot");
      }
    } catch (error) {
      console.error("Error toggling slot:", error);
      toast.error("An unexpected error occurred");
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading && schedules.size === 0) {
    return <SchedulePageSkeleton />;
  }

  return (
    <div className="min-h-screen w-full bg-slate-200/85">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 md:py-10 lg:px-8">
        <div className="mb-8 flex flex-col justify-between gap-4 border-b border-slate-300 pb-6 sm:flex-row sm:items-end">
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight text-slate-950 sm:text-3xl">
              Schedule Management
            </h1>
            <p className="mt-1.5 text-sm font-medium text-slate-700 sm:text-base">
              Manage your availability by adding multiple time slots for each
              day.
            </p>
          </div>
          <TimezoneForm />
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {DAYS_OF_WEEK.map((day) => {
            const schedule = schedules.get(day);
            const timeSlots = schedule?.timeSlots || [];

            return (
              <DayScheduleGrid
                key={day}
                dayOfWeek={day}
                timeSlots={timeSlots}
                onAddSlot={(slot) => handleAddSlot(day, slot)}
                onUpdateSlot={(slotIdOrIndex, slot) =>
                  handleUpdateSlot(day, slotIdOrIndex, slot)
                }
                onRemoveSlot={(slotIdOrIndex) =>
                  handleRemoveSlot(day, slotIdOrIndex)
                }
                onToggleSlot={(slotIdOrIndex, isEnabled) =>
                  handleToggleSlot(day, slotIdOrIndex, isEnabled)
                }
                isLoading={isLoading}
              />
            );
          })}
        </div>
      </div>
    </div>
  );
}
