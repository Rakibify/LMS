import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";

window.addEventListener('error', (e) => {
  console.error('Global error:', e.error);
});

window.addEventListener('unhandledrejection', (e) => {
  console.error('Unhandled promise rejection:', e.reason);
});

const rootEl = document.getElementById("root");
if (!rootEl) {
  document.body.innerHTML = '<div style="color:red;padding:20px">Root element not found!</div>';
} else {
  try {
    createRoot(rootEl).render(<App />);
  } catch (e) {
    console.error('Render error:', e);
    rootEl.innerHTML = `<div style="color:red;padding:20px;font-family:sans-serif">
      <h2>App failed to load</h2>
      <pre>${e instanceof Error ? e.message : String(e)}</pre>
    </div>`;
  }
}
