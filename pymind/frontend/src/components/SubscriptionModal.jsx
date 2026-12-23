import { Check, Crown, Sparkles, X, Zap } from "lucide-react";
import { getTrialDaysRemaining } from "../services/auth";

const PLANS = [
  {
    id: "free",
    name: "Free",
    price: "$0",
    period: "/ month",
    badge: null,
    description: "Essential Python learning with PyMind's core knowledge base.",
    icon: Zap,
    features: [
      "Access to all 36 Python topics",
      "TF-IDF + Cosine Similarity Q&A engine",
      "Syntax-highlighted code blocks",
      "Local chat history & Light/Dark mode",
    ],
    cta: "Switch to Free",
  },
  {
    id: "trial",
    name: "PyMind Plus",
    price: "$0",
    period: "for 1st month, then $9/mo",
    badge: "1 Month Free Trial",
    highlighted: true,
    description: "Built for students & daily Python learners—first 30 days completely free.",
    icon: Sparkles,
    features: [
      "Everything in Free",
      "1-Month Free Trial included automatically",
      "Unlimited Markdown (.md) chat exports",
      "Interactive Python Topics Explorer",
      "Context-aware follow-up answers",
    ],
    cta: "Activate 1-Month Free",
  },
  {
    id: "pro",
    name: "PyMind Pro",
    price: "$19",
    period: "/ month",
    badge: "Academic Pro",
    description: "Full Data Science, OOP & Machine Learning study workspace.",
    icon: Crown,
    features: [
      "Everything in PyMind Plus",
      "NumPy, Pandas & Matplotlib deep-dives",
      "Scikit-learn ML workflow guides",
      "Extended conversation history search",
    ],
    cta: "Upgrade to Pro",
  },
];

export default function SubscriptionModal({
  isOpen,
  onClose,
  currentPlan,
  trialEndsAt,
  onSelectPlan,
}) {
  if (!isOpen) return null;

  const daysLeft = getTrialDaysRemaining(trialEndsAt);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-xs p-4">
      <div className="flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-zinc-200 dark:border-zinc-800 px-6 py-4">
          <div>
            <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-50">
              PyMind Subscription Plans
            </h2>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              Choose the plan that fits your Python learning workflow.{" "}
              <span className="font-medium text-emerald-600 dark:text-emerald-400">
                (Academic Demo — No real charge)
              </span>
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer"
            aria-label="Close subscription modal"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Plan Cards */}
        <div className="overflow-y-auto p-6">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {PLANS.map((plan) => {
              const Icon = plan.icon;
              const isCurrent = currentPlan === plan.id;

              return (
                <div
                  key={plan.id}
                  className={`relative flex flex-col justify-between rounded-2xl border p-5 transition-all ${
                    plan.highlighted
                      ? "border-emerald-500/70 bg-emerald-500/[0.04] dark:bg-emerald-500/[0.06] shadow-sm"
                      : "border-zinc-200 dark:border-zinc-800 bg-zinc-50/60 dark:bg-zinc-950/40"
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <Icon
                          className={`h-4 w-4 ${
                            plan.highlighted
                              ? "text-emerald-500"
                              : "text-zinc-500 dark:text-zinc-400"
                          }`}
                        />
                        <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                          {plan.name}
                        </h3>
                      </div>

                      {plan.badge && (
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${
                            plan.highlighted
                              ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                              : "bg-zinc-200 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300"
                          }`}
                        >
                          {plan.badge}
                        </span>
                      )}
                    </div>

                    <div className="mt-4 flex items-baseline gap-1.5">
                      <span className="text-2xl font-bold text-zinc-900 dark:text-white">
                        {plan.price}
                      </span>
                      <span className="text-xs text-zinc-500 dark:text-zinc-400">
                        {plan.period}
                      </span>
                    </div>

                    {plan.id === "trial" && isCurrent && (
                      <p className="mt-1.5 text-[11px] font-medium text-emerald-600 dark:text-emerald-400">
                        {daysLeft} days remaining in your free month
                      </p>
                    )}

                    <p className="mt-2.5 text-xs leading-relaxed text-zinc-500 dark:text-zinc-400">
                      {plan.description}
                    </p>

                    <ul className="mt-4 space-y-2">
                      {plan.features.map((feat) => (
                        <li
                          key={feat}
                          className="flex items-start gap-2 text-xs text-zinc-700 dark:text-zinc-300"
                        >
                          <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-500" />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <button
                    type="button"
                    disabled={isCurrent}
                    onClick={() => {
                      onSelectPlan(plan.id);
                      onClose();
                    }}
                    className={`mt-6 w-full rounded-xl py-2 text-xs font-semibold transition-all ${
                      isCurrent
                        ? "bg-zinc-200 dark:bg-zinc-800 text-zinc-500 dark:text-zinc-400 cursor-default"
                        : plan.highlighted
                          ? "bg-emerald-600 text-white hover:bg-emerald-700 cursor-pointer"
                          : "bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-950 hover:opacity-90 cursor-pointer"
                    }`}
                  >
                    {isCurrent ? "Current Plan" : plan.cta}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
