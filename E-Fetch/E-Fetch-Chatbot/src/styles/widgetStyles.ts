/** Injected once into the shadow root — host page CSS cannot pierce this. */
export const WIDGET_CSS = `
:host {
  all: initial;
  font-family: Inter, system-ui, -apple-system, sans-serif;
}
*, *::before, *::after {
  box-sizing: border-box;
}
.efetch-root {
  position: fixed;
  inset: 0;
  pointer-events: none;
  z-index: 2147483646;
}
.efetch-root > * {
  pointer-events: auto;
}
.efetch-launcher {
  position: fixed;
  bottom: 20px;
  right: 20px;
  width: 56px;
  height: 56px;
  border: none;
  border-radius: 9999px;
  cursor: pointer;
  color: #fff;
  font-size: 24px;
  background: linear-gradient(135deg, #4f46e5, #22d3ee);
  box-shadow: 0 8px 28px rgba(79, 70, 229, 0.4);
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}
.efetch-launcher:hover {
  transform: scale(1.05);
  box-shadow: 0 10px 32px rgba(34, 211, 238, 0.45);
}
.efetch-drawer {
  position: fixed;
  bottom: 88px;
  right: 20px;
  width: min(400px, calc(100vw - 32px));
  height: min(520px, calc(100vh - 120px));
  display: flex;
  flex-direction: column;
  border-radius: 16px;
  border: 1px solid #e2e8f0;
  background: #fff;
  box-shadow: 0 16px 48px rgba(15, 23, 42, 0.14);
  overflow: hidden;
  opacity: 0;
  transform: translateY(12px) scale(0.98);
  pointer-events: none;
  transition: opacity 0.2s ease, transform 0.2s ease;
}
.efetch-drawer.open {
  opacity: 1;
  transform: translateY(0) scale(1);
  pointer-events: auto;
}
.efetch-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 12px 14px;
  border-bottom: 1px solid #f1f5f9;
  background: #f8fafc;
}
.efetch-header h2 {
  margin: 0;
  font-size: 15px;
  font-weight: 600;
  color: #0f172a;
}
.efetch-header-actions {
  display: flex;
  gap: 4px;
}
.efetch-icon-btn {
  border: none;
  background: transparent;
  color: #64748b;
  cursor: pointer;
  padding: 4px 8px;
  border-radius: 8px;
  font-size: 12px;
}
.efetch-icon-btn:hover {
  background: #e2e8f0;
  color: #0f172a;
}
.efetch-messages {
  flex: 1;
  overflow-y: auto;
  padding: 12px;
  background: #fff;
}
.efetch-empty {
  text-align: center;
  color: #64748b;
  font-size: 13px;
  padding: 24px 12px;
}
.efetch-msg {
  margin-bottom: 10px;
  max-width: 92%;
  font-size: 14px;
  line-height: 1.45;
}
.efetch-msg-user {
  margin-left: auto;
  background: #eef2ff;
  color: #1e293b;
  padding: 8px 10px;
  border-radius: 12px 12px 4px 12px;
}
.efetch-msg-bot {
  background: #f1f5f9;
  color: #0f172a;
  padding: 8px 10px;
  border-radius: 12px 12px 12px 4px;
}
.efetch-msg-error {
  background: #fef2f2;
  color: #b91c1c;
}
.efetch-sources {
  margin-top: 6px;
  font-size: 11px;
  color: #64748b;
}
.efetch-sources a {
  color: #4f46e5;
}
.efetch-typing {
  display: flex;
  gap: 4px;
  padding: 4px 0 8px;
}
.efetch-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #94a3b8;
  animation: efetch-bounce 1.2s infinite ease-in-out;
}
.efetch-dot:nth-child(2) { animation-delay: 0.15s; }
.efetch-dot:nth-child(3) { animation-delay: 0.3s; }
@keyframes efetch-bounce {
  0%, 80%, 100% { transform: translateY(0); opacity: 0.4; }
  40% { transform: translateY(-4px); opacity: 1; }
}
.efetch-form {
  display: flex;
  gap: 8px;
  padding: 10px;
  border-top: 1px solid #f1f5f9;
  background: #fff;
}
.efetch-input {
  flex: 1;
  border: 1px solid #e2e8f0;
  border-radius: 10px;
  padding: 8px 10px;
  font-size: 14px;
  font-family: inherit;
  outline: none;
}
.efetch-input:focus {
  border-color: #a5b4fc;
  box-shadow: 0 0 0 3px rgba(99, 102, 241, 0.15);
}
.efetch-send {
  border: none;
  border-radius: 10px;
  padding: 8px 14px;
  background: #4f46e5;
  color: #fff;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  font-family: inherit;
}
.efetch-send:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
`;
