import { useState } from "react";
import { Scale, ShieldCheck } from "lucide-react";
import Sidebar, { type NavKey } from "@/components/Sidebar";
import Dashboard from "@/components/Dashboard";
import NoticeUpload from "@/components/NoticeUpload";
import DeadlineChecker from "@/components/DeadlineChecker";
import ReplyGenerator from "@/components/ReplyGenerator";
import OrderReview from "@/components/OrderReview";
import { NoticeProvider } from "@/store/notice-store";

export default function App() {
  const [active, setActive] = useState<NavKey>("dashboard");

  return (
    <NoticeProvider>
      <div className="min-h-screen bg-slate-100 text-slate-900 flex">
        <Sidebar active={active} onNavigate={setActive} />

        <div className="flex-1 flex flex-col min-w-0">
          <header className="sticky top-0 z-20 bg-white/90 backdrop-blur border-b border-slate-200">
            <div className="px-4 md:px-8 py-4 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="lg:hidden h-9 w-9 rounded-lg bg-blue-900 flex items-center justify-center">
                  <Scale className="h-5 w-5 text-blue-200" />
                </div>
                <div>
                  <h1 className="text-lg md:text-xl font-bold tracking-tight font-serif text-slate-900">
                    {TITLES[active].title}
                  </h1>
                  <p className="text-xs text-slate-500 hidden sm:block">{TITLES[active].subtitle}</p>
                </div>
              </div>
              <div className="hidden md:flex items-center gap-2 text-xs bg-blue-50 border border-blue-100 text-blue-800 rounded-full px-4 py-2">
                <ShieldCheck className="h-4 w-4 text-blue-600" />
                <span>CA verification mandatory before finalisation</span>
              </div>
            </div>
          </header>

          <main className="flex-1 px-4 md:px-8 py-6">
            {active === "dashboard" && <Dashboard onNavigate={setActive} />}
            {active === "upload" && <NoticeUpload />}
            {active === "deadlines" && <DeadlineChecker />}
            {active === "reply" && <ReplyGenerator />}
            {active === "order" && <OrderReview />}
          </main>

          <footer className="border-t border-slate-200 bg-white">
            <div className="px-4 md:px-8 py-4 text-xs text-slate-500 flex flex-wrap items-center justify-between gap-2">
              <span>Statutory references: Income-tax Act, 1961 & Income-tax Act, 2025 · Finance Act 2024/2025 · CBDT Circulars</span>
              <span className="text-amber-700 font-medium">⚠ Indicative only — verify with latest CBDT notifications</span>
            </div>
          </footer>
        </div>
      </div>
    </NoticeProvider>
  );
}

const TITLES: Record<NavKey, { title: string; subtitle: string }> = {
  dashboard: { title: "Practice Dashboard", subtitle: "Client notices, deadlines and compliance at a glance" },
  upload: { title: "Notice Upload & Classification", subtitle: "Auto-extract particulars and classify the notice" },
  deadlines: { title: "Deadline Checker", subtitle: "AO limitation and assessee reply timelines" },
  reply: { title: "AI Reply Generator", subtitle: "Draft legally structured responses" },
  order: { title: "Assessment Order Review", subtitle: "Verify AO compliance independently" },
};