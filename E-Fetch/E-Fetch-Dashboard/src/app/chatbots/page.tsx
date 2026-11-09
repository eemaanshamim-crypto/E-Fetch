import { AppShell } from "@/components/layout/app-shell";
import { ChatbotGrid } from "@/components/chatbots/chatbot-grid";

export default function ChatbotsPage() {
  return (
    <AppShell title="Chatbots">
      <ChatbotGrid />
    </AppShell>
  );
}
