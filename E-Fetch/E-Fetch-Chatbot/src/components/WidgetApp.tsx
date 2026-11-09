import { useCallback, useState } from "react";
import { sendChatMessage } from "../api/chat";
import { clearTurns, loadTurns, saveTurns } from "../storage/session";
import type { ChatTurn, WidgetConfig } from "../types";
import { ChatDrawer } from "./ChatDrawer";
import { LauncherButton } from "./LauncherButton";

function newId() {
  return `m-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

interface Props {
  config: WidgetConfig;
}

export function WidgetApp({ config }: Props) {
  const [open, setOpen] = useState(false);
  const [turns, setTurns] = useState<ChatTurn[]>(() =>
    loadTurns(config.chatbotId),
  );
  const [isTyping, setIsTyping] = useState(false);

  const persist = useCallback(
    (next: ChatTurn[]) => {
      setTurns(next);
      saveTurns(config.chatbotId, next);
    },
    [config.chatbotId],
  );

  const handleSend = useCallback(
    async (message: string) => {
      const userTurn: ChatTurn = {
        id: newId(),
        role: "user",
        content: message,
      };
      let withUser: ChatTurn[] = [];
      setTurns((prev) => {
        withUser = [...prev, userTurn];
        saveTurns(config.chatbotId, withUser);
        return withUser;
      });
      setIsTyping(true);
      try {
        const data = await sendChatMessage(
          config.apiBase,
          config.chatbotId,
          message,
        );
        const assistant: ChatTurn = {
          id: newId(),
          role: "assistant",
          content: data.reply,
          sources: data.sources,
        };
        persist([...withUser, assistant]);
      } catch (err) {
        const msg =
          err instanceof Error ? err.message : "Something went wrong";
        const assistant: ChatTurn = {
          id: newId(),
          role: "assistant",
          content: msg,
          error: msg,
        };
        persist([...withUser, assistant]);
      } finally {
        setIsTyping(false);
      }
    },
    [config.apiBase, config.chatbotId, persist],
  );

  const handleClear = () => {
    clearTurns(config.chatbotId);
    setTurns([]);
  };

  return (
    <>
      <LauncherButton open={open} onClick={() => setOpen((v) => !v)} />
      <ChatDrawer
        open={open}
        config={config}
        turns={turns}
        isTyping={isTyping}
        onClear={handleClear}
        onClose={() => setOpen(false)}
        onSend={handleSend}
      />
    </>
  );
}
