# E-Fetch Chatbot (embed widget)

Vite-built React IIFE bundle (`efetch-widget.js`) that mounts in an **open Shadow DOM** on the host page: floating launcher, chat drawer, `sessionStorage` history, and `POST /api/v1/chatbots/{id}/chat`.

## Build and copy to backend

```bash
npm install
npm run build
```

This writes `dist/efetch-widget.js` and copies it to `../E-Fetch-backend/static/efetch-widget.js`. Restart or run uvicorn so `/static/efetch-widget.js` is served.

Widget-only build (no copy): `npm run build:widget-only`.

## Embed snippet

```html
<script
  src="https://YOUR_HOST/static/efetch-widget.js"
  data-chatbot-id="CHATBOT_UUID"
  data-api-base="https://YOUR_HOST/api/v1"
  data-title="Support"
  async
></script>
```

| Attribute | Required | Description |
|-----------|----------|-------------|
| `data-chatbot-id` | yes | Chatbot UUID |
| `data-api-base` | no | Defaults to script origin + `/api/v1` |
| `data-title` | no | Drawer header (default: "Chat with us") |

## CORS

Browser embeds call the API from the **customer site origin**. Add every origin to `CORS_ORIGINS` on the backend (see `.env.example`). Embed only when ingest status is **ready**.

## Local dev

```bash
npm run dev
# open http://127.0.0.1:5173/?chatbotId=YOUR_UUID
```

## Embed smoke test

1. Build widget and run API on port `8742`.
2. Edit `demo/embed-test.html` with a ready chatbot id.
3. Serve the demo folder on another port and add that origin to `CORS_ORIGINS`, e.g. `python3 -m http.server 8765 --bind 127.0.0.1` from `demo/`.
4. Open `http://127.0.0.1:8765/embed-test.html`.
