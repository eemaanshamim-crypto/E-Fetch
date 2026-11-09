import Image from "next/image";

import { EFETCH_SIDEBAR_LOGO_SRC } from "@/components/brand/efetch-logo";

export function SidebarHeader() {
  return (
    <div className="flex items-center gap-3 border-b border-slate-200 px-3 py-2.5">
      <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-full">
        <Image
          src={EFETCH_SIDEBAR_LOGO_SRC}
          alt="E-Fetch"
          width={1024}
          height={1024}
          className="h-full w-full object-cover"
          priority
        />
      </div>
      <div className="flex min-w-0 flex-col justify-center">
        <span className="text-sm font-semibold leading-tight text-slate-900">
          E-Fetch
        </span>
        <span className="type-label mt-0.5 text-[11px] normal-case tracking-normal text-slate-500">
          Dashboard
        </span>
      </div>
    </div>
  );
}
