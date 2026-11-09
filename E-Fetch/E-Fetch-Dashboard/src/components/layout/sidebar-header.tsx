import { EFetchLogoAvatar } from "@/components/shared/logo-avatar";

export function SidebarHeader() {
  return (
    <div className="flex items-center gap-3 border-b border-slate-200 px-3 py-2.5">
      <EFetchLogoAvatar size={44} showFullAura />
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
