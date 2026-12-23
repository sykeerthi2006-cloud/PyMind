import { useCallback, useEffect, useState } from "react";
import {
  loadActiveConversationId,
  loadConversations,
  saveActiveConversationId,
  saveConversations,
} from "../services/storage";

function generateId() {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

function deriveTitle(text) {
  const clean = text.trim().replace(/\s+/g, " ");
  return clean.length > 42 ? `${clean.slice(0, 42)}...` : clean;
}

export function useConversations() {
  const [conversations, setConversations] = useState(loadConversations);
  const [activeId, setActiveId] = useState(loadActiveConversationId);

  useEffect(() => {
    saveConversations(conversations);
  }, [conversations]);

  useEffect(() => {
    saveActiveConversationId(activeId);
  }, [activeId]);

  const activeConversation = conversations.find((c) => c.id === activeId) || null;

  const createConversation = useCallback((firstQuestion = "") => {
    const now = new Date().toISOString();
    const newConv = {
      id: generateId(),
      title: firstQuestion ? deriveTitle(firstQuestion) : "New Chat",
      createdAt: now,
      updatedAt: now,
      messages: [],
    };
    setConversations((prev) => [newConv, ...prev]);
    setActiveId(newConv.id);
    return newConv;
  }, []);

  const startNewChat = useCallback(() => {
    setActiveId(null);
  }, []);

  const selectConversation = useCallback((id) => {
    setActiveId(id);
  }, []);

  const appendMessages = useCallback((convId, newMessages, firstQuestionTitle = null) => {
    const now = new Date().toISOString();
    setConversations((prev) =>
      prev.map((conv) => {
        if (conv.id !== convId) return conv;
        const updatedTitle =
          conv.messages.length === 0 && firstQuestionTitle
            ? deriveTitle(firstQuestionTitle)
            : conv.title;
        return {
          ...conv,
          title: updatedTitle,
          updatedAt: now,
          messages: [...conv.messages, ...newMessages],
        };
      })
    );
  }, []);

  const replaceMessage = useCallback((convId, messageId, updates) => {
    setConversations((prev) =>
      prev.map((conv) => {
        if (conv.id !== convId) return conv;
        return {
          ...conv,
          updatedAt: new Date().toISOString(),
          messages: conv.messages.map((msg) =>
            msg.id === messageId ? { ...msg, ...updates } : msg
          ),
        };
      })
    );
  }, []);

  const setMessageFeedback = useCallback((convId, messageId, feedback) => {
    setConversations((prev) =>
      prev.map((conv) => {
        if (conv.id !== convId) return conv;
        return {
          ...conv,
          messages: conv.messages.map((msg) =>
            msg.id === messageId
              ? { ...msg, feedback: msg.feedback === feedback ? null : feedback }
              : msg
          ),
        };
      })
    );
  }, []);

  const renameConversation = useCallback((id, newTitle) => {
    const trimmed = newTitle.trim();
    if (!trimmed) return;
    setConversations((prev) =>
      prev.map((conv) => (conv.id === id ? { ...conv, title: trimmed } : conv))
    );
  }, []);

  const deleteConversation = useCallback(
    (id) => {
      setConversations((prev) => prev.filter((conv) => conv.id !== id));
      if (activeId === id) {
        setActiveId(null);
      }
    },
    [activeId]
  );

  const clearAllConversations = useCallback(() => {
    setConversations([]);
    setActiveId(null);
  }, []);

  const exportConversationAsMarkdown = useCallback((conv) => {
    if (!conv) return;
    const lines = [
      `# ${conv.title}`,
      `*Exported from PyMind — ${new Date().toLocaleString()}*`,
      "",
      "---",
      "",
    ];
    for (const msg of conv.messages) {
      const roleLabel = msg.role === "user" ? "You" : "PyMind";
      const time = msg.timestamp ? new Date(msg.timestamp).toLocaleTimeString() : "";
      lines.push(`### ${roleLabel}${time ? ` (${time})` : ""}`);
      lines.push("");
      lines.push(msg.content);
      lines.push("");
    }
    const blob = new Blob([lines.join("\n")], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    const safeName = conv.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    a.download = `${safeName || "pymind-chat"}.md`;
    a.click();
    URL.revokeObjectURL(url);
  }, []);

  return {
    conversations,
    activeConversation,
    activeId,
    createConversation,
    startNewChat,
    selectConversation,
    appendMessages,
    replaceMessage,
    setMessageFeedback,
    renameConversation,
    deleteConversation,
    clearAllConversations,
    exportConversationAsMarkdown,
  };
}
