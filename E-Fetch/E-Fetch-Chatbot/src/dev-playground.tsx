import { createRoot } from "react-dom/client";
import { WidgetApp } from "./components/WidgetApp";
import { getWidgetConfig } from "./config";
import { WIDGET_CSS } from "./styles/widgetStyles";

const params = new URLSearchParams(window.location.search);
const chatbotId =
  params.get("chatbotId")?.trim() ||
  params.get("id")?.trim() ||
  "";
const apiBase =
  params.get("apiBase") ?? "http://127.0.0.1:8742/api/v1";

const host = document.createElement("div");
host.id = "efetch-widget-host";
document.body.appendChild(host);
const shadow = host.attachShadow({ mode: "open" });
const style = document.createElement("style");
style.textContent = WIDGET_CSS;
shadow.appendChild(style);
const mount = document.createElement("div");
mount.className = "efetch-root";
shadow.appendChild(mount);

if (!chatbotId) {
  createRoot(mount).render(
    <p className="efetch-empty" style={{ padding: 16, pointerEvents: "auto" }}>
      Missing <code>?chatbotId=</code> in the URL. Example:{" "}
      <code>?chatbotId=409196d1-0935-410b-a58d-9612549b749f</code>
    </p>,
  );
} else {
  const config = getWidgetConfig({
    chatbotId,
    apiBase,
    title: params.get("title") ?? "Dev chat",
  });
  createRoot(mount).render(<WidgetApp config={config} />);
}
