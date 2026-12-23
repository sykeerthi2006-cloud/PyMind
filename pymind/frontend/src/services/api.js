const API_BASE = import.meta.env.VITE_API_BASE_URL || "/api";

async function handleResponse(response) {
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const message = data.detail || `Request failed with status ${response.status}`;
    throw new Error(message);
  }
  return data;
}

export async function sendChatQuestion(question, history = []) {
  const response = await fetch(`${API_BASE}/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ question, history }),
  });
  return handleResponse(response);
}

export async function fetchHealth() {
  const response = await fetch(`${API_BASE}/health`);
  return handleResponse(response);
}

export async function fetchKnowledgeBase(category = "") {
  const query = category ? `?category=${encodeURIComponent(category)}` : "";
  const response = await fetch(`${API_BASE}/knowledge-base${query}`);
  return handleResponse(response);
}
