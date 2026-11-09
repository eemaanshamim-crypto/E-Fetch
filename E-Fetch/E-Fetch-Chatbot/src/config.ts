import type { WidgetConfig } from "./types";

/** Set synchronously from bootstrap while the loader script is still executing. */
let capturedLoaderScript: HTMLScriptElement | null = null;

export function captureLoaderScript(): void {
  if (capturedLoaderScript) return;
  const current = document.currentScript;
  if (current instanceof HTMLScriptElement) {
    capturedLoaderScript = current;
    return;
  }
  capturedLoaderScript = document.querySelector(
    'script[data-chatbot-id][src*="efetch-widget"]',
  );
}

function readScriptConfig(): WidgetConfig | null {
  const script =
    capturedLoaderScript ??
    (document.currentScript instanceof HTMLScriptElement
      ? document.currentScript
      : document.querySelector("script[data-chatbot-id]"));

  if (!script) return null;

  const chatbotId = script.getAttribute("data-chatbot-id")?.trim();
  if (!chatbotId) return null;

  const title =
    script.getAttribute("data-title")?.trim() || "Chat with us";

  let apiBase = script.getAttribute("data-api-base")?.trim() ?? "";
  if (!apiBase && script.src) {
    try {
      const url = new URL(script.src);
      apiBase = `${url.origin}/api/v1`;
    } catch {
      apiBase = "http://127.0.0.1:8742/api/v1";
    }
  }
  apiBase = apiBase.replace(/\/$/, "");

  return { chatbotId, apiBase, title };
}

export function getWidgetConfig(
  overrides?: Partial<WidgetConfig>,
): WidgetConfig {
  const fromScript = readScriptConfig();
  if (!fromScript && !overrides?.chatbotId) {
    throw new Error(
      "E-Fetch widget: missing data-chatbot-id on script tag",
    );
  }
  return {
    chatbotId: overrides?.chatbotId ?? fromScript!.chatbotId,
    apiBase: (overrides?.apiBase ?? fromScript!.apiBase).replace(/\/$/, ""),
    title: overrides?.title ?? fromScript!.title,
  };
}
