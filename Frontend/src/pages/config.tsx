// Central place for the backend API base URL.
// Auto-detects local development vs production (Render)

const isLocalhost = Boolean(
  window.location.hostname === "localhost" ||
  window.location.hostname === "127.0.0.1" ||
  window.location.hostname === "[::1]"
);

export const API_BASE_URL = isLocalhost
  ? "http://127.0.0.1:8000"
  : "https://ai-career-recommendation-system-186c.onrender.com";
