import { BookOpen, Code2, Cpu, GitBranch, Layers, ShieldAlert } from "lucide-react";
import Logo from "./Logo";

const SUGGESTED_QUESTIONS = [
  {
    question: "What is Python?",
    label: "Fundamentals",
    icon: BookOpen,
  },
  {
    question: "Explain the difference between a list and a tuple.",
    label: "Data Structures",
    icon: Layers,
  },
  {
    question: "What are Python functions?",
    label: "Functions",
    icon: Code2,
  },
  {
    question: "Explain object-oriented programming.",
    label: "OOP Concepts",
    icon: Cpu,
  },
  {
    question: "What is exception handling?",
    label: "Error Handling",
    icon: ShieldAlert,
  },
  {
    question: "Explain Python decorators.",
    label: "Intermediate",
    icon: GitBranch,
  },
];

export default function WelcomeScreen({ onSelectQuestion }) {
  return (
    <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col items-center justify-center px-4 py-10">
      <div className="mb-5 flex items-center justify-center">
        <Logo compact />
      </div>

      <h1 className="text-center text-2xl sm:text-3xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
        Hello! Welcome to PyMind.
      </h1>
      <p className="mt-2 text-center text-sm sm:text-base text-zinc-500 dark:text-zinc-400">
        Your personal Python programming assistant.
      </p>

      <div className="mt-8 grid w-full grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {SUGGESTED_QUESTIONS.map(({ question, label, icon: Icon }) => (
          <button
            key={question}
            type="button"
            onClick={() => onSelectQuestion(question)}
            className="group flex flex-col items-start justify-between rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/70 p-4 text-left transition-all hover:border-emerald-500/60 dark:hover:border-emerald-500/50 hover:bg-zinc-50 dark:hover:bg-zinc-800/80 hover:shadow-sm cursor-pointer"
          >
            <div className="mb-2.5 flex w-full items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-wider text-zinc-400 dark:text-zinc-500 group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">
                <Icon className="h-3.5 w-3.5" />
                {label}
              </span>
            </div>
            <p className="text-sm font-medium leading-snug text-zinc-800 dark:text-zinc-200 group-hover:text-zinc-950 dark:group-hover:text-white">
              {question}
            </p>
          </button>
        ))}
      </div>
    </div>
  );
}
