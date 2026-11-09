"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

const STORAGE_KEY = "efetch.selectedCompanyId";

interface CompanyFilterContextValue {
  selectedCompanyId: string | null;
  setSelectedCompanyId: (id: string | null) => void;
}

const CompanyFilterContext = createContext<CompanyFilterContextValue | null>(
  null,
);

export function CompanyFilterProvider({ children }: { children: ReactNode }) {
  const [selectedCompanyId, setSelectedCompanyIdState] = useState<string | null>(
    null,
  );
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    const stored = sessionStorage.getItem(STORAGE_KEY);
    if (stored) {
      setSelectedCompanyIdState(stored);
    }
    setHydrated(true);
  }, []);

  const setSelectedCompanyId = useCallback((id: string | null) => {
    setSelectedCompanyIdState(id);
    if (id) {
      sessionStorage.setItem(STORAGE_KEY, id);
    } else {
      sessionStorage.removeItem(STORAGE_KEY);
    }
  }, []);

  const value = useMemo(
    () => ({ selectedCompanyId: hydrated ? selectedCompanyId : null, setSelectedCompanyId }),
    [hydrated, selectedCompanyId, setSelectedCompanyId],
  );

  return (
    <CompanyFilterContext.Provider value={value}>
      {children}
    </CompanyFilterContext.Provider>
  );
}

export function useCompanyFilter() {
  const ctx = useContext(CompanyFilterContext);
  if (!ctx) {
    throw new Error("useCompanyFilter must be used within CompanyFilterProvider");
  }
  return ctx;
}
