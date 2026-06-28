import type { ReactNode } from "react";
import { Sidebar } from "../organisms/Sidebar";
import { Topbar } from "../organisms/Topbar";

export function AppLayout({ children }: { children: ReactNode }) {
  return (
    <div className="app">
      <Sidebar />
      <div className="main">
        <Topbar />
        <main className="content">{children}</main>
      </div>
    </div>
  );
}
