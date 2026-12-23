export default function Logo({ compact = false }) {
  return (
    <div className="flex items-center gap-2.5 select-none">
      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-zinc-900 dark:bg-zinc-800 border border-zinc-700/60 shadow-xs">
        <svg viewBox="0 0 36 36" fill="none" className="h-5 w-5" aria-hidden="true">
          <path
            d="M18 7C13.5 7 12.5 9.2 12.5 11.8V14.5H18.5V15.5H10.5C8.3 15.5 7 17.1 7 20C7 22.9 8.3 24.5 10.5 24.5H13V21.5C13 19.2 14.7 17.5 17 17.5H22.5C24.4 17.5 25.5 16.2 25.5 14.3V11.8C25.5 9.2 23.2 7 18 7ZM15.2 9.8C15.9 9.8 16.4 10.3 16.4 11C16.4 11.7 15.9 12.2 15.2 12.2C14.5 12.2 14 11.7 14 11C14 10.3 14.5 9.8 15.2 9.8Z"
            fill="#10B981"
          />
          <path
            d="M18 29C22.5 29 23.5 26.8 23.5 24.2V21.5H17.5V20.5H25.5C27.7 20.5 29 18.9 29 16C29 13.1 27.7 11.5 25.5 11.5H23V14.5C23 16.8 21.3 18.5 19 18.5H13.5C11.6 18.5 10.5 19.8 10.5 21.7V24.2C10.5 26.8 12.8 29 18 29ZM20.8 26.2C20.1 26.2 19.6 25.7 19.6 25C19.6 24.3 20.1 23.8 20.8 23.8C21.5 23.8 22 24.3 22 25C22 25.7 21.5 26.2 20.8 26.2Z"
            fill="#38BDF8"
          />
        </svg>
      </div>
      {!compact && (
        <div className="flex flex-col leading-tight">
          <span className="text-sm font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
            PyMind
          </span>
          <span className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
            Python Assistant
          </span>
        </div>
      )}
    </div>
  );
}
