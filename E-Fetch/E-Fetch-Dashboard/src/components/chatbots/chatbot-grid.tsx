"use client";

import { useState } from "react";

import { ChatbotCard } from "@/components/chatbots/chatbot-card";
import { ChatbotFormDialog } from "@/components/chatbots/chatbot-form-dialog";
import { TestChatSheet } from "@/components/playground/test-chat-sheet";
import { ErrorAlert } from "@/components/shared/error-alert";
import { EmptyState } from "@/components/shared/empty-state";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { useCompanyFilter } from "@/context/company-filter-context";
import { useChatbots } from "@/hooks/use-chatbots";
import { useCompanies } from "@/hooks/use-companies";
import type { Chatbot } from "@/lib/types";

const ALL = "__all__";

export function ChatbotGrid() {
  const { companies } = useCompanies();
  const { selectedCompanyId, setSelectedCompanyId } = useCompanyFilter();
  const { chatbots, loading, error, refetch, patchChatbot } = useChatbots(
    selectedCompanyId,
  );
  const [createOpen, setCreateOpen] = useState(false);
  const [testBot, setTestBot] = useState<Chatbot | null>(null);

  const onPatch = (patch: Partial<Chatbot> & { id: string }) => {
    const current = chatbots.find((c) => c.id === patch.id);
    if (current) {
      patchChatbot({ ...current, ...patch });
    }
  };

  const filterValue = selectedCompanyId ?? ALL;
  const filterLabel =
    selectedCompanyId == null
      ? "All companies"
      : (companies.find((c) => c.id === selectedCompanyId)?.name ??
        "Company filter");

  return (
    <div className="mx-auto max-w-7xl space-y-6 font-sans">
      <div className="saas-toolbar">
        <Select
          value={filterValue}
          onValueChange={(v) =>
            setSelectedCompanyId(v === ALL ? null : v)
          }
        >
          <SelectTrigger className="h-10 w-full rounded-xl border-slate-200 bg-white font-sans text-sm shadow-sm sm:w-72">
            <span className="line-clamp-1 text-left font-medium text-slate-800">
              {filterLabel}
            </span>
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL}>All companies</SelectItem>
            {companies.map((c) => (
              <SelectItem key={c.id} value={c.id}>
                {c.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Button
          className="rounded-xl px-4"
          onClick={() => setCreateOpen(true)}
          disabled={!selectedCompanyId}
          title={
            selectedCompanyId
              ? undefined
              : "Pick a company in the filter to create a chatbot"
          }
        >
          New chatbot
        </Button>
      </div>

      {!selectedCompanyId ? (
        <p className="saas-page-intro rounded-2xl border border-dashed border-slate-200 bg-white px-4 py-3">
          Choose a company in the filter to create chatbots. &quot;All
          companies&quot; still lists every bot.
        </p>
      ) : null}

      {error ? <ErrorAlert message={error} /> : null}

      {loading ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {[1, 2, 3].map((n) => (
            <Skeleton key={n} className="h-60 w-full rounded-2xl" />
          ))}
        </div>
      ) : chatbots.length === 0 ? (
        <EmptyState
          title="No chatbots"
          description={
            selectedCompanyId
              ? "Create a chatbot for the selected company."
              : "Create a company first, then add chatbots."
          }
          action={
            selectedCompanyId ? (
              <Button className="rounded-xl" onClick={() => setCreateOpen(true)}>
                New chatbot
              </Button>
            ) : undefined
          }
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {chatbots.map((bot) => (
            <ChatbotCard
              key={bot.id}
              chatbot={bot}
              onPatch={onPatch}
              onRefresh={() => void refetch()}
              onTestChat={setTestBot}
            />
          ))}
        </div>
      )}

      <ChatbotFormDialog
        mode="create"
        open={createOpen}
        onOpenChange={setCreateOpen}
        companyId={selectedCompanyId}
        onSaved={() => void refetch()}
      />

      <TestChatSheet
        chatbot={testBot}
        open={!!testBot}
        onOpenChange={(open) => !open && setTestBot(null)}
      />
    </div>
  );
}
