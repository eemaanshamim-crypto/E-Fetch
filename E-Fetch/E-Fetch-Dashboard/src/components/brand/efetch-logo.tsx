import Image from "next/image";

import { cn } from "@/lib/utils";

const LOGO_SRC = "/efetch-logo.png";

/** Dog mark cropped from the official square asset (icon is in the upper portion). */
export function EFetchLogoMark({
  className,
  size = 40,
}: {
  className?: string;
  size?: number;
}) {
  return (
    <div
      className={cn(
        "relative shrink-0 overflow-hidden rounded-xl bg-[#f6f6f2] shadow-md shadow-black/20 ring-1 ring-white/10",
        className,
      )}
      style={{ width: size, height: size }}
    >
      <Image
        src={LOGO_SRC}
        alt="E-Fetch"
        width={640}
        height={640}
        className="absolute left-1/2 top-0 h-[175%] w-[175%] max-w-none -translate-x-1/2 object-cover object-[50%_12%]"
        priority
      />
    </div>
  );
}

/** Full logo with wordmark — for marketing-style empty states. */
export function EFetchLogoFull({
  className,
  width = 160,
}: {
  className?: string;
  width?: number;
}) {
  return (
    <Image
      src={LOGO_SRC}
      alt="E-Fetch"
      width={640}
      height={640}
      className={cn("h-auto opacity-90", className)}
      style={{ width }}
    />
  );
}

/** Low-contrast logo for empty states and secondary surfaces. */
export function EFetchLogoSubtle({
  className,
  width = 120,
}: {
  className?: string;
  width?: number;
}) {
  return (
    <Image
      src={LOGO_SRC}
      alt=""
      width={640}
      height={640}
      aria-hidden
      className={cn(
        "h-auto opacity-35 saturate-50 dark:opacity-25",
        className,
      )}
      style={{ width }}
    />
  );
}
