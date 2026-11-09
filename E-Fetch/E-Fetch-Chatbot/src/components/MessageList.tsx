import { useEffect, useRef } from "react";
import type { ChatTurn } from "../types";
import { TypingIndicator } from "./TypingIndicator";

interface Props {
  turns: ChatTurn[];
  isTyping: boolean;
}

export function MessageList({ turns, isTyping }: Props) {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [turns, isTyping]);

  return (
    <div className="efetch-messages">
      {turns.length === 0 && !isTyping ? (
        <p className="efetch-empty">Ask a question about this site.</p>
      ) : null}
      {turns.map((turn) => (
        <div
          key={turn.id}
          className={`efetch-msg ${
            turn.role === "user"
              ? "efetch-msg-user"
              : turn.error
                ? "efetch-msg-bot efetch-msg-error"
                : "efetch-msg-bot"
          }`}
        >
          {turn.content}
          {turn.sources && turn.sources.length > 0 ? (
            <div className="efetch-sources">
              Sources:{" "}
              {turn.sources.slice(0, 3).map((s, i) => (
                <span key={s.chunk_index}>
                  {i > 0 ? ", " : ""}
                  <a
                    href={s.source_url}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    link
                  </a>
                </span>
              ))}
            </div>
          ) : null}
        </div>
      ))}
      {isTyping ? <TypingIndicator /> : null}
      <div ref={bottomRef} />
    </div>
  );
}
