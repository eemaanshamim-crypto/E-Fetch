import Image from "next/image";

import { cn } from "@/lib/utils";

/**
 * Official E-Fetch dog mark.
 * Source file: `public/efetch-logo.png` (mirror at `public/logo.png`).
 * Favicon: `src/app/icon.png` (copy of the same asset).
 */
export const EFETCH_LOGO_SRC = "/efetch-logo.png";

export function EFetchLogoMark({
  className,
  size = 40,
}: {
  className?: string;
  size?: number;
}) {
  return (
    <div
      className={cn("relative shrink-0", className)}
      style={{ width: size, height: size }}
    >
      <Image
        src={EFETCH_LOGO_SRC}
        alt="E-Fetch"
        width={1024}
        height={1024}
        className="size-full object-contain object-center"
        priority
      />
    </div>
  );
}

export function EFetchLogoFull({
  className,
  width = 160,
}: {
  className?: string;
  width?: number;
}) {
  return (
    <Image
      src={EFETCH_LOGO_SRC}
      alt="E-Fetch"
      width={1024}
      height={1024}
      className={cn("h-auto object-contain", className)}
      style={{ width }}
    />
  );
}

export function EFetchLogoSubtle({
  className,
  width = 112,
}: {
  className?: string;
  width?: number;
}) {
  return (
    <Image
      src={EFETCH_LOGO_SRC}
      alt=""
      width={1024}
      height={1024}
      aria-hidden
      className={cn("h-auto object-contain opacity-35", className)}
      style={{ width }}
    />
  );
}

/** Bottom-of-sidebar mascot: floats up past the footer edge without cropping. */
export function EFetchLogoPeeking({
  className,
  width = 112,
}: {
  className?: string;
  width?: number;
}) {
  return (
    <div
      className={cn(
        "pointer-events-none relative z-20 flex justify-center overflow-visible",
        className,
      )}
      style={{ width }}
    >
      <Image
        src={EFETCH_LOGO_SRC}
        alt=""
        width={1024}
        height={1024}
        aria-hidden
        className="h-auto w-full max-w-none object-contain object-bottom drop-shadow-[0_12px_28px_rgba(0,0,0,0.45)]"
        style={{ width }}
      />
    </div>
  );
}
