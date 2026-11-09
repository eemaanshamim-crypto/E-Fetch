import { createRoot } from "react-dom/client";
import { captureLoaderScript, getWidgetConfig } from "./config";
import { WidgetApp } from "./components/WidgetApp";
import { WIDGET_CSS } from "./styles/widgetStyles";

captureLoaderScript();

const HOST_ID = "efetch-widget-host";

function injectStyles(shadow: ShadowRoot) {
  const style = document.createElement("style");
  style.textContent = WIDGET_CSS;
  shadow.appendChild(style);
}

function mountWidget() {
  if (document.getElementById(HOST_ID)) return;

  let config;
  try {
    config = getWidgetConfig();
  } catch (e) {
    console.error(e);
    return;
  }

  const host = document.createElement("div");
  host.id = HOST_ID;
  document.body.appendChild(host);

  const shadow = host.attachShadow({ mode: "open" });
  injectStyles(shadow);

  const mount = document.createElement("div");
  mount.className = "efetch-root";
  shadow.appendChild(mount);

  createRoot(mount).render(<WidgetApp config={config} />);
}

declare global {
  interface Window {
    EFetchWidget?: { init: () => void };
  }
}

window.EFetchWidget = {
  init: mountWidget,
};

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", mountWidget);
} else {
  mountWidget();
}
