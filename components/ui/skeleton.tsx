import { cn } from "@/lib/utils";

function Skeleton({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="skeleton"
      aria-hidden="true"
      className={cn(
        "relative overflow-hidden rounded-md bg-slate-200/70 skeleton-shimmer",
        className
      )}
      {...props}
    />
  );
}

export { Skeleton };
