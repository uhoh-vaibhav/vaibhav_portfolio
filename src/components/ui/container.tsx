import type { ElementType, HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

type Size = "default" | "wide" | "prose";

const widths: Record<Size, string> = {
  default: "max-w-[1200px]",
  wide: "max-w-[1280px]",
  prose: "max-w-[68ch]",
};

type ContainerProps = HTMLAttributes<HTMLElement> & { as?: ElementType; size?: Size };

/** Content container: 1200 px (1280 px wide), gutters 20 / 32 / 48 px (spec 7.4). */
export function Container({
  as: Tag = "div",
  size = "default",
  className,
  ...props
}: ContainerProps) {
  return (
    <Tag
      className={cn("mx-auto w-full px-5 sm:px-8 lg:px-12", widths[size], className)}
      {...props}
    />
  );
}
