"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { ChevronLeft, ChevronRight, MoreHorizontal } from "lucide-react";
import { cn } from "@/lib/utils";
import { buttonVariants } from "@/components/ui/button";
import { getPaginationRange } from "@/lib/pagination";

export interface PaginationProps extends React.ComponentProps<"nav"> {
  page: number;
  totalPages: number;
  totalItems?: number;
  limit?: number;
  pageParamName?: string;
  limitParamName?: string;
  showItemCount?: boolean;
  className?: string;
}

export function Pagination({
  page,
  totalPages,
  totalItems,
  limit,
  pageParamName = "page",
  limitParamName = "limit",
  showItemCount = true,
  className,
  ...props
}: PaginationProps) {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  if (!totalPages || totalPages <= 1) {
    return null;
  }

  const currentPage = Math.max(1, Math.min(page, totalPages));

  const createPageUrl = (targetPage: number) => {
    const params = new URLSearchParams(
      searchParams ? searchParams.toString() : "",
    );
    params.set(pageParamName, String(targetPage));
    if (limit) {
      params.set(limitParamName, String(limit));
    }
    return `${pathname}?${params.toString()}`;
  };

  const pages = getPaginationRange(currentPage, totalPages);
  const isFirstPage = currentPage <= 1;
  const isLastPage = currentPage >= totalPages;

  const startItem = limit ? (currentPage - 1) * limit + 1 : undefined;
  const endItem =
    limit && totalItems ? Math.min(currentPage * limit, totalItems) : undefined;

  return (
    <nav
      role="navigation"
      aria-label="Pagination"
      className={cn(
        "flex flex-col sm:flex-row items-center justify-between gap-4 py-4 w-full font-sans",
        className,
      )}
      {...props}
    >
      <div className="text-xs font-medium text-muted-foreground order-2 sm:order-1 text-center sm:text-left">
        {showItemCount &&
        totalItems !== undefined &&
        startItem !== undefined &&
        endItem !== undefined ? (
          <span>
            Showing{" "}
            <strong className="text-foreground font-semibold">
              {startItem}
            </strong>
            &ndash;
            <strong className="text-foreground font-semibold">{endItem}</strong>{" "}
            of{" "}
            <strong className="text-foreground font-semibold">
              {totalItems}
            </strong>{" "}
            records
          </span>
        ) : (
          <span className="sm:hidden font-bold uppercase tracking-wider text-[11px]">
            Page {currentPage} of {totalPages}
          </span>
        )}
      </div>

      <div className="flex items-center gap-1.5 sm:gap-2 order-1 sm:order-2 w-full sm:w-auto justify-between sm:justify-end">
        <Link
          href={isFirstPage ? "#" : createPageUrl(currentPage - 1)}
          aria-disabled={isFirstPage}
          tabIndex={isFirstPage ? -1 : undefined}
          className={cn(
            buttonVariants({ variant: "outline", size: "sm" }),
            "min-h-[44px] min-w-[44px] sm:min-h-[36px] sm:min-w-[36px] h-11 sm:h-9 px-3 gap-1 rounded-xl transition-all cursor-pointer font-sans",
            isFirstPage
              ? "opacity-40 pointer-events-none cursor-not-allowed bg-muted/40 text-muted-foreground border-border"
              : "hover:border-primary/50 hover:text-foreground",
          )}
        >
          <ChevronLeft className="h-4 w-4" />
          <span className="hidden sm:inline text-xs font-semibold">
            Previous
          </span>
        </Link>

        <div className="sm:hidden px-3 py-2 text-xs font-bold text-foreground bg-card rounded-xl border border-border shadow-xs">
          {currentPage} / {totalPages}
        </div>

        <div className="hidden sm:flex items-center gap-1">
          {pages.map((p, idx) => {
            if (p === "ellipsis") {
              return (
                <span
                  key={`ellipsis-${idx}`}
                  className="flex h-9 w-9 items-center justify-center text-muted-foreground"
                  aria-hidden="true"
                >
                  <MoreHorizontal className="h-4 w-4" />
                </span>
              );
            }

            const isCurrent = p === currentPage;
            return (
              <Link
                key={p}
                href={createPageUrl(p)}
                aria-current={isCurrent ? "page" : undefined}
                className={cn(
                  buttonVariants({
                    variant: isCurrent ? "default" : "outline",
                    size: "sm",
                  }),
                  "h-9 min-w-[36px] px-3 rounded-xl text-xs font-bold transition-all cursor-pointer",
                  isCurrent
                    ? "bg-primary text-primary-foreground border border-primary pointer-events-none"
                    : "hover:border-primary/50 hover:text-foreground text-muted-foreground",
                )}
              >
                {p}
              </Link>
            );
          })}
        </div>

        <Link
          href={isLastPage ? "#" : createPageUrl(currentPage + 1)}
          aria-disabled={isLastPage}
          tabIndex={isLastPage ? -1 : undefined}
          className={cn(
            buttonVariants({ variant: "outline", size: "sm" }),
            "min-h-[44px] min-w-[44px] sm:min-h-[36px] sm:min-w-[36px] h-11 sm:h-9 px-3 gap-1 rounded-xl transition-all cursor-pointer font-sans",
            isLastPage
              ? "opacity-40 pointer-events-none cursor-not-allowed bg-muted/40 text-muted-foreground border-border"
              : "hover:border-primary/50 hover:text-foreground",
          )}
        >
          <span className="hidden sm:inline text-xs font-semibold">Next</span>
          <ChevronRight className="h-4 w-4" />
        </Link>
      </div>
    </nav>
  );
}

export default Pagination;

