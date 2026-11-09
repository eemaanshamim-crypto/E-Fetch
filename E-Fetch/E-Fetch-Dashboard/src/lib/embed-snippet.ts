import { getApiBaseUrl, getWidgetScriptUrl } from "@/lib/env";

export function buildEmbedSnippet(options: {
  chatbotId: string;
  title?: string;
}): string {
  const scriptUrl = getWidgetScriptUrl();
  const apiBase = getApiBaseUrl();
  const titleAttr = options.title
    ? `\n  data-title="${escapeAttr(options.title)}"`
    : "";

  return `<script
  src="${scriptUrl}"
  data-chatbot-id="${escapeAttr(options.chatbotId)}"
  data-api-base="${escapeAttr(apiBase)}"${titleAttr}
  async
></script>`;
}

function escapeAttr(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/\n/g, " ");
}
