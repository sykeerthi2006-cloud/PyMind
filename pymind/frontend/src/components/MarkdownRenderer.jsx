import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import CodeBlock from "./CodeBlock";

export default function MarkdownRenderer({ content, theme }) {
  return (
    <div className="pymind-prose text-sm sm:text-[15px] text-zinc-800 dark:text-zinc-100">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          code({ className, children, ...props }) {
            const match = /language-(\w+)/.exec(className || "");
            const codeText = String(children).replace(/\n$/, "");
            const isBlock = Boolean(match) || codeText.includes("\n");

            if (isBlock) {
              return (
                <CodeBlock
                  language={match ? match[1] : "python"}
                  code={codeText}
                  theme={theme}
                />
              );
            }

            return (
              <code
                className="rounded-md bg-zinc-200/75 dark:bg-zinc-800 px-1.5 py-0.5 text-[0.84em] font-medium text-emerald-700 dark:text-emerald-300"
                {...props}
              >
                {children}
              </code>
            );
          },
          a({ href, children }) {
            return (
              <a
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-emerald-600 dark:text-emerald-400 underline underline-offset-2 hover:opacity-80"
              >
                {children}
              </a>
            );
          },
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}
