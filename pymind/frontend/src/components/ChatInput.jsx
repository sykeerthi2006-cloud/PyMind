import { useEffect, useRef } from "react";
import { ArrowUp, Loader2 } from "lucide-react";

export default function ChatInput({
  value,
  onChange,
  onSend,
  isLoading,
  inputRef: externalRef,
}) {
  const internalRef = useRef(null);
  const textareaRef = externalRef || internalRef;

  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 180)}px`;
  }, [value, textareaRef]);

  const canSend = value.trim().length > 0 && !isLoading;

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      if (canSend) {
        onSend();
      }
    }
  };

  return (
    <div className="w-full border-t border-zinc-200/80 dark:border-zinc-800/80 bg-white/80 dark:bg-zinc-950/80 backdrop-blur-md px-3 sm:px-6 py-3.5">
      <div className="mx-auto max-w-3xl">
        <div className="relative flex items-end gap-2 rounded-2xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3.5 py-2.5 shadow-xs focus-within:border-emerald-500 dark:focus-within:border-emerald-500 transition-colors">
          <textarea
            ref={textareaRef}
            rows={1}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask anything about Python..."
            disabled={isLoading}
            className="max-h-44 min-h-[24px] flex-1 resize-none bg-transparent text-sm sm:text-[15px] text-zinc-900 dark:text-zinc-100 placeholder-zinc-400 dark:placeholder-zinc-500 focus:outline-none disabled:opacity-60"
          />
          <button
            type="button"
            onClick={onSend}
            disabled={!canSend}
            aria-label="Send message"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-zinc-900 dark:bg-emerald-500 text-white dark:text-zinc-950 transition-all hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-30 cursor-pointer"
          >
            {isLoading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <ArrowUp className="h-4 w-4" />
            )}
          </button>
        </div>
        <p className="mt-2 text-center text-[11px] text-zinc-400 dark:text-zinc-500">
          Press <kbd className="rounded border border-zinc-300 dark:border-zinc-700 px-1 py-0.5 text-[10px]">Enter</kbd> to send,{" "}
          <kbd className="rounded border border-zinc-300 dark:border-zinc-700 px-1 py-0.5 text-[10px]">Shift + Enter</kbd> for a new line.
          PyMind answers from its curated Python knowledge base.
        </p>
      </div>
    </div>
  );
}
