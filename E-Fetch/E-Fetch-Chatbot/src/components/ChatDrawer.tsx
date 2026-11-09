import { useState, type FormEvent } from "react";
import type { ChatTurn, WidgetConfig } from "../types";
import { MessageList } from "./MessageList";

interface Props {
  open: boolean;
  config: WidgetConfig;
  turns: ChatTurn[];
  isTyping: boolean;
  onClear: () => void;
  onClose: () => void;
  onSend: (message: string) => void;
}

export function ChatDrawer({
  open,
  config,
  turns,
  isTyping,
  onClear,
  onClose,
  onSend,
}: Props) {
  const [draft, setDraft] = useState("");

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const text = draft.trim();
    if (!text || isTyping) return;
    setDraft("");
    onSend(text);
  };

  return (
    <div
      className={`efetch-drawer ${open ? "open" : ""}`}
      role="dialog"
      aria-labelledby="efetch-chat-title"
      aria-hidden={!open}
    >
      <header className="efetch-header">
        <h2 id="efetch-chat-title">{config.title}</h2>
        <div className="efetch-header-actions">
          <button
            type="button"
            className="efetch-icon-btn"
            onClick={onClear}
            title="Clear history"
          >
            Clear
          </button>
          <button
            type="button"
            className="efetch-icon-btn"
            onClick={onClose}
            title="Close"
          >
            ✕
          </button>
        </div>
      </header>
      <MessageList turns={turns} isTyping={isTyping} />
      <form className="efetch-form" onSubmit={handleSubmit}>
        <input
          className="efetch-input"
          type="text"
          placeholder="Type your message…"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          disabled={isTyping}
          aria-label="Message"
        />
        <button
          className="efetch-send"
          type="submit"
          disabled={isTyping || !draft.trim()}
        >
          Send
        </button>
      </form>
    </div>
  );
}
