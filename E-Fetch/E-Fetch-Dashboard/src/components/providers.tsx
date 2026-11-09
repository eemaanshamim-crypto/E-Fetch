"use client";

import { Toaster } from "@/components/ui/sonner";
import { ThemeProvider } from "@/components/theme-provider";
import { CompanyFilterProvider } from "@/context/company-filter-context";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider>
      <CompanyFilterProvider>
        {children}
        <Toaster richColors position="top-right" />
      </CompanyFilterProvider>
    </ThemeProvider>
  );
}
