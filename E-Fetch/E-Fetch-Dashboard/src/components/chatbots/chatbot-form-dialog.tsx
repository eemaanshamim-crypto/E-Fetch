"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { createChatbot, updateChatbot } from "@/lib/api/chatbots";
import { ApiError } from "@/lib/api-client";
import type { Chatbot, CrawlMode } from "@/lib/types";

const BUSINESS_TYPES = ["ecommerce", "saas", "services", "other"];
const CRAWL_MODES: { value: CrawlMode; label: string }[] = [
  { value: "sitemap_then_links", label: "Sitemap, then links" },
  { value: "sitemap_only", label: "Sitemap only" },
  { value: "links_only", label: "Links only (BFS)" },
];

export function ChatbotFormDialog({
  mode,
  open,
  onOpenChange,
  companyId,
  chatbot,
  onSaved,
}: {
  mode: "create" | "edit";
  open: boolean;
  onOpenChange: (open: boolean) => void;
  companyId: string | null;
  chatbot?: Chatbot;
  onSaved: () => void;
}) {
  const [name, setName] = useState("");
  const [websiteUrl, setWebsiteUrl] = useState("");
  const [businessType, setBusinessType] = useState("ecommerce");
  const [crawlMaxPages, setCrawlMaxPages] = useState("");
  const [crawlMaxDepth, setCrawlMaxDepth] = useState("");
  const [crawlMode, setCrawlMode] = useState<CrawlMode | "">("");
  const [syncEnabled, setSyncEnabled] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (mode === "edit" && chatbot) {
      setName(chatbot.name);
      setWebsiteUrl(chatbot.website_url);
      setBusinessType(chatbot.business_type);
      setCrawlMaxPages(
        chatbot.crawl_max_pages != null ? String(chatbot.crawl_max_pages) : "",
      );
      setCrawlMaxDepth(
        chatbot.crawl_max_depth != null ? String(chatbot.crawl_max_depth) : "",
      );
      setCrawlMode(chatbot.crawl_mode ?? "");
      setSyncEnabled(chatbot.sync_enabled);
    } else if (mode === "create") {
      setName("");
      setWebsiteUrl("");
      setBusinessType("ecommerce");
      setCrawlMaxPages("");
      setCrawlMaxDepth("");
      setCrawlMode("");
      setSyncEnabled(false);
    }
  }, [mode, chatbot, open]);

  const crawlPayload = () => {
    const maxPages = crawlMaxPages.trim()
      ? Number.parseInt(crawlMaxPages, 10)
      : null;
    const maxDepth = crawlMaxDepth.trim()
      ? Number.parseInt(crawlMaxDepth, 10)
      : null;
    return {
      crawl_max_pages: Number.isFinite(maxPages) ? maxPages : null,
      crawl_max_depth: Number.isFinite(maxDepth) ? maxDepth : null,
      crawl_mode: (crawlMode || null) as CrawlMode | null,
      sync_enabled: syncEnabled,
    };
  };

  const submit = async () => {
    const trimmedName = name.trim();
    const trimmedUrl = websiteUrl.trim();
    const trimmedType = businessType.trim();
    if (!trimmedName || !trimmedUrl || !trimmedType) {
      toast.error("All fields are required");
      return;
    }

    setSubmitting(true);
    try {
      if (mode === "create") {
        if (!companyId) {
          toast.error("Select a company filter before creating a chatbot");
          return;
        }
        await createChatbot(companyId, {
          name: trimmedName,
          website_url: trimmedUrl,
          business_type: trimmedType,
          ...crawlPayload(),
        });
        toast.success("Chatbot created");
      } else if (chatbot) {
        await updateChatbot(chatbot.id, {
          name: trimmedName,
          website_url: trimmedUrl,
          business_type: trimmedType,
          ...crawlPayload(),
        });
        toast.success("Chatbot updated");
      }
      onOpenChange(false);
      onSaved();
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Save failed");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            {mode === "create" ? "Create chatbot" : "Edit chatbot"}
          </DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="bot-name">Name</Label>
            <Input
              id="bot-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Support Bot"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="bot-url">Website URL</Label>
            <Input
              id="bot-url"
              value={websiteUrl}
              onChange={(e) => setWebsiteUrl(e.target.value)}
              placeholder="https://example.com"
            />
          </div>
          <div className="space-y-2">
            <Label>Business type</Label>
            <Select
              value={businessType}
              onValueChange={(value) => {
                if (value) setBusinessType(value);
              }}
            >
              <SelectTrigger>
                <SelectValue placeholder="Type" />
              </SelectTrigger>
              <SelectContent>
                {BUSINESS_TYPES.map((t) => (
                  <SelectItem key={t} value={t}>
                    {t}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/80 p-3">
            <p className="text-sm font-medium text-slate-800">Crawl & sync</p>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="crawl-max-pages">Max pages</Label>
                <Input
                  id="crawl-max-pages"
                  type="number"
                  min={1}
                  max={500}
                  placeholder="20 (default)"
                  value={crawlMaxPages}
                  onChange={(e) => setCrawlMaxPages(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="crawl-max-depth">Max link depth</Label>
                <Input
                  id="crawl-max-depth"
                  type="number"
                  min={0}
                  max={10}
                  placeholder="2 (default)"
                  value={crawlMaxDepth}
                  onChange={(e) => setCrawlMaxDepth(e.target.value)}
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Crawl mode</Label>
              <Select
                value={crawlMode || "__default__"}
                onValueChange={(value) =>
                  setCrawlMode(
                    value === "__default__" ? "" : (value as CrawlMode),
                  )
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Default (sitemap, then links)" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="__default__">Default</SelectItem>
                  {CRAWL_MODES.map((m) => (
                    <SelectItem key={m.value} value={m.value}>
                      {m.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <label className="flex cursor-pointer items-center gap-2 text-sm text-slate-700">
              <input
                type="checkbox"
                className="size-4 rounded border-slate-300"
                checked={syncEnabled}
                onChange={(e) => setSyncEnabled(e.target.checked)}
              />
              Weekly automatic incremental sync (while API is running)
            </label>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button disabled={submitting} onClick={() => void submit()}>
            {submitting ? "Saving…" : mode === "create" ? "Create" : "Save"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
