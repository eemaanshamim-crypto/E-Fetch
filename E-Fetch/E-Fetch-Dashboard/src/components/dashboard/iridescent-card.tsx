import { cn } from "@/lib/utils";

const glowMap = {
  none: "",
  pink: "glow-accent-pink",
  cyan: "glow-accent-cyan",
  lavender: "glow-accent-lavender",
  yellow: "glow-accent-yellow",
} as const;

export function IridescentCard({
  className,
  glow = "none",
  children,
}: {
  className?: string;
  glow?: keyof typeof glowMap;
  children: React.ReactNode;
}) {
  return (
    <article className={cn("iridescent-card", glowMap[glow], className)}>
      {children}
    </article>
  );
}
