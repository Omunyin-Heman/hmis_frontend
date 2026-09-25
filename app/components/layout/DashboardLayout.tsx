"use client";

import Sidebar from "./Sidebar";
import Header from "./Header";
import Footer from "./Footer";

interface DashboardLayoutProps {
  children: React.ReactNode;
}

export default function DashboardLayout({
  children,
}: DashboardLayoutProps) {
  return (
    <div className="min-h-screen bg-transparent">
      <div className="flex min-h-screen backdrop-blur-[2px]">
        <Sidebar />

        <div className="flex flex-1 flex-col">
          <Header />

          <main className="flex-1 overflow-y-auto p-8">
            {children}
          </main>

          <Footer />
        </div>
      </div>
    </div>
  );
}