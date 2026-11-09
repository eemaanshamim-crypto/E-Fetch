import type { ChatResponse } from "../types";

function extractDetail(body: unknown, fallback: string): string {
  if (body && typeof body === "object" && "detail" in body) {
    const detail = (body as { detail: unknown }).detail;
    if (typeof detail === "string") return detail;
    if (Array.isArray(detail)) {
      return detail
        .map((d) =>
          typeof d === "object" && d && "msg" in d
            ? String((d as { msg: unknown }).msg)
            : String(d),
        )
        .join("; ");
    }
  }
  return fallback;
}

export async function sendChatMessage(
  apiBase: string,
  chatbotId: string,
  message: string,
): Promise<ChatResponse> {
  const url = `${apiBase}/chatbots/${encodeURIComponent(chatbotId)}/chat`;
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ message }),
  });

  if (!response.ok) {
    let detail = response.statusText;
    try {
      detail = extractDetail(await response.json(), detail);
    } catch {
      // ignore
    }
    throw new Error(detail);
  }

  return (await response.json()) as ChatResponse;
}
