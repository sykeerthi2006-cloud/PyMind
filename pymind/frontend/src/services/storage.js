const KEYS = {
  CONVERSATIONS: "pymind_conversations_v1",
  ACTIVE_ID: "pymind_active_conversation_v1",
  THEME: "pymind_theme_v1",
  SETTINGS: "pymind_settings_v1",
};

const DEFAULT_SETTINGS = {
  userName: "Python Learner",
  showTopicBadge: true,
  showConfidence: true,
};

export function loadConversations() {
  try {
    const raw = localStorage.getItem(KEYS.CONVERSATIONS);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveConversations(conversations) {
  localStorage.setItem(KEYS.CONVERSATIONS, JSON.stringify(conversations));
}

export function loadActiveConversationId() {
  return localStorage.getItem(KEYS.ACTIVE_ID) || null;
}

export function saveActiveConversationId(id) {
  if (id) {
    localStorage.setItem(KEYS.ACTIVE_ID, id);
  } else {
    localStorage.removeItem(KEYS.ACTIVE_ID);
  }
}

export function loadTheme() {
  const saved = localStorage.getItem(KEYS.THEME);
  if (saved === "light" || saved === "dark") return saved;
  if (typeof window !== "undefined" && window.matchMedia("(prefers-color-scheme: dark)").matches) {
    return "dark";
  }
  return "light";
}

export function saveTheme(theme) {
  localStorage.setItem(KEYS.THEME, theme);
}

export function loadSettings() {
  try {
    const raw = localStorage.getItem(KEYS.SETTINGS);
    return raw ? { ...DEFAULT_SETTINGS, ...JSON.parse(raw) } : DEFAULT_SETTINGS;
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(settings) {
  localStorage.setItem(KEYS.SETTINGS, JSON.stringify(settings));
}
