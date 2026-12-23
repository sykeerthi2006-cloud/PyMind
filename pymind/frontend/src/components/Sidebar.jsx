import { useState } from "react";
import {
  BookOpen,
  Check,
  Crown,
  LogOut,
  MessageSquare,
  Moon,
  PanelLeftClose,
  Pencil,
  Plus,
  Search,
  Settings,
  Sun,
  Trash2,
  User,
  X,
} from "lucide-react";
import Logo from "./Logo";
import { getTrialDaysRemaining } from "../services/auth";

export default function Sidebar({
  conversations,
  activeId,
  onNewChat,
  onSelectConversation,
  onRenameConversation,
  onDeleteConversation,
  onRequestClearAll,
  onOpenSettings,
  onOpenKnowledge,
  theme,
  onToggleTheme,
  settings,
  user,
  onOpenSubscription,
  onSignOut,
  isCollapsed,
  onToggleCollapse,
  isMobileOpen,
  onCloseMobile,
}) {
  const [searchQuery, setSearchQuery] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [editTitle, setEditTitle] = useState("");

  const filtered = conversations.filter((conv) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      conv.title.toLowerCase().includes(q) ||
      conv.messages.some((m) => m.content.toLowerCase().includes(q))
    );
  });

  const startRename = (e, conv) => {
    e.stopPropagation();
    setEditingId(conv.id);
    setEditTitle(conv.title);
  };

  const commitRename = (id) => {
    if (editTitle.trim()) {
      onRenameConversation(id, editTitle.trim());
    }
    setEditingId(null);
  };

  const sidebarContent = (
    <div className="flex h-full flex-col bg-zinc-50 dark:bg-zinc-900 border-r border-zinc-200 dark:border-zinc-800 select-none">
      {/* Header */}
      <div className="flex items-center justify-between px-3.5 py-3 border-b border-zinc-200/80 dark:border-zinc-800/80">
        <Logo />
        <button
          type="button"
          onClick={isMobileOpen ? onCloseMobile : onToggleCollapse}
          className="rounded-lg p-1.5 text-zinc-500 hover:bg-zinc-200/70 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100 transition-colors cursor-pointer"
          aria-label="Collapse sidebar"
          title="Collapse sidebar"
        >
          {isMobileOpen ? (
            <X className="h-4 w-4" />
          ) : (
            <PanelLeftClose className="h-4 w-4" />
          )}
        </button>
      </div>

      {/* New Chat & Search */}
      <div className="space-y-2.5 p-3">
        <button
          type="button"
          onClick={() => {
            onNewChat();
            onCloseMobile();
          }}
          className="flex w-full items-center justify-between rounded-xl bg-zinc-900 dark:bg-zinc-100 px-3.5 py-2.5 text-sm font-medium text-white dark:text-zinc-950 hover:opacity-90 transition-opacity cursor-pointer"
        >
          <span className="flex items-center gap-2">
            <Plus className="h-4 w-4" />
            New Chat
          </span>
          <kbd className="hidden sm:inline-block rounded bg-white/15 dark:bg-zinc-900/15 px-1.5 py-0.5 text-[10px] font-normal">
            Ctrl+Shift+O
          </kbd>
        </button>

        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search conversations..."
            className="w-full rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950/60 py-1.5 pl-8 pr-7 text-xs text-zinc-800 dark:text-zinc-200 placeholder-zinc-400 focus:border-emerald-500 focus:outline-none"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              className="absolute right-2 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 cursor-pointer"
              aria-label="Clear search"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* History list */}
      <div className="flex items-center justify-between px-4 pb-1.5">
        <span className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
          History ({filtered.length})
        </span>
        {conversations.length > 0 && (
          <button
            type="button"
            onClick={onRequestClearAll}
            className="text-[11px] font-medium text-zinc-400 hover:text-red-500 dark:text-zinc-500 dark:hover:text-red-400 transition-colors cursor-pointer"
          >
            Clear all
          </button>
        )}
      </div>

      <div className="flex-1 overflow-y-auto px-2 pb-2 space-y-0.5">
        {filtered.length === 0 ? (
          <div className="px-3 py-8 text-center text-xs text-zinc-400 dark:text-zinc-500">
            {searchQuery
              ? "No matching conversations."
              : "No conversations yet. Ask a Python question to start!"}
          </div>
        ) : (
          filtered.map((conv) => {
            const isActive = conv.id === activeId;
            const isEditing = editingId === conv.id;

            return (
              <div
                key={conv.id}
                onClick={() => {
                  if (!isEditing) {
                    onSelectConversation(conv.id);
                    onCloseMobile();
                  }
                }}
                className={`group flex items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-xs transition-colors cursor-pointer ${
                  isActive
                    ? "bg-zinc-200/80 dark:bg-zinc-800 text-zinc-950 dark:text-white font-medium"
                    : "text-zinc-600 dark:text-zinc-400 hover:bg-zinc-200/50 dark:hover:bg-zinc-800/60 hover:text-zinc-900 dark:hover:text-zinc-100"
                }`}
              >
                <div className="flex min-w-0 flex-1 items-center gap-2">
                  <MessageSquare className="h-3.5 w-3.5 shrink-0 opacity-70" />
                  {isEditing ? (
                    <input
                      type="text"
                      value={editTitle}
                      autoFocus
                      onChange={(e) => setEditTitle(e.target.value)}
                      onClick={(e) => e.stopPropagation()}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") commitRename(conv.id);
                        if (e.key === "Escape") setEditingId(null);
                      }}
                      onBlur={() => commitRename(conv.id)}
                      className="w-full rounded bg-white dark:bg-zinc-950 px-1.5 py-0.5 text-xs text-zinc-900 dark:text-zinc-100 border border-emerald-500 focus:outline-none"
                    />
                  ) : (
                    <span className="truncate">{conv.title}</span>
                  )}
                </div>

                {!isEditing && (
                  <div className="flex shrink-0 items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      type="button"
                      onClick={(e) => startRename(e, conv)}
                      className="rounded p-1 hover:bg-zinc-300/70 dark:hover:bg-zinc-700 cursor-pointer"
                      aria-label="Rename conversation"
                      title="Rename"
                    >
                      <Pencil className="h-3 w-3" />
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onDeleteConversation(conv.id);
                      }}
                      className="rounded p-1 hover:bg-red-500/15 hover:text-red-500 cursor-pointer"
                      aria-label="Delete conversation"
                      title="Delete"
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </div>
                )}

                {isEditing && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      commitRename(conv.id);
                    }}
                    className="rounded p-1 text-emerald-500 hover:bg-emerald-500/10 cursor-pointer"
                    aria-label="Save name"
                  >
                    <Check className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* Footer: Knowledge Base, Settings, Theme, Profile */}
      <div className="border-t border-zinc-200/80 dark:border-zinc-800/80 p-2.5 space-y-1">
        <button
          type="button"
          onClick={() => {
            onOpenKnowledge();
            onCloseMobile();
          }}
          className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-xs font-medium text-zinc-600 dark:text-zinc-300 hover:bg-zinc-200/60 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
        >
          <BookOpen className="h-4 w-4 text-emerald-500" />
          <span>Python Topics Explorer</span>
        </button>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={onOpenSettings}
            className="flex flex-1 items-center gap-2.5 rounded-lg px-2.5 py-2 text-xs font-medium text-zinc-600 dark:text-zinc-300 hover:bg-zinc-200/60 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
          >
            <Settings className="h-4 w-4" />
            <span>Settings</span>
          </button>

          <button
            type="button"
            onClick={onToggleTheme}
            className="flex items-center justify-center rounded-lg p-2 text-zinc-600 dark:text-zinc-300 hover:bg-zinc-200/60 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
            aria-label="Toggle theme"
            title={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
          >
            {theme === "dark" ? (
              <Sun className="h-4 w-4 text-amber-400" />
            ) : (
              <Moon className="h-4 w-4" />
            )}
          </button>
        </div>

        {/* Subscription Plan Banner */}
        <button
          type="button"
          onClick={() => {
            onOpenSubscription();
            onCloseMobile();
          }}
          className="flex w-full items-center justify-between gap-2 rounded-lg border border-emerald-500/25 bg-emerald-500/8 px-2.5 py-2 text-xs font-medium text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/15 transition-colors cursor-pointer"
        >
          <span className="flex items-center gap-2">
            <Crown className="h-3.5 w-3.5 text-emerald-500" />
            <span>
              {user?.plan === "pro"
                ? "PyMind Pro"
                : user?.plan === "trial"
                  ? "Plus • 1-Mo Free"
                  : "Upgrade Plan"}
            </span>
          </span>
          {user?.plan === "trial" && (
            <span className="rounded bg-emerald-500/20 px-1.5 py-0.5 text-[10px]">
              {getTrialDaysRemaining(user?.trialEndsAt)}d left
            </span>
          )}
        </button>

        {/* User profile & Sign Out */}
        <div className="flex items-center gap-2.5 rounded-lg px-2.5 py-2 mt-1 bg-zinc-100/80 dark:bg-zinc-800/50">
          <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
            <User className="h-3.5 w-3.5" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-medium text-zinc-800 dark:text-zinc-200">
              {user?.name || settings?.userName || "Python Learner"}
            </p>
            <p className="truncate text-[10px] text-zinc-400 dark:text-zinc-500">
              {user?.email || "Local Knowledge Mode"}
            </p>
          </div>
          <button
            type="button"
            onClick={onSignOut}
            className="rounded-lg p-1.5 text-zinc-400 hover:bg-zinc-200/70 hover:text-red-500 dark:hover:bg-zinc-700 dark:hover:text-red-400 transition-colors cursor-pointer"
            aria-label="Sign out"
            title="Sign out"
          >
            <LogOut className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop sidebar */}
      <aside
        className={`hidden md:block shrink-0 transition-all duration-200 ${
          isCollapsed ? "w-0 overflow-hidden" : "w-72"
        }`}
      >
        {sidebarContent}
      </aside>

      {/* Mobile drawer */}
      {isMobileOpen && (
        <div className="fixed inset-0 z-50 flex md:hidden">
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-xs"
            onClick={onCloseMobile}
          />
          <aside className="relative z-10 w-72 max-w-[85vw] h-full shadow-xl">
            {sidebarContent}
          </aside>
        </div>
      )}
    </>
  );
}
