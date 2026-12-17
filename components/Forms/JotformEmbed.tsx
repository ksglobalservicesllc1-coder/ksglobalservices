"use client";

import { useState } from "react";
import { FormFieldsSkeleton } from "@/components/skeletons/PageSkeletons";
import { cn } from "@/lib/utils";

interface JotformEmbedProps {
  jotformId: string;
  title: string;
}

export function JotformEmbed({ jotformId, title }: JotformEmbedProps) {
  const [isLoaded, setIsLoaded] = useState(false);

  return (
    <div className="relative min-h-[800px] w-full overflow-hidden rounded-xl border bg-white shadow-lg">
      {!isLoaded && (
        <div
          role="status"
          aria-busy="true"
          className="absolute inset-0 z-10 bg-white animate-in fade-in duration-200"
        >
          <span className="sr-only">Loading form...</span>
          <FormFieldsSkeleton />
        </div>
      )}

      <iframe
        id={`jotform-iframe-${jotformId}`}
        title={title}
        src={`https://form.jotform.com/${jotformId}`}
        onLoad={() => setIsLoaded(true)}
        className={cn(
          "w-full transition-opacity duration-300",
          isLoaded ? "opacity-100" : "opacity-0"
        )}
        style={{
          minHeight: "800px",
          border: "none",
        }}
        allow="clipboard-read; clipboard-write"
        allowFullScreen
      />
    </div>
  );
}

