import Image from "next/image";

import { cn } from "@/lib/utils";

/** Official square mark — keep in sync with `public/efetch-logo.png` and `public/logo.png`. */
const LOGO_SRC = "/efetch-logo.png";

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
        "relative shrink-0 overflow-hidden rounded-xl bg-white shadow-lg shadow-black/25 ring-1 ring-white/20",
        className,
      )}
      style={{ width: size, height: size }}
    >
      <Image
        src={LOGO_SRC}
        alt="E-Fetch"
        width={512}
        height={512}
        className="size-full object-cover"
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
      src={LOGO_SRC}
      alt="E-Fetch"
      width={512}
      height={512}
      className={cn("h-auto", className)}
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
      src={LOGO_SRC}
      alt=""
      width={512}
      height={512}
      aria-hidden
      className={cn("h-auto opacity-40", className)}
      style={{ width }}
    />
  );
}
