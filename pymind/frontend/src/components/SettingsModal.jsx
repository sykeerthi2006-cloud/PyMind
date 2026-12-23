import { useState, useEffect } from "react";
import { X } from "lucide-react";

export default function SettingsModal({
  isOpen,
  onClose,
  settings,
  onSaveSettings,
  theme,
  onToggleTheme,
  onRequestClearAll,
}) {
  const [userName, setUserName] = useState(settings.userName);
  const [showTopicBadge, setShowTopicBadge] = useState(settings.showTopicBadge);
  const [showConfidence, setShowConfidence] = useState(settings.showConfidence);

  useEffect(() => {
    setUserName(settings.userName);
    setShowTopicBadge(settings.showTopicBadge);
    setShowConfidence(settings.showConfidence);
  }, [settings, isOpen]);

  if (!isOpen) return null;

  const handleSave = (e) => {
    e.preventDefault();
    onSaveSettings({
      userName: userName.trim() || "Python Learner",
      showTopicBadge,
      showConfidence,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4">
      <div className="w-full max-w-md rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-xl">
        <div className="flex items-center justify-between border-b border-zinc-200 dark:border-zinc-800 px-5 py-3.5">
          <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
            Settings
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSave} className="p-5 space-y-4">
          <div>
            <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">
              Display Name
            </label>
            <input
              type="text"
              value={userName}
              onChange={(e) => setUserName(e.target.value)}
              maxLength={40}
              className="w-full rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 px-3 py-2 text-sm text-zinc-900 dark:text-zinc-100 focus:border-emerald-500 focus:outline-none"
            />
          </div>

          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-zinc-800 dark:text-zinc-200">
                Theme
              </p>
              <p className="text-[11px] text-zinc-400">
                Currently using {theme === "dark" ? "Dark" : "Light"} mode
              </p>
            </div>
            <button
              type="button"
              onClick={onToggleTheme}
              className="rounded-lg border border-zinc-200 dark:border-zinc-700 px-3 py-1.5 text-xs font-medium text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer"
            >
              Switch to {theme === "dark" ? "Light" : "Dark"}
            </button>
          </div>

          <label className="flex items-center justify-between cursor-pointer">
            <div>
              <p className="text-xs font-medium text-zinc-800 dark:text-zinc-200">
                Show Matched Topic Badge
              </p>
              <p className="text-[11px] text-zinc-400">
                Display the knowledge base topic on each reply
              </p>
            </div>
            <input
              type="checkbox"
              checked={showTopicBadge}
              onChange={(e) => setShowTopicBadge(e.target.checked)}
              className="h-4 w-4 accent-emerald-500 cursor-pointer"
            />
          </label>

          <label className="flex items-center justify-between cursor-pointer">
            <div>
              <p className="text-xs font-medium text-zinc-800 dark:text-zinc-200">
                Show Retrieval Confidence
              </p>
              <p className="text-[11px] text-zinc-400">
                Display TF-IDF similarity match percentage
              </p>
            </div>
            <input
              type="checkbox"
              checked={showConfidence}
              onChange={(e) => setShowConfidence(e.target.checked)}
              className="h-4 w-4 accent-emerald-500 cursor-pointer"
            />
          </label>

          <div className="border-t border-zinc-200 dark:border-zinc-800 pt-4 flex items-center justify-between">
            <button
              type="button"
              onClick={() => {
                onClose();
                onRequestClearAll();
              }}
              className="text-xs font-medium text-red-500 hover:text-red-600 cursor-pointer"
            >
              Clear All Chat History
            </button>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg border border-zinc-200 dark:border-zinc-700 px-3.5 py-1.5 text-xs font-medium text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-lg bg-emerald-600 px-3.5 py-1.5 text-xs font-medium text-white hover:bg-emerald-700 cursor-pointer"
              >
                Save Changes
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
