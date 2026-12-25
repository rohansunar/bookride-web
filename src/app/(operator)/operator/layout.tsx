import type { ReactNode } from "react";
import OperatorShell from "@/src/features/operator/components/shell/OperatorShell";

export default function OperatorLayout({ children }: { children: ReactNode }) {
  return <OperatorShell>{children}</OperatorShell>;
}
