import Image from "next/image";

import { cn } from "@/lib/utils";

/** Official mark: `public/efetch-logo.png` (+ `src/app/icon.png` for favicon). */
export const EFETCH_LOGO_SRC = "/efetch-logo.png";

export function EFetchLogoMark({
  className,
  size = 40,
  halo: _halo = false,
}: {
  className?: string;
  /** Pixel width/height of the circular avatar (default 40 = `w-10 h-10`). */
  size?: number;
  /** @deprecated Halo is part of the asset; no extra CSS ring is applied. */
  halo?: boolean;
}) {
  return (
    <div
      className={cn(
        "relative flex shrink-0 items-center justify-center overflow-hidden rounded-full",
        size === 40 ? "h-10 w-10" : "",
        className,
      )}
      style={size !== 40 ? { width: size, height: size } : undefined}
    >
      <Image
        src={EFETCH_LOGO_SRC}
        alt="E-Fetch"
        width={1024}
        height={1024}
        className="h-full w-full rounded-full object-cover"
        priority
      />
    </div>
  );
}

export function EFetchLogoSubtle({
  className,
  width = 96,
}: {
  className?: string;
  width?: number;
}) {
  return (
    <div
      className={cn("relative overflow-hidden rounded-full opacity-40", className)}
      style={{ width, height: width }}
    >
      <Image
        src={EFETCH_LOGO_SRC}
        alt=""
        width={1024}
        height={1024}
        aria-hidden
        className="h-full w-full rounded-full object-cover"
      />
    </div>
  );
}
