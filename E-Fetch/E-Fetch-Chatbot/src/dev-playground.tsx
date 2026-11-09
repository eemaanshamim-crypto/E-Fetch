import { createRoot } from "react-dom/client";
import { WidgetApp } from "./components/WidgetApp";
import { getWidgetConfig } from "./config";
import { WIDGET_CSS } from "./styles/widgetStyles";

const params = new URLSearchParams(window.location.search);
const chatbotId =
  params.get("chatbotId") ?? params.get("id") ?? "CHATBOT_UUID";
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

const config = getWidgetConfig({
  chatbotId,
  apiBase,
  title: params.get("title") ?? "Dev chat",
});

createRoot(mount).render(<WidgetApp config={config} />);
