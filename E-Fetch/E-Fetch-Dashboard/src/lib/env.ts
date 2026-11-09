const DEFAULT_API_BASE = "http://127.0.0.1:8742/api/v1";
const DEFAULT_API_ORIGIN = "http://127.0.0.1:8742";
const DEFAULT_WIDGET_SCRIPT = "http://127.0.0.1:8742/static/efetch-widget.js";

export function getApiBaseUrl(): string {
  const base = process.env.NEXT_PUBLIC_API_BASE_URL?.trim();
  return base && base.length > 0 ? base.replace(/\/$/, "") : DEFAULT_API_BASE;
}

export function getApiOrigin(): string {
  const origin = process.env.NEXT_PUBLIC_API_ORIGIN?.trim();
  if (origin && origin.length > 0) {
    return origin.replace(/\/$/, "");
  }
  const base = getApiBaseUrl();
  return base.replace(/\/api\/v1\/?$/, "") || DEFAULT_API_ORIGIN;
}

export function getWidgetScriptUrl(): string {
  const url = process.env.NEXT_PUBLIC_WIDGET_SCRIPT_URL?.trim();
  return url && url.length > 0 ? url : DEFAULT_WIDGET_SCRIPT;
}
