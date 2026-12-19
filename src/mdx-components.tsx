import type { MDXComponents } from "mdx/types";
import Link from "next/link";
import type { AnchorHTMLAttributes } from "react";
import {
  ArchitectureFigure,
  Callout,
  CodeBlock,
  ConfidentialityNotice,
  Figure,
} from "@/components/mdx";
import { Divider } from "@/components/ui/divider";
import { ExternalLink } from "@/components/ui/external-link";

function MdxAnchor({ href = "", children, ...props }: AnchorHTMLAttributes<HTMLAnchorElement>) {
  if (href.startsWith("http://") || href.startsWith("https://")) {
    return (
      <ExternalLink
        href={href}
        showIcon
        className="inline-flex items-center gap-1 text-accent underline-offset-4 hover:text-accent-hover hover:underline"
      >
        {children}
      </ExternalLink>
    );
  }
  return (
    <Link
      href={href}
      className="text-accent underline-offset-4 hover:text-accent-hover hover:underline"
      {...props}
    >
      {children}
    </Link>
  );
}

const components: MDXComponents = {
  h2: ({ children }) => (
    <h2 className="mt-12 mb-4 text-balance text-h2 text-text-primary">{children}</h2>
  ),
  h3: ({ children }) => (
    <h3 className="mt-8 mb-3 text-balance text-h3 text-text-primary">{children}</h3>
  ),
  h4: ({ children }) => (
    <h4 className="mt-6 mb-2 text-balance text-h4 text-text-primary">{children}</h4>
  ),
  p: ({ children }) => <p className="mt-4 leading-relaxed text-text-secondary">{children}</p>,
  ul: ({ children }) => (
    <ul className="mt-4 list-disc space-y-2 pl-6 text-text-secondary">{children}</ul>
  ),
  ol: ({ children }) => (
    <ol className="mt-4 list-decimal space-y-2 pl-6 text-text-secondary">{children}</ol>
  ),
  li: ({ children }) => <li className="leading-relaxed">{children}</li>,
  blockquote: ({ children }) => (
    <blockquote className="my-6 border-l-2 border-accent pl-4 text-text-secondary">
      {children}
    </blockquote>
  ),
  code: ({ children }) => (
    <code className="rounded-sm border border-border-subtle bg-surface-2 px-1.5 py-0.5 font-mono text-small text-text-primary">
      {children}
    </code>
  ),
  pre: ({ children }) => <CodeBlock>{children}</CodeBlock>,
  table: ({ children }) => (
    <div className="my-6 overflow-x-auto rounded-lg border border-border-subtle">
      <table className="w-full border-collapse text-left text-small text-text-secondary">
        {children}
      </table>
    </div>
  ),
  th: ({ children }) => (
    <th className="border-b border-border-subtle bg-surface-1 px-4 py-2.5 font-medium text-text-primary">
      {children}
    </th>
  ),
  td: ({ children }) => <td className="border-t border-border-subtle px-4 py-2.5">{children}</td>,
  hr: () => <Divider className="my-10" />,
  a: MdxAnchor,
  Callout,
  CodeBlock,
  Figure,
  ArchitectureFigure,
  ConfidentialityNotice,
};

export function useMDXComponents(): MDXComponents {
  return components;
}
