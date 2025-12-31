import { ReactNode } from "react";
import Header from "./header";
import PageInfoBar from "./page-info-bar";

interface LayoutProps {
  children: ReactNode;
}

export default function Layout({ children }: LayoutProps) {
  return (
    <div className="wrap">
      <Header />
      <PageInfoBar />
      <main className="contents">
        <div className="inner">{children}</div>
      </main>
    </div>
  );
}
