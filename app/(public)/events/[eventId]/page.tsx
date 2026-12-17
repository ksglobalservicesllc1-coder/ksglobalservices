"use client";

import { use, useEffect, useState, useCallback, useRef } from "react";
import { useRouter } from "next/navigation";
import { Calendar } from "@/components/ui/calendar";
import { getEventById } from "@/app/actions/public/eventActions";
import { getAvailableDates } from "@/app/actions/public/getAvailableDatesActions";
import {
  getAvailableSlots,
  AvailableSlot,
} from "@/app/actions/public/getAvailableSlotsActions";
import {
  Clock,
  CreditCard,
  Calendar as CalendarIcon,
  ArrowLeft,
  ShieldCheck,
  Clock as ClockIcon,
  Video,
  Phone,
  ChevronRight,
  CheckCircle2,
} from "lucide-react";
import Link from "next/link";
import { createBookingCheckout } from "@/app/actions/checkoutBooking";
import { authClient } from "@/lib/auth/auth-client";
import { Skeleton } from "@/components/ui/skeleton";
import { BookingFlowSkeleton } from "@/components/skeletons/PageSkeletons";

interface EventDetailsData {
  _id: string;
  adminId: string;
  name: string;
  description?: string | null;
  price: number;
  isFree?: boolean;
  durationMinutes: number;
  hostRole?: string;
}

interface Props {
  params: Promise<{ eventId: string }>;
}

export default function EventDetails({ params }: Props) {
  const { eventId } = use(params);
  const router = useRouter();
  const requestIdRef = useRef(0);

  // --- Auth & Session ---
  const session = authClient.useSession();
  const currentUser = session.data?.user;

  // --- Core State ---
  const [step, setStep] = useState(1);
  const [event, setEvent] = useState<EventDetailsData | null>(null);
  const [availableDates, setAvailableDates] = useState<Date[]>([]);
  const [selectedDate, setSelectedDate] = useState<Date | undefined>();
  const [availableSlots, setAvailableSlots] = useState<AvailableSlot[]>([]);
  const [selectedSlot, setSelectedSlot] = useState<AvailableSlot | null>(null);

  // --- Form State ---
  const [consultationType, setConsultationType] = useState<"phone" | "video">(
    "phone",
  );
  const [phoneNumber, setPhoneNumber] = useState("");

  // --- Determine UI based on Host Role ---
  const hostIsSuperAdmin = event?.hostRole === "super-admin";

  useEffect(() => {
    if (event) {
      setConsultationType(hostIsSuperAdmin ? "video" : "phone");
    }
  }, [event, hostIsSuperAdmin]);

  // --- UI State ---
  const [loading, setLoading] = useState(true);
  const [slotsLoading, setSlotsLoading] = useState(false);
  const [bookingLoading, setBookingLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // --- Initialization ---
  useEffect(() => {
    async function fetchData() {
      try {
        setLoading(true);
        const res = await getEventById(eventId);
        if (!res.success || !res.data) {
          setError(res.error || "Event not found");
          return;
        }
        setEvent(res.data);

        const dates = await getAvailableDates(
          res.data.adminId,
          undefined,
          undefined,
          1,
        );
        const localDates = dates.map((d) => {
          const [year, month, day] = d.date.split("-").map(Number);
          return new Date(year, month - 1, day);
        });
        setAvailableDates(localDates);
      } catch {
        setError("Failed to load details");
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, [eventId]);

  // --- Fetch Slots Logic ---
  const fetchSlots = useCallback(
    async (date: Date) => {
      if (!event) return;
      const currentRequestId = ++requestIdRef.current;

      try {
        setSlotsLoading(true);
        setSelectedSlot(null);
        const y = date.getFullYear();
        const m = String(date.getMonth() + 1).padStart(2, "0");
        const d = String(date.getDate()).padStart(2, "0");
        const dateString = `${y}-${m}-${d}`;

        const slots = await getAvailableSlots(
          event.adminId,
          event._id,
          dateString,
        );

        if (requestIdRef.current !== currentRequestId) return;

        setAvailableSlots(
          slots.map((s) => ({
            ...s,
            startTime: new Date(s.startTime),
            endTime: new Date(s.endTime),
          })),
        );
      } catch {
        if (requestIdRef.current === currentRequestId) {
          setAvailableSlots([]);
        }
      } finally {
        if (requestIdRef.current === currentRequestId) {
          setSlotsLoading(false);
        }
      }
    },
    [event],
  );

  useEffect(() => {
    if (selectedDate) fetchSlots(selectedDate);
  }, [selectedDate, fetchSlots]);

  // --- Submission ---
  const handleFinalBooking = async () => {
    if (!selectedSlot || !event) return;

    if (!currentUser) {
      router.push(
        `/auth/sign-in?callbackUrl=${encodeURIComponent(`/events/${eventId}`)}`,
      );
      return;
    }

    if (consultationType === "video" && !hostIsSuperAdmin) {
      setError("Video consultations are not available for this professional.");
      return;
    }

    if (consultationType === "phone" && !phoneNumber.trim()) {
      setError("Please provide a phone number for the call.");
      return;
    }

    try {
      setBookingLoading(true);
      setError(null);
      const res = await createBookingCheckout({
        eventId: event._id,
        adminId: event.adminId,
        startTime: selectedSlot.startTime,
        endTime: selectedSlot.endTime,
        consultationType,
        phoneNumber:
          consultationType === "phone" ? phoneNumber.trim() : undefined,
      });
      if (res?.isFree) {
        window.location.href = `${window.location.origin}/booking/success?id=${res.bookingId}`;
      } else if (res?.checkoutUrl) {
        window.location.href = res.checkoutUrl;
      }
    } catch (err: unknown) {
      const message =
        err instanceof Error
          ? err.message
          : "Payment initialization failed. Please try again.";
      setError(message);
    } finally {
      setBookingLoading(false);
    }
  };

  if (loading) {
    return <BookingFlowSkeleton />;
  }

  if (!event) {
    return (
      <div className="min-h-screen bg-slate-50/50 flex flex-col items-center justify-center px-6 text-center">
        <p className="text-lg font-semibold text-slate-800 mb-4">
          {error || "Consultation service not found."}
        </p>
        <Link
          href="/#hero"
          className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-blue-700 text-white font-semibold hover:bg-blue-800 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Specialists
        </Link>
      </div>
    );
  }

  const isFree = event?.isFree ?? event?.price === 0;

  return (
    <div className="min-h-screen bg-slate-50/50 pb-20">
      <nav className="max-w-7xl mx-auto px-4 sm:px-6 py-4 sm:py-6">
        <Link
          href={`/events/admin/${event.adminId}`}
          className="inline-flex items-center text-sm font-medium text-slate-500 hover:text-blue-600 transition-all group"
        >
          <ArrowLeft className="w-4 h-4 mr-2 group-hover:-translate-x-1 transition-transform" />
          Back to Services
        </Link>
      </nav>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8">
        {/* Left Side: Summary Card */}
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-white rounded-3xl p-5 sm:p-8 shadow-sm border border-slate-200">
            <span className="px-3 py-1 bg-blue-50 text-blue-700 rounded-full text-[10px] font-bold uppercase tracking-widest border border-blue-100">
              Booking Consultation
            </span>
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 mt-4 mb-6">
              {event.name}
            </h1>

            <div className="space-y-3 mb-8">
              <div className="flex justify-between p-3 rounded-2xl bg-slate-100 border border-slate-200/80 text-sm">
                <span className="flex items-center gap-2 text-slate-600">
                  <Clock className="w-4 h-4" /> Duration
                </span>
                <span className="font-bold text-slate-900">
                  {event.durationMinutes}m
                </span>
              </div>
              <div className="flex justify-between p-3 rounded-2xl bg-slate-100 border border-slate-200/80 text-sm">
                <span className="flex items-center gap-2 text-slate-600">
                  <CreditCard className="w-4 h-4" /> Price
                </span>
                <span className="font-bold text-slate-900">
                  {isFree ? (
                    <span className="text-emerald-600">Free</span>
                  ) : (
                    `$${event.price}`
                  )}
                </span>
              </div>
            </div>

            <div className="pt-6 border-t border-slate-100">
              <div className="flex gap-3">
                <div className="p-2 bg-green-50 rounded-lg shrink-0 self-start">
                  <ShieldCheck className="w-4 h-4 text-green-600" />
                </div>
                <p className="text-xs text-slate-500 leading-relaxed">
                  Your information is encrypted and PCI compliant. Secure
                  consultation guaranteed.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Right Side: Multi-Step Flow */}
        <div className="lg:col-span-8">
          <div className="bg-white rounded-3xl border border-slate-200 shadow-sm md:min-h-[600px] flex flex-col">
            {/* Step Header */}
            <div className="p-5 sm:p-8 border-b border-slate-100 flex justify-between items-center gap-3">
              <h2 className="text-lg sm:text-xl font-bold text-slate-900 flex items-center gap-2.5 sm:gap-3 min-w-0">
                <div className="p-2 bg-blue-600 rounded-xl text-white shrink-0">
                  {step === 1 ? (
                    <CalendarIcon className="w-5 h-5" />
                  ) : (
                    <CheckCircle2 className="w-5 h-5" />
                  )}
                </div>
                {step === 1 ? "Select Date & Time" : "Consultation Details"}
              </h2>
              <div className="flex gap-1 shrink-0">
                <div
                  className={`h-1.5 w-8 rounded-full ${step >= 1 ? "bg-blue-600" : "bg-slate-200"}`}
                />
                <div
                  className={`h-1.5 w-8 rounded-full ${step === 2 ? "bg-blue-600" : "bg-slate-200"}`}
                />
              </div>
            </div>

            <div className="p-4 sm:p-8 flex-1">
              {step === 1 ? (
                <div className="flex flex-col md:flex-row gap-6 md:gap-10 animate-in fade-in duration-500">
                  <div className="flex-1 flex justify-center md:block">
                    <Calendar
                      mode="single"
                      selected={selectedDate}
                      onSelect={setSelectedDate}
                      disabled={(date) =>
                        !availableDates.some(
                          (d) => d.toDateString() === date.toDateString(),
                        ) || date < new Date(new Date().setHours(0, 0, 0, 0))
                      }
                      className="rounded-2xl border border-slate-100 p-3 sm:p-4 bg-slate-50/50 max-w-full"
                    />
                  </div>

                  <div className="flex-1 space-y-6">
                    {selectedDate ? (
                      <>
                        <h3 className="font-bold text-sm flex items-center gap-2">
                          <ClockIcon className="w-4 h-4 text-blue-600" />{" "}
                          Available Slots
                        </h3>
                        {slotsLoading ? (
                          <div className="grid grid-cols-2 gap-3">
                            {Array.from({ length: 6 }).map((_, i) => (
                              <Skeleton key={i} className="h-12 rounded-xl" />
                            ))}
                          </div>
                        ) : availableSlots.length === 0 ? (
                          <p className="text-sm text-slate-500">
                            No available time slots for this date.
                          </p>
                        ) : (
                          <div className="grid grid-cols-2 gap-3">
                            {availableSlots.map((slot, i) => {
                              const isSelected =
                                selectedSlot?.startTime.getTime() ===
                                slot.startTime.getTime();
                              return (
                                <button
                                  type="button"
                                  aria-pressed={isSelected}
                                  key={i}
                                  onClick={() => setSelectedSlot(slot)}
                                  className={`p-3 min-h-[44px] rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                                    isSelected
                                      ? "bg-blue-600 border-blue-600 text-white shadow-md scale-105"
                                      : "bg-slate-100 border-slate-200/80 text-slate-700 hover:bg-blue-50 hover:border-blue-300 hover:text-blue-700"
                                  }`}
                                >
                                  {slot.startTime.toLocaleTimeString([], {
                                    hour: "2-digit",
                                    minute: "2-digit",
                                  })}
                                </button>
                              );
                            })}
                          </div>
                        )}
                        {selectedSlot && (
                          <button
                            type="button"
                            onClick={() => setStep(2)}
                            className="w-full py-4 bg-blue-700 text-white rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-blue-800 transition-all active:scale-95 shadow-lg shadow-blue-100 cursor-pointer"
                          >
                            Next Step <ChevronRight className="w-4 h-4" />
                          </button>
                        )}
                      </>
                    ) : (
                      <div className="h-full flex flex-col items-center justify-center text-center p-8 bg-slate-100 rounded-3xl border border-dashed border-slate-300">
                        <CalendarIcon className="w-8 h-8 text-slate-400 mb-2" />
                        <p className="text-sm text-slate-600">
                          Please pick a date to see available time slots.
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                <div className="max-w-xl mx-auto animate-in slide-in-from-right-8 duration-500">
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="mb-6 text-sm text-slate-400 flex items-center gap-2 hover:text-blue-600 cursor-pointer"
                  >
                    <ArrowLeft className="w-4 h-4" /> Change time
                  </button>

                  <h3 className="text-2xl font-bold text-slate-900 mb-2">
                    How should we connect?
                  </h3>
                  <p className="text-slate-500 mb-8">
                    Select your preferred method for the consultation.
                  </p>

                  {/* Consultation Selection Grid */}
                  <div
                    className={`grid gap-4 mb-8 ${hostIsSuperAdmin ? "grid-cols-1 sm:grid-cols-2" : "md:grid-cols-2 grid-cols-1"}`}
                  >
                    {hostIsSuperAdmin && (
                      <button
                        type="button"
                        aria-pressed={consultationType === "video"}
                        onClick={() => {
                          setConsultationType("video");
                          setError(null);
                        }}
                        className={`p-4 sm:p-6 rounded-3xl border-2 text-left transition-all cursor-pointer ${
                          consultationType === "video"
                            ? "border-blue-600 bg-blue-50/50"
                            : "border-slate-100 hover:border-blue-200"
                        }`}
                      >
                        <Video
                          className={`w-8 h-8 mb-4 ${
                            consultationType === "video"
                              ? "text-blue-600"
                              : "text-slate-300"
                          }`}
                        />
                        <p className="font-bold text-slate-900">Video Call</p>
                        <p className="text-xs text-slate-500 mt-1">
                          Join via a secure Zoom link.
                        </p>
                      </button>
                    )}

                    <button
                      type="button"
                      aria-pressed={consultationType === "phone"}
                      onClick={() => {
                        setConsultationType("phone");
                        setError(null);
                      }}
                      className={`p-6 rounded-3xl border-2 text-left transition-all cursor-pointer ${
                        consultationType === "phone"
                          ? "border-blue-600 bg-blue-50/50"
                          : "border-slate-100 hover:border-blue-200"
                      }`}
                    >
                      <Phone
                        className={`w-8 h-8 mb-4 ${
                          consultationType === "phone"
                            ? "text-blue-600"
                            : "text-slate-300"
                        }`}
                      />
                      <p className="font-bold text-slate-900">Phone Call</p>
                      <p className="text-xs text-slate-500 mt-1">
                        We will call your number.
                      </p>
                    </button>
                  </div>

                  {consultationType === "phone" && (
                    <div className="mb-8 animate-in fade-in slide-in-from-top-4">
                      <label className="block text-sm font-bold text-slate-700 mb-2">
                        Your Phone Number
                      </label>
                      <input
                        type="tel"
                        required
                        placeholder="Enter your phone number"
                        value={phoneNumber}
                        onChange={(e) => setPhoneNumber(e.target.value)}
                        className="w-full p-4 rounded-2xl border border-slate-200 focus:ring-4 focus:ring-blue-50 outline-none transition-all"
                      />
                    </div>
                  )}

                  {error && (
                    <p className="text-red-500 text-sm mb-4 font-medium">
                      {error}
                    </p>
                  )}

                  <button
                    type="button"
                    onClick={handleFinalBooking}
                    disabled={bookingLoading}
                    className="w-full px-4 py-4 sm:py-5 bg-blue-700 text-white rounded-2xl font-bold text-base md:text-lg flex items-center justify-center gap-3 hover:bg-blue-800 transition-all shadow-xl shadow-blue-100 disabled:opacity-50 cursor-pointer"
                  >
                    {bookingLoading
                      ? "Processing..."
                      : isFree
                        ? "Confirm Free Booking"
                        : `Complete Booking — $${event.price}`}
                    {!isFree && <CreditCard className="w-5 h-5" />}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
