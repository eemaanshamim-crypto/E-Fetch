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
import type { Chatbot } from "@/lib/types";

const BUSINESS_TYPES = ["ecommerce", "saas", "services", "other"];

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
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (mode === "edit" && chatbot) {
      setName(chatbot.name);
      setWebsiteUrl(chatbot.website_url);
      setBusinessType(chatbot.business_type);
    } else if (mode === "create") {
      setName("");
      setWebsiteUrl("");
      setBusinessType("ecommerce");
    }
  }, [mode, chatbot, open]);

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
        });
        toast.success("Chatbot created");
      } else if (chatbot) {
        await updateChatbot(chatbot.id, {
          name: trimmedName,
          website_url: trimmedUrl,
          business_type: trimmedType,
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
