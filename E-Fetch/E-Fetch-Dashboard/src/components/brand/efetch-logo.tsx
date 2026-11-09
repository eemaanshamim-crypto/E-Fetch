import Image from "next/image";

import { cn } from "@/lib/utils";

/** Official mark: `public/efetch-logo.png` (+ `src/app/icon.png` for favicon). */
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
        className="size-full object-contain"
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
    <Image
      src={EFETCH_LOGO_SRC}
      alt=""
      width={1024}
      height={1024}
      aria-hidden
      className={cn("h-auto object-contain opacity-40", className)}
      style={{ width }}
    />
  );
}
