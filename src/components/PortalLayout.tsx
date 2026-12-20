import type { ReactNode } from "react";
import { EnterpriseProvider } from "@/context/EnterpriseContext";

export default function PortalLayout({ children }: { children: ReactNode }) {
  return <EnterpriseProvider>{children}</EnterpriseProvider>;
}
