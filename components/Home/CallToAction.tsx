"use client";
import { ArrowRight } from "lucide-react";

export default function CallToAction() {
  const scrollToHero = () => {
    const heroSection = document.getElementById("hero");
    if (heroSection) {
      const prefersReducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;
      heroSection.scrollIntoView({
        behavior: prefersReducedMotion ? "auto" : "smooth",
      });
    }
  };

  return (
    <section className="relative w-full border-b border-blue-200/80 bg-white py-14 md:py-10 px-4 sm:px-6 overflow-hidden transition-colors duration-1000">
      <div className="max-w-4xl mx-auto text-center relative z-10">
        {/* Clean Typography */}
        <h2 className="text-4xl md:text-6xl font-semibold tracking-tight text-slate-900 mb-8 leading-[1.1]">
          <span className="md:text-2xl text-xl">
            Ready to navigate your legal and financial milestones with
          </span>{" "}
          <br />
          <span className="bg-gradient-to-b from-blue-900 to-blue-600 bg-clip-text text-transparent">
            KS Global Services?
          </span>
        </h2>

        <p className="text-base text-slate-600 font-medium max-w-xl mx-auto mb-12 leading-relaxed">
          Join the clients who trust KS Global Services LLC for exceptional and
          friendly support.
        </p>

        {/* High-End Button Style */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-5">
          <button
            type="button"
            onClick={scrollToHero}
            className="group cursor-pointer relative max-w-full px-6 sm:px-8 py-4 bg-blue-700 text-white font-medium rounded-full transition-all duration-500 hover:bg-blue-800 hover:shadow-lg hover:shadow-blue-900/15 hover:-translate-y-1"
          >
            <span className="flex items-center gap-2">
              Schedule a consultation
              <ArrowRight className="w-4 h-4 transition-transform duration-500 group-hover:translate-x-1" />
            </span>
          </button>
        </div>
      </div>
    </section>
  );
}
