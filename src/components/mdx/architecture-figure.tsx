import Image from "next/image";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type ArchitectureFigureProps = {
  title?: string;
  src?: string;
  alt?: string;
  caption?: string;
  children?: ReactNode;
  className?: string;
};

/**
 * Neo-tech framed architecture diagram container (spec 9.4, 10). Supports either an image
 * asset or inline diagram content (`children`) with internal horizontal scroll.
 */
export function ArchitectureFigure({
  title = "Architecture",
  src,
  alt = "Architecture diagram",
  caption,
  children,
  className,
}: ArchitectureFigureProps) {
  return (
    <figure className={cn("my-8", className)}>
      <div className="relative overflow-hidden rounded-xl border border-border-subtle bg-surface-1">
        <div className="flex items-center justify-between border-b border-border-subtle bg-surface-2/60 px-4 py-2.5">
          <span className="font-mono text-label uppercase text-accent">
            {"// "}
            {title}
          </span>
          <span className="font-mono text-label uppercase text-text-muted">diagram</span>
        </div>

        <div className="relative p-4 sm:p-6">
          {src ? (
            <div className="relative aspect-[16/9] w-full overflow-hidden rounded-lg bg-surface-2">
              <Image
                src={src}
                alt={alt}
                fill
                sizes="(min-width: 1024px) 768px, 100vw"
                className="object-contain"
              />
            </div>
          ) : children ? (
            <div className="overflow-x-auto font-mono text-small leading-relaxed text-text-secondary">
              {children}
            </div>
          ) : (
            <div className="relative grid aspect-[16/9] place-items-center rounded-lg border border-dashed border-border-strong bg-surface-2/40 p-6 text-center">
              <span className="font-mono text-small text-text-muted">{alt}</span>
            </div>
          )}
          <span aria-hidden="true" className="corner-ticks pointer-events-none absolute inset-3" />
        </div>
      </div>
      {caption ? (
        <figcaption className="mt-3 text-small text-text-muted">{caption}</figcaption>
      ) : null}
    </figure>
  );
}
