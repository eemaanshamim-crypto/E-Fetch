interface Props {
  open: boolean;
  onClick: () => void;
}

export function LauncherButton({ open, onClick }: Props) {
  return (
    <button
      type="button"
      className="efetch-launcher"
      onClick={onClick}
      aria-expanded={open}
      aria-label={open ? "Close chat" : "Open chat"}
    >
      {open ? "✕" : "💬"}
    </button>
  );
}
