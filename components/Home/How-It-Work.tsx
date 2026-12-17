"use client";

import React, { useRef, MouseEvent, TouchEvent } from "react";
import { cn } from "@/lib/utils";
import {
  CalendarClock,
  CreditCard,
  CheckCircle2,
  UserCheck,
} from "lucide-react";

const steps = [
  {
    number: "01",
    title: "Select an expert",
    description: "Select the expert who will guide you through the process.",
    icon: <UserCheck />,
  },
  {
    number: "02",
    title: "Choose a time",
    description:
      "Select a convenient slot from our real-time calendar for your expert consultation.",
    icon: <CalendarClock />,
  },
  {
    number: "03",
    title: "Make payment",
    description:
      "Finalize your booking with our transparent, secure, and straightforward checkout.",
    icon: <CreditCard />,
  },
  {
    number: "04",
    title: "Receive confirmation",
    description:
      " You'll receive a confirmation email once your booking is complete.",
    icon: <CheckCircle2 />,
  },
];

export default function HowItWorks() {
  const glowRef = useRef<HTMLDivElement>(null);

  const updateGlow = (x: number, y: number, visible: boolean) => {
    const el = glowRef.current;
    if (!el) return;
    el.style.transform = `translate3d(${x - 300}px, ${y - 300}px, 0)`;
    el.style.opacity = visible ? "1" : "0";
  };

  const handleMouseMove = (e: MouseEvent) => {
    const rect = e.currentTarget.getBoundingClientRect();
    updateGlow(e.clientX - rect.left, e.clientY - rect.top, true);
  };

  const handleTouchMove = (e: TouchEvent) => {
    const touch = e.touches[0];
    if (!touch) return;
    const rect = e.currentTarget.getBoundingClientRect();
    updateGlow(touch.clientX - rect.left, touch.clientY - rect.top, true);
  };

  const hideGlow = () => {
    if (glowRef.current) {
      glowRef.current.style.opacity = "0";
    }
  };

  return (
    <section
      className="relative border-b border-slate-200/90 bg-white py-14 sm:py-20 md:py-32 px-4 sm:px-6 overflow-hidden"
      onMouseMove={handleMouseMove}
      onTouchMove={handleTouchMove}
      onMouseLeave={hideGlow}
      onTouchEnd={hideGlow}
    >
      {/* Dynamic Background Glow */}
      <div
        ref={glowRef}
        className="pointer-events-none absolute left-0 top-0 transition-opacity duration-500 z-0"
        style={{
          width: "600px",
          height: "600px",
          background:
            "radial-gradient(circle, rgba(29, 78, 216, 0.15) 0%, transparent 70%)",
          opacity: 0,
        }}
      />

      <div className="max-w-7xl mx-auto flex flex-col lg:flex-row gap-10 lg:gap-16 lg:items-start relative z-10">
        {/* Left Side: Sticky Header */}
        <div className="lg:w-1/3 lg:sticky lg:top-32">
          <span className="text-blue-600 font-bold uppercase tracking-[0.2em] text-xs mb-4 block animate-in fade-in slide-in-from-left-4 duration-700">
            The Process
          </span>
          <h2 className="bg-gradient-to-b from-slate-900 to-slate-600 bg-clip-text font-bold text-transparent text-4xl md:text-5xl tracking-tight leading-[1.1] mb-6 animate-in fade-in slide-in-from-left-6 duration-1000">
            HOW IT WORKS
          </h2>
          <p className="text-slate-600 font-medium text-lg leading-relaxed max-w-sm animate-in fade-in slide-in-from-left-8 duration-1000">
            Simple steps to expert support. Follow our streamlined process to
            get started with your professional services today.
          </p>
        </div>

        {/* Right Side: Animated Cards */}
        <div className="lg:w-2/3 grid grid-cols-1 md:grid-cols-2 gap-6">
          {steps.map((step, index) => (
            <div
              key={index}
              style={{ animationDelay: `${index * 150}ms` }}
              className={cn(
                "group relative flex flex-col p-6 sm:p-10 rounded-3xl sm:rounded-[2.5rem] border border-blue-200/80 bg-blue-100/65 backdrop-blur-sm transition-all duration-700 ease-[cubic-bezier(0.23,1,0.32,1)]",
                "hover:border-blue-300 hover:bg-white hover:shadow-2xl hover:shadow-blue-900/10 hover:-translate-y-3 animate-in fade-in slide-in-from-bottom-10 fill-mode-both",
              )}
            >
              {/* Top Row: Number and Icon */}
              <div className="flex items-center justify-between mb-6 sm:mb-10">
                <span className="text-5xl font-black text-blue-300/80 transition-colors duration-700 group-hover:text-blue-200 italic select-none">
                  {step.number}
                </span>
                <div className="h-14 w-14 rounded-2xl bg-white border border-blue-200/70 flex items-center justify-center shadow-sm transition-all duration-700 group-hover:scale-110 group-hover:bg-blue-600 group-hover:border-blue-600 group-hover:rotate-6">
                  {React.cloneElement(step.icon, {
                    className:
                      "w-6 h-6 text-blue-600 group-hover:text-white transition-colors duration-500",
                  })}
                </div>
              </div>

              {/* Content */}
              <div className="relative z-10">
                <h3 className="text-xl sm:text-2xl font-bold text-slate-900 transition-colors duration-300 group-hover:text-blue-700">
                  {step.title}
                </h3>
                <p className="mt-4 text-slate-600 text-base leading-relaxed font-medium transition-colors duration-500 group-hover:text-slate-800">
                  {step.description}
                </p>
              </div>

              {/* Interactive Decoration */}
              <div className="absolute bottom-6 right-10 opacity-0 group-hover:opacity-100 transition-all duration-700 translate-y-2 group-hover:translate-y-0">
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-black text-blue-700 uppercase tracking-[0.3em]">
                    Next Step
                  </span>
                  <div className="w-8 h-[1px] bg-blue-700 animate-pulse" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
