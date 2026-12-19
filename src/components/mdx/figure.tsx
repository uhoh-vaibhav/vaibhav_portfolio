import Image from "next/image";
import { cn } from "@/lib/utils";

type FigureProps = {
  src?: string;
  alt: string;
  caption?: string;
  width?: number;
  height?: number;
  aspect?: "video" | "wide" | "square";
  className?: string;
};

const aspectClasses: Record<NonNullable<FigureProps["aspect"]>, string> = {
  video: "aspect-video",
  wide: "aspect-[16/10]",
  square: "aspect-square",
};

/**
 * Media figure with explicit space reservation and optional caption (spec 7.7, 10).
 * If no image src exists yet, a clean reserved frame renders so layout never shifts.
 */
export function Figure({
  src,
  alt,
  caption,
  width,
  height,
  aspect = "wide",
  className,
}: FigureProps) {
  return (
    <figure className={cn("my-8", className)}>
      <div
        className={cn(
          "relative overflow-hidden rounded-lg border border-border-subtle bg-surface-1",
          !(width && height) && aspectClasses[aspect],
        )}
      >
        {src ? (
          width && height ? (
            <Image
              src={src}
              alt={alt}
              width={width}
              height={height}
              sizes="(min-width: 1024px) 768px, 100vw"
              className="h-auto w-full object-cover"
            />
          ) : (
            <Image
              src={src}
              alt={alt}
              fill
              sizes="(min-width: 1024px) 768px, 100vw"
              className="object-contain p-2 sm:p-3"
            />
          )
        ) : (
          <div className="absolute inset-0 grid place-items-center p-6 text-center">
            <div className="hero-grid absolute inset-0 opacity-30" aria-hidden="true" />
            <span className="relative font-mono text-small text-text-muted">{alt}</span>
          </div>
        )}
      </div>
      {caption ? (
        <figcaption className="mt-3 text-small text-text-muted">{caption}</figcaption>
      ) : null}
    </figure>
  );
}
