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
    <div className="saas-card flex flex-col items-center justify-center border-dashed py-16 text-center">
      <EFetchLogoSubtle width={56} className="mb-4 opacity-60" />
      <h3 className="type-card-title">{title}</h3>
      <p className="type-body mt-2 max-w-md">{description}</p>
      {action ? <div className="mt-6">{action}</div> : null}
    </div>
  );
}
