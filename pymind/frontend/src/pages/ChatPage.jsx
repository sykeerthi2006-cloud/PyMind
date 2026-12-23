import { useEffect, useRef, useState } from "react";
import {
  Crown,
  Download,
  Menu,
  Moon,
  PanelLeftOpen,
  Sparkles,
  Sun,
} from "lucide-react";
import ChatInput from "../components/ChatInput";
import ConfirmDialog from "../components/ConfirmDialog";
import KnowledgeModal from "../components/KnowledgeModal";
import MessageBubble from "../components/MessageBubble";
import SettingsModal from "../components/SettingsModal";
import Sidebar from "../components/Sidebar";
import SubscriptionModal from "../components/SubscriptionModal";
import WelcomeScreen from "../components/WelcomeScreen";
import { useConversations } from "../hooks/useConversations";
import { fetchHealth, sendChatQuestion } from "../services/api";
import { loadSettings, saveSettings } from "../services/storage";

function makeMessageId() {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

export default function ChatPage({ user, onSignOut, onChangePlan, theme, toggleTheme }) {
  const {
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
  } = useConversations();

  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isKnowledgeOpen, setIsKnowledgeOpen] = useState(false);
  const [isSubscriptionOpen, setIsSubscriptionOpen] = useState(false);
  const [isClearConfirmOpen, setIsClearConfirmOpen] = useState(false);
  const [settings, setSettings] = useState(loadSettings);
  const [backendOnline, setBackendOnline] = useState(true);

  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    fetchHealth()
      .then(() => setBackendOnline(true))
      .catch(() => setBackendOnline(false));
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [activeConversation?.messages?.length, isLoading]);

  // Keyboard shortcuts: Ctrl+Shift+O -> New Chat
  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === "o") {
        e.preventDefault();
        startNewChat();
        inputRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [startNewChat]);

  const handleSaveSettings = (nextSettings) => {
    setSettings(nextSettings);
    saveSettings(nextSettings);
  };

  const submitQuestion = async (rawQuestion) => {
    const trimmed = rawQuestion.trim();
    if (!trimmed || isLoading) return;

    let targetConvId = activeId;
    let priorMessages = activeConversation?.messages || [];

    if (!targetConvId) {
      const created = createConversation(trimmed);
      targetConvId = created.id;
      priorMessages = [];
    }

    const userMessage = {
      id: makeMessageId(),
      role: "user",
      content: trimmed,
      timestamp: new Date().toISOString(),
    };

    appendMessages(targetConvId, [userMessage], trimmed);
    setInput("");
    setIsLoading(true);

    try {
      const historyPayload = priorMessages.slice(-8).map((m) => ({
        role: m.role,
        content: m.content,
      }));
      const data = await sendChatQuestion(trimmed, historyPayload);
      setBackendOnline(true);

      const assistantMessage = {
        id: makeMessageId(),
        role: "assistant",
        content: data.answer,
        matchedTopic: data.matched_topic,
        confidence: data.confidence,
        status: data.status,
        suggestions: data.suggestions || [],
        feedback: null,
        timestamp: new Date().toISOString(),
      };
      appendMessages(targetConvId, [assistantMessage]);
    } catch (err) {
      setBackendOnline(false);
      const errorMessage = {
        id: makeMessageId(),
        role: "assistant",
        content: `Unable to reach the PyMind backend server.\n\n**Details:** ${
          err.message || "Network error"
        }\n\nPlease make sure the Python backend is running on port \`8000\` and try again.`,
        isError: true,
        feedback: null,
        timestamp: new Date().toISOString(),
      };
      appendMessages(targetConvId, [errorMessage]);
    } finally {
      setIsLoading(false);
      inputRef.current?.focus();
    }
  };

  const handleRegenerate = async (assistantMsgId) => {
    if (!activeConversation || isLoading) return;
    const msgs = activeConversation.messages;
    const idx = msgs.findIndex((m) => m.id === assistantMsgId);
    if (idx <= 0) return;

    // Find the preceding user message
    let userMsg = null;
    for (let i = idx - 1; i >= 0; i--) {
      if (msgs[i].role === "user") {
        userMsg = msgs[i];
        break;
      }
    }
    if (!userMsg) return;

    setIsLoading(true);
    try {
      const historyPayload = msgs.slice(0, idx - 1).slice(-8).map((m) => ({
        role: m.role,
        content: m.content,
      }));
      const data = await sendChatQuestion(userMsg.content, historyPayload);
      setBackendOnline(true);

      replaceMessage(activeConversation.id, assistantMsgId, {
        content: data.answer,
        matchedTopic: data.matched_topic,
        confidence: data.confidence,
        status: data.status,
        suggestions: data.suggestions || [],
        isError: false,
        timestamp: new Date().toISOString(),
      });
    } catch (err) {
      setBackendOnline(false);
      replaceMessage(activeConversation.id, assistantMsgId, {
        content: `Regeneration failed: ${err.message || "Network error"}`,
        isError: true,
        timestamp: new Date().toISOString(),
      });
    } finally {
      setIsLoading(false);
    }
  };

  const messages = activeConversation?.messages || [];
  const lastAssistantId = [...messages].reverse().find((m) => m.role === "assistant")?.id;

  return (
    <div className="flex h-screen w-full overflow-hidden bg-zinc-50/40 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100">
      <Sidebar
        conversations={conversations}
        activeId={activeId}
        onNewChat={startNewChat}
        onSelectConversation={selectConversation}
        onRenameConversation={renameConversation}
        onDeleteConversation={deleteConversation}
        onRequestClearAll={() => setIsClearConfirmOpen(true)}
        onOpenSettings={() => setIsSettingsOpen(true)}
        onOpenKnowledge={() => setIsKnowledgeOpen(true)}
        theme={theme}
        onToggleTheme={toggleTheme}
        settings={settings}
        user={user}
        onOpenSubscription={() => setIsSubscriptionOpen(true)}
        onSignOut={onSignOut}
        isCollapsed={isSidebarCollapsed}
        onToggleCollapse={() => setIsSidebarCollapsed((prev) => !prev)}
        isMobileOpen={isMobileSidebarOpen}
        onCloseMobile={() => setIsMobileSidebarOpen(false)}
      />

      {/* Main Chat Area */}
      <div className="flex min-w-0 flex-1 flex-col bg-white dark:bg-zinc-950">
        {/* Top Bar */}
        <header className="flex h-13 shrink-0 items-center justify-between border-b border-zinc-200/80 dark:border-zinc-800/80 px-3 sm:px-5">
          <div className="flex min-w-0 items-center gap-2">
            <button
              type="button"
              onClick={() => setIsMobileSidebarOpen(true)}
              className="rounded-lg p-1.5 text-zinc-500 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-zinc-800 md:hidden cursor-pointer"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>

            {isSidebarCollapsed && (
              <button
                type="button"
                onClick={() => setIsSidebarCollapsed(false)}
                className="hidden md:inline-flex rounded-lg p-1.5 text-zinc-500 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-zinc-800 cursor-pointer"
                aria-label="Expand sidebar"
                title="Expand sidebar"
              >
                <PanelLeftOpen className="h-4 w-4" />
              </button>
            )}

            <h2 className="truncate text-sm font-medium text-zinc-800 dark:text-zinc-200">
              {activeConversation ? activeConversation.title : "PyMind — Python Assistant"}
            </h2>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setIsSubscriptionOpen(true)}
              className="hidden sm:inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 text-[11px] font-medium text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/20 transition-colors cursor-pointer"
              title="Manage subscription plan"
            >
              <Crown className="h-3 w-3" />
              <span>
                {user?.plan === "pro"
                  ? "Pro"
                  : user?.plan === "trial"
                    ? "Plus (1-Mo Free)"
                    : "Free Plan"}
              </span>
            </button>

            <span
              className="hidden sm:inline-flex items-center gap-1.5 rounded-full border border-zinc-200 dark:border-zinc-800 px-2.5 py-1 text-[11px] font-medium text-zinc-500 dark:text-zinc-400"
              title={backendOnline ? "Backend API connected" : "Backend API offline"}
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  backendOnline ? "bg-emerald-500" : "bg-red-500"
                }`}
              />
              {backendOnline ? "API Ready" : "API Offline"}
            </span>

            {activeConversation && messages.length > 0 && (
              <button
                type="button"
                onClick={() => exportConversationAsMarkdown(activeConversation)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 dark:border-zinc-800 px-2.5 py-1.5 text-xs font-medium text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
                title="Export conversation as Markdown"
              >
                <Download className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Export</span>
              </button>
            )}

            <button
              type="button"
              onClick={toggleTheme}
              className="rounded-lg p-1.5 text-zinc-500 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-zinc-800 md:hidden cursor-pointer"
              aria-label="Toggle theme"
            >
              {theme === "dark" ? (
                <Sun className="h-4 w-4 text-amber-400" />
              ) : (
                <Moon className="h-4 w-4" />
              )}
            </button>
          </div>
        </header>

        {/* Messages or Welcome Screen */}
        <main className="flex-1 overflow-y-auto">
          {!activeConversation || messages.length === 0 ? (
            <div className="flex min-h-full flex-col justify-center">
              <WelcomeScreen onSelectQuestion={(q) => submitQuestion(q)} />
            </div>
          ) : (
            <div className="mx-auto w-full max-w-3xl space-y-6 px-4 py-6 sm:px-6">
              {messages.map((msg) => (
                <MessageBubble
                  key={msg.id}
                  message={msg}
                  theme={theme}
                  settings={settings}
                  onRegenerate={handleRegenerate}
                  onFeedback={(msgId, fb) =>
                    setMessageFeedback(activeConversation.id, msgId, fb)
                  }
                  onSelectSuggestion={(q) => submitQuestion(q)}
                  isLastAssistant={msg.id === lastAssistantId}
                  isLoading={isLoading}
                />
              ))}

              {isLoading && (
                <div className="flex items-start gap-3">
                  <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-emerald-500/15 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400">
                    <Sparkles className="h-3.5 w-3.5" />
                  </div>
                  <div className="rounded-2xl rounded-tl-sm border border-zinc-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 px-4 py-3">
                    <div className="flex items-center gap-1.5">
                      <span className="typing-dot h-2 w-2 rounded-full bg-emerald-500" />
                      <span className="typing-dot h-2 w-2 rounded-full bg-emerald-500" />
                      <span className="typing-dot h-2 w-2 rounded-full bg-emerald-500" />
                    </div>
                  </div>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>
          )}
        </main>

        {/* Bottom Input */}
        <ChatInput
          value={input}
          onChange={setInput}
          onSend={() => submitQuestion(input)}
          isLoading={isLoading}
          inputRef={inputRef}
        />
      </div>

      {/* Modals */}
      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        settings={settings}
        onSaveSettings={handleSaveSettings}
        theme={theme}
        onToggleTheme={toggleTheme}
        onRequestClearAll={() => setIsClearConfirmOpen(true)}
      />

      <KnowledgeModal
        isOpen={isKnowledgeOpen}
        onClose={() => setIsKnowledgeOpen(false)}
        onSelectQuestion={(q) => submitQuestion(q)}
      />

      <SubscriptionModal
        isOpen={isSubscriptionOpen}
        onClose={() => setIsSubscriptionOpen(false)}
        currentPlan={user?.plan || "trial"}
        trialEndsAt={user?.trialEndsAt}
        onSelectPlan={onChangePlan}
      />

      <ConfirmDialog
        isOpen={isClearConfirmOpen}
        title="Clear all conversations?"
        message="This will permanently remove all saved chat history from your browser. This action cannot be undone."
        confirmLabel="Clear History"
        onConfirm={() => {
          clearAllConversations();
          setIsClearConfirmOpen(false);
        }}
        onCancel={() => setIsClearConfirmOpen(false)}
      />
    </div>
  );
}
