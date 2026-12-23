import { useState } from "react";
import {
  Check,
  Copy,
  RefreshCw,
  Sparkles,
  ThumbsDown,
  ThumbsUp,
  User,
} from "lucide-react";
import MarkdownRenderer from "./MarkdownRenderer";

function formatTimestamp(isoString) {
  if (!isoString) return "";
  try {
    return new Date(isoString).toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return "";
  }
}

export default function MessageBubble({
  message,
  theme,
  settings,
  onRegenerate,
  onFeedback,
  onSelectSuggestion,
  isLastAssistant,
  isLoading,
}) {
  const [copied, setCopied] = useState(false);
  const isUser = message.role === "user";

  const handleCopyAnswer = async () => {
    try {
      await navigator.clipboard.writeText(message.content);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore if clipboard permission denied
    }
  };

  if (isUser) {
    return (
      <div className="flex justify-end">
        <div className="flex max-w-[85%] sm:max-w-[75%] items-start gap-2.5">
          <div className="flex flex-col items-end">
            <div className="rounded-2xl rounded-tr-sm bg-zinc-900 dark:bg-zinc-800 px-4 py-2.5 text-sm sm:text-[15px] leading-relaxed text-white shadow-xs">
              <p className="whitespace-pre-wrap break-words">{message.content}</p>
            </div>
            <span className="mt-1 px-1 text-[11px] text-zinc-400 dark:text-zinc-500">
              {formatTimestamp(message.timestamp)}
            </span>
          </div>
          <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-zinc-200 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300 mt-0.5">
            <User className="h-3.5 w-3.5" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex justify-start">
      <div className="flex w-full max-w-3xl items-start gap-3">
        <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-emerald-500/15 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400 mt-0.5">
          <Sparkles className="h-3.5 w-3.5" />
        </div>

        <div className="min-w-0 flex-1">
          <div className="mb-1 flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-zinc-800 dark:text-zinc-200">
              PyMind
            </span>
            {settings?.showTopicBadge && message.matchedTopic && (
              <span className="inline-flex items-center rounded-full bg-zinc-100 dark:bg-zinc-800/90 border border-zinc-200 dark:border-zinc-700/70 px-2 py-0.5 text-[11px] font-medium text-zinc-600 dark:text-zinc-300">
                {message.matchedTopic}
              </span>
            )}
            {settings?.showConfidence &&
              typeof message.confidence === "number" &&
              message.confidence > 0 &&
              message.status !== "greeting" && (
                <span className="text-[11px] text-zinc-400 dark:text-zinc-500">
                  {Math.round(message.confidence * 100)}% match
                </span>
              )}
            <span className="text-[11px] text-zinc-400 dark:text-zinc-500">
              {formatTimestamp(message.timestamp)}
            </span>
          </div>

          <div
            className={`rounded-2xl rounded-tl-sm border px-4 py-3.5 ${
              message.isError
                ? "border-red-300/70 dark:border-red-800/60 bg-red-50/70 dark:bg-red-950/30"
                : "border-zinc-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-900/60"
            }`}
          >
            <MarkdownRenderer content={message.content} theme={theme} />
          </div>

          {/* Action bar */}
          <div className="mt-2 flex flex-wrap items-center gap-1">
            <button
              type="button"
              onClick={handleCopyAnswer}
              className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-xs font-medium text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100 transition-colors cursor-pointer"
              title="Copy answer"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-500" />
                  <span className="text-emerald-600 dark:text-emerald-400">Copied</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  <span>Copy</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => onRegenerate(message.id)}
              disabled={isLoading}
              className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-xs font-medium text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100 disabled:opacity-40 transition-colors cursor-pointer"
              title="Regenerate response"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              <span>Regenerate</span>
            </button>

            <div className="mx-1 h-3.5 w-px bg-zinc-200 dark:bg-zinc-800" />

            <button
              type="button"
              onClick={() => onFeedback(message.id, "up")}
              aria-label="Thumbs up"
              aria-pressed={message.feedback === "up"}
              className={`rounded-lg p-1.5 transition-colors cursor-pointer ${
                message.feedback === "up"
                  ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
                  : "text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700 dark:hover:bg-zinc-800 dark:hover:text-zinc-200"
              }`}
              title="Helpful"
            >
              <ThumbsUp className="h-3.5 w-3.5" />
            </button>

            <button
              type="button"
              onClick={() => onFeedback(message.id, "down")}
              aria-label="Thumbs down"
              aria-pressed={message.feedback === "down"}
              className={`rounded-lg p-1.5 transition-colors cursor-pointer ${
                message.feedback === "down"
                  ? "bg-red-500/15 text-red-600 dark:text-red-400"
                  : "text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700 dark:hover:bg-zinc-800 dark:hover:text-zinc-200"
              }`}
              title="Not helpful"
            >
              <ThumbsDown className="h-3.5 w-3.5" />
            </button>
          </div>

          {/* Follow-up suggestions */}
          {isLastAssistant &&
            Array.isArray(message.suggestions) &&
            message.suggestions.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-1.5">
                {message.suggestions.map((suggestion) => (
                  <button
                    key={suggestion}
                    type="button"
                    disabled={isLoading}
                    onClick={() => onSelectSuggestion(suggestion)}
                    className="rounded-full border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900 px-3 py-1 text-xs font-medium text-zinc-600 dark:text-zinc-300 hover:border-emerald-500/60 hover:text-emerald-700 dark:hover:text-emerald-400 transition-colors cursor-pointer disabled:opacity-50"
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
            )}
        </div>
      </div>
    </div>
  );
}
