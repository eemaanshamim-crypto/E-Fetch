import type { ChatTurn } from "../types";

const PREFIX = "efetch:chat:v1:";

function storageKey(chatbotId: string) {
  return `${PREFIX}${chatbotId}`;
}

export function loadTurns(chatbotId: string): ChatTurn[] {
  try {
    const raw = sessionStorage.getItem(storageKey(chatbotId));
    if (!raw) return [];
    const parsed = JSON.parse(raw) as ChatTurn[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveTurns(chatbotId: string, turns: ChatTurn[]) {
  sessionStorage.setItem(storageKey(chatbotId), JSON.stringify(turns));
}

export function clearTurns(chatbotId: string) {
  sessionStorage.removeItem(storageKey(chatbotId));
}
