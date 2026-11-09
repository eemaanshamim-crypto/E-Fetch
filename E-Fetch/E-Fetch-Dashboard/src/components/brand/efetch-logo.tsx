import Image from "next/image";

import { cn } from "@/lib/utils";

/** Official mark: `public/efetch-logo.png` (+ `src/app/icon.png` for favicon). */
export const EFETCH_LOGO_SRC = "/efetch-logo.png";

/** Sidebar profile-style mascot frame (w-10 circle). */
export function EFetchSidebarAvatar({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "relative flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full border border-slate-200/60 bg-white/50 shadow-xs",
        className,
      )}
    >
      <Image
        src={EFETCH_LOGO_SRC}
        alt="E-Fetch"
        width={1024}
        height={1024}
        className="h-full w-full scale-105 object-cover object-[center_35%]"
        priority
      />
    </div>
  );
}

export function EFetchLogoMark({
  className,
  size = 44,
  halo: _legacyHalo,
}: {
  className?: string;
  /** Pixel size; default 44 matches `w-11 h-11`. */
  size?: number;
  /** @deprecated No CSS halo ring; the asset includes its own artwork. */
  halo?: boolean;
}) {
  const useDefaultSize = size === 44;

  return (
    <div
      className={cn(
        "relative flex shrink-0 items-center justify-center overflow-hidden rounded-full",
        useDefaultSize ? "h-11 w-11" : "",
        className,
      )}
      style={useDefaultSize ? undefined : { width: size, height: size }}
    >
      <Image
        src={EFETCH_LOGO_SRC}
        alt="E-Fetch"
        width={1024}
        height={1024}
        className="h-full w-full object-cover"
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
      className={cn(
        "relative shrink-0 overflow-hidden rounded-full opacity-40",
        className,
      )}
      style={{ width, height: width }}
    >
      <Image
        src={EFETCH_LOGO_SRC}
        alt=""
        width={1024}
        height={1024}
        aria-hidden
        className="h-full w-full object-cover"
      />
    </div>
  );
}
