"use client";

import { useCallback, useEffect, useState } from "react";

import { listCompanies } from "@/lib/api/companies";
import { ApiError } from "@/lib/api-client";
import type { Company } from "@/lib/types";

export function useCompanies() {
  const [companies, setCompanies] = useState<Company[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refetch = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await listCompanies();
      setCompanies(data);
    } catch (err) {
      const message =
        err instanceof ApiError ? err.message : "Failed to load companies";
      setError(message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refetch();
  }, [refetch]);

  return { companies, loading, error, refetch };
}
