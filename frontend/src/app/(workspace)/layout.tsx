import React from "react";
import WorkspaceGuard from "@/components/WorkspaceGuard";

export default function WorkspaceLayout({ children }: { children: React.ReactNode }) {
  return <WorkspaceGuard>{children}</WorkspaceGuard>;
}
