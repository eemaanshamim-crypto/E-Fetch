import Image from "next/image";

import { cn } from "@/lib/utils";

/** Official mark: `public/efetch-logo.png` (+ `src/app/icon.png` for favicon). */
export const EFETCH_LOGO_SRC = "/efetch-logo.png";

export function EFetchLogoMark({
  className,
  size = 40,
  halo = false,
}: {
  className?: string;
  size?: number;
  halo?: boolean;
}) {
  const inner = (
    <div
      className={cn(
        "relative flex shrink-0 items-center justify-center overflow-hidden rounded-full border border-slate-200 bg-white shadow-sm",
        className,
      )}
      style={{ width: size, height: size }}
    >
      <Image
        src={EFETCH_LOGO_SRC}
        alt="E-Fetch"
        width={1024}
        height={1024}
        className="size-[86%] object-contain"
        priority
      />
    </div>
  );

  if (!halo) return inner;

  return (
    <div
      className="logo-halo-ring flex shrink-0 items-center justify-center rounded-full p-[2px]"
      style={{ width: size + 4, height: size + 4 }}
    >
      {inner}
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
