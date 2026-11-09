import { EFetchLogoSubtle } from "@/components/brand/efetch-logo";

export function EmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-indigo-200/80 bg-gradient-to-br from-white via-indigo-50/50 to-cyan-50/40 px-6 py-16 text-center shadow-inner">
      <EFetchLogoSubtle width={100} className="mb-4" />
      <h3 className="bg-gradient-to-r from-indigo-700 to-cyan-700 bg-clip-text text-lg font-bold text-transparent">
        {title}
      </h3>
      <p className="mt-2 max-w-md text-sm text-slate-600">{description}</p>
      {action ? <div className="mt-6">{action}</div> : null}
    </div>
  );
}
