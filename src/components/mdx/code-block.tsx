import type { HTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/utils";

type CodeBlockProps = HTMLAttributes<HTMLPreElement> & {
  title?: string;
  language?: string;
  children?: ReactNode;
};

/**
 * Scrollable code block (spec 9.9, 10). Code blocks always scroll horizontally inside their own
 * container so long lines never cause horizontal page overflow.
 */
export function CodeBlock({ title, language, className, children, ...props }: CodeBlockProps) {
  return (
    <figure className="my-6 overflow-hidden rounded-lg border border-border-subtle bg-surface-1">
      {title || language ? (
        <figcaption className="flex items-center justify-between gap-4 border-b border-border-subtle bg-surface-2/60 px-4 py-2 font-mono text-label uppercase text-text-muted">
          <span>{title ?? ""}</span>
          {language ? <span>{language}</span> : null}
        </figcaption>
      ) : null}
      <pre
        className={cn(
          "overflow-x-auto p-4 font-mono text-small leading-relaxed text-text-primary",
          className,
        )}
        {...props}
      >
        {children}
      </pre>
    </figure>
  );
}
