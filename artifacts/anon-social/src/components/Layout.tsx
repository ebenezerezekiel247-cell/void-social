import { ReactNode } from "react";
import { Sidebar } from "./Sidebar";
import { RightSidebar } from "./RightSidebar";

export function Layout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-[100dvh] bg-black text-foreground flex justify-center w-full">
      {/* Left Sidebar */}
      <div className="hidden sm:flex flex-col w-[80px] lg:w-[280px] shrink-0 sticky h-screen top-0">
        <Sidebar />
      </div>

      {/* Main Content */}
      <div className="w-full sm:w-[600px] shrink-0 border-x border-white/10 min-h-screen pb-20 sm:pb-0 relative z-0">
        {children}
      </div>

      {/* Right Sidebar */}
      <div className="hidden lg:flex flex-col w-[350px] shrink-0 sticky h-screen top-0">
        <RightSidebar />
      </div>

      {/* Mobile Sidebar */}
      <div className="sm:hidden fixed bottom-0 left-0 right-0 z-50 glass-panel !rounded-none !border-x-0 !border-b-0 py-2 px-4 border-t border-white/10 bg-black/80 backdrop-blur-xl">
        <Sidebar mobile />
      </div>
    </div>
  );
}
