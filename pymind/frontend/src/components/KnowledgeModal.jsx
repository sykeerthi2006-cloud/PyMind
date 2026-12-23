import { useEffect, useState } from "react";
import { BookOpen, Search, X } from "lucide-react";
import { fetchKnowledgeBase } from "../services/api";

export default function KnowledgeModal({ isOpen, onClose, onSelectQuestion }) {
  const [topics, setTopics] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [filterText, setFilterText] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!isOpen) return;
    let active = true;
    setLoading(true);
    setError("");
    fetchKnowledgeBase()
      .then((data) => {
        if (!active) return;
        setTopics(data.topics || []);
        setCategories(["All", ...(data.categories || [])]);
      })
      .catch((err) => {
        if (!active) return;
        setError(err.message || "Unable to load knowledge base.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const visibleTopics = topics.filter((t) => {
    const matchesCat = selectedCategory === "All" || t.category === selectedCategory;
    const q = filterText.trim().toLowerCase();
    const matchesText =
      !q ||
      t.title.toLowerCase().includes(q) ||
      t.summary.toLowerCase().includes(q) ||
      t.keywords.some((k) => k.toLowerCase().includes(q));
    return matchesCat && matchesText;
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4">
      <div className="flex max-h-[82vh] w-full max-w-2xl flex-col rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-xl">
        <div className="flex items-center justify-between border-b border-zinc-200 dark:border-zinc-800 px-5 py-3.5">
          <div className="flex items-center gap-2">
            <BookOpen className="h-4 w-4 text-emerald-500" />
            <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
              Python Knowledge Base ({topics.length} Topics)
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="border-b border-zinc-200 dark:border-zinc-800 p-3.5 space-y-2.5">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-400" />
            <input
              type="text"
              value={filterText}
              onChange={(e) => setFilterText(e.target.value)}
              placeholder="Filter topics (e.g., decorators, numpy, loops)..."
              className="w-full rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 py-1.5 pl-8 pr-3 text-xs text-zinc-900 dark:text-zinc-100 focus:border-emerald-500 focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap gap-1.5">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`rounded-full px-2.5 py-1 text-[11px] font-medium transition-colors cursor-pointer ${
                  selectedCategory === cat
                    ? "bg-zinc-900 dark:bg-emerald-500 text-white dark:text-zinc-950"
                    : "bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-700"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-2.5">
          {loading && (
            <p className="py-8 text-center text-xs text-zinc-400">Loading topics...</p>
          )}
          {error && (
            <p className="py-8 text-center text-xs text-red-500">{error}</p>
          )}
          {!loading && !error && visibleTopics.length === 0 && (
            <p className="py-8 text-center text-xs text-zinc-400">
              No matching topics found.
            </p>
          )}
          {visibleTopics.map((topic) => (
            <div
              key={topic.id}
              className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50/70 dark:bg-zinc-950/40 p-3.5"
            >
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                  {topic.title}
                </h3>
                <span className="rounded-full bg-zinc-200/70 dark:bg-zinc-800 px-2 py-0.5 text-[10px] font-medium text-zinc-600 dark:text-zinc-300">
                  {topic.category}
                </span>
              </div>
              <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
                {topic.summary}
              </p>
              {topic.sample_questions?.length > 0 && (
                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  {topic.sample_questions.slice(0, 2).map((q) => (
                    <button
                      key={q}
                      type="button"
                      onClick={() => {
                        onClose();
                        onSelectQuestion(q);
                      }}
                      className="rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-2.5 py-1 text-[11px] font-medium text-emerald-700 dark:text-emerald-400 hover:border-emerald-500 transition-colors cursor-pointer"
                    >
                      Ask: “{q}”
                    </button>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
