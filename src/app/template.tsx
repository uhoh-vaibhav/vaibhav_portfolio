import type { ReactNode } from "react";
import { RouteFade } from "@/components/motion/route-fade";

export default function Template({ children }: { children: ReactNode }) {
  return <RouteFade>{children}</RouteFade>;
}
