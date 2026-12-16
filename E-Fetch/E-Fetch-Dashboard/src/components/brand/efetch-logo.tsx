import Image from "next/image";

import efetchLogo from "@/assets/efetch-logo.png";
import { cn } from "@/lib/utils";

/**
 * Official circular mascot mark.
 * Source: `src/assets/logo.png` → `public/logo.png` (also mirrored as `efetch-logo.png`, `src/app/icon.png`).
 * Bundled imports keep correct URLs under GitHub Pages `basePath`.
 */
export const EFETCH_LOGO_SRC = efetchLogo.src;

export function EFetchLogoMark({
  className,
  size = 44,
  showFullAura = true,
}: {
  className?: string;
  /** Pixel width/height (default 44 = `w-11 h-11`). */
  size?: number;
  /** When true, uses object-contain + visible overflow so the pastel halo is not clipped. */
  showFullAura?: boolean;
}) {
  const isDefault = size === 44;

  return (
    <div
      className={cn(
        "relative flex shrink-0 items-center justify-center",
        isDefault ? "h-11 w-11" : "",
        showFullAura ? "overflow-visible" : "overflow-hidden rounded-full",
        className,
      )}
      style={isDefault ? undefined : { width: size, height: size }}
    >
      <Image
        src={efetchLogo}
        alt="E-Fetch"
        width={1024}
        height={1024}
        className={cn(
          "h-full w-full",
          showFullAura ? "object-contain" : "rounded-full object-cover",
        )}
        priority
      />
    </div>
  );
}

/** Sidebar / profile-style circular mascot (alias). */
export const EFetchLogoAvatar = EFetchLogoMark;

export function EFetchLogoSubtle({
  className,
  width = 96,
}: {
  className?: string;
  width?: number;
}) {
  return (
    <div
      className={cn("relative shrink-0 overflow-visible", className)}
      style={{ width, height: width }}
    >
      <Image
        src={efetchLogo}
        alt=""
        width={1024}
        height={1024}
        aria-hidden
        className="h-full w-full object-contain opacity-40"
      />
    </div>
  );
}
