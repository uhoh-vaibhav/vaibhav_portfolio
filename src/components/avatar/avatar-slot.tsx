import Image from "next/image";
import { cn } from "@/lib/utils";

type AvatarSlotProps = {
  /** Path under /public. While undefined, a neutral placeholder renders. */
  src?: string;
  alt?: string;
  /** Decorative avatars get empty alt text so screen readers skip them. */
  decorative: boolean;
  /** Two-letter monogram for the placeholder. */
  monogram: string;
  className?: string;
};

/**
 * Hero avatar contract (spec 8.5). The box always reserves a fixed 4:5 area, so swapping the
 * placeholder for the final asset, or later for an interactive component, never shifts layout
 * and never requires touching the hero. Avatar creation is a separate track and never a
 * dependency: this component works with no asset at all.
 */
export function AvatarSlot({ src, alt, decorative, monogram, className }: AvatarSlotProps) {
  const showDevLabel = process.env.NODE_ENV !== "production";

  return (
    <figure
      className={cn(
        "relative mx-auto aspect-[4/5] w-full max-w-xs overflow-hidden rounded-xl border border-border-subtle",
        "bg-surface-1 sm:max-w-sm lg:max-w-none",
        className,
      )}
    >
      {src ? (
        <Image
          src={src}
          alt={decorative ? "" : (alt ?? "")}
          fill
          priority
          sizes="(min-width: 1024px) 40vw, (min-width: 640px) 24rem, 20rem"
          className="object-cover"
        />
      ) : (
        <div className="absolute inset-0 grid place-items-center" aria-hidden="true">
          <div className="hero-grid absolute inset-0 opacity-40" />
          <span className="relative font-mono text-[clamp(3rem,8vw,5rem)] font-medium tracking-tight text-border-strong">
            {monogram}
          </span>
          {showDevLabel ? (
            <span className="absolute bottom-4 left-4 font-mono text-label uppercase text-text-muted">
              avatar slot
            </span>
          ) : null}
        </div>
      )}
      <span aria-hidden="true" className="corner-ticks pointer-events-none absolute inset-3" />
    </figure>
  );
}
