import { useState } from "react";
import {
  Scale,
  LayoutDashboard,
  FileText,
  Clock,
  Sparkles,
  ShieldCheck,
  Menu,
  X,
  Bell,
  Settings,
  Users,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useNotices } from "@/store/notice-store";
import { computeDeadlines } from "@/lib/tax-utils";

export type NavKey = "dashboard" | "upload" | "deadlines" | "reply" | "order";

const NAV: { key: NavKey; label: string; icon: typeof LayoutDashboard }[] = [
  { key: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { key: "upload", label: "Notice Upload", icon: FileText },
  { key: "deadlines", label: "Deadline Checker", icon: Clock },
  { key: "reply", label: "AI Reply", icon: Sparkles },
  { key: "order", label: "Order Review", icon: ShieldCheck },
];

export default function Sidebar({
  active,
  onNavigate,
}: {
  active: NavKey;
  onNavigate: (k: NavKey) => void;
}) {
  const [open, setOpen] = useState(false);
  const { notices } = useNotices();

  const overdue = notices.filter((n) => computeDeadlines(n).daysRemaining < 0).length;

  const content = (
    <div className="flex h-full flex-col bg-gradient-to-b from-slate-900 via-blue-950 to-slate-900 text-slate-200">
      <div className="flex items-center gap-3 px-5 py-5 border-b border-white/10">
        <div className="h-10 w-10 rounded-xl bg-blue-600/20 border border-blue-400/30 flex items-center justify-center shrink-0">
          <Scale className="h-5 w-5 text-blue-300" />
        </div>
        <div className="min-w-0">
          <div className="text-sm font-bold text-white font-serif leading-tight">Tax Assessment Pro</div>
          <div className="text-[11px] text-blue-300/80 truncate">CA Practice Suite</div>
        </div>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        <div className="px-3 pb-2 text-[10px] font-semibold uppercase tracking-widest text-blue-300/60">
          Workspace
        </div>
        {NAV.map((item) => {
          const isActive = active === item.key;
          return (
            <button
              key={item.key}
              onClick={() => {
                onNavigate(item.key);
                setOpen(false);
              }}
              className={cn(
                "w-full flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors",
                isActive
                  ? "bg-blue-600 text-white shadow-sm shadow-blue-900/50"
                  : "text-slate-300 hover:bg-white/5 hover:text-white"
              )}
            >
              <item.icon className="h-4 w-4 shrink-0" />
              <span className="font-medium">{item.label}</span>
              {item.key === "deadlines" && overdue > 0 && (
                <span className="ml-auto text-[10px] font-bold bg-rose-500 text-white rounded-full px-1.5 py-0.5">
                  {overdue}
                </span>
              )}
            </button>
          );
        })}

        <div className="px-3 pt-5 pb-2 text-[10px] font-semibold uppercase tracking-widest text-blue-300/60">
          Practice
        </div>
        {[
          { label: "Clients", icon: Users },
          { label: "Alerts", icon: Bell },
          { label: "Settings", icon: Settings },
        ].map((item) => (
          <button
            key={item.label}
            className="w-full flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-slate-400 hover:bg-white/5 hover:text-white transition-colors cursor-not-allowed"
            title="Coming soon"
          >
            <item.icon className="h-4 w-4 shrink-0" />
            <span className="font-medium">{item.label}</span>
          </button>
        ))}
      </nav>

      <div className="px-4 py-4 border-t border-white/10">
        <div className="rounded-xl bg-white/5 border border-white/10 p-3">
          <div className="text-[11px] text-blue-200/80">Active Notices</div>
          <div className="text-2xl font-bold text-white">{notices.length}</div>
          <div className="text-[11px] text-rose-300 mt-0.5">{overdue} overdue</div>
        </div>
        <div className="mt-3 flex items-center gap-2 text-[11px] text-slate-400">
          <span className="h-2 w-2 rounded-full bg-emerald-400" />
          CA: Verified Workspace
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile top bar trigger */}
      <button
        onClick={() => setOpen(true)}
        className="lg:hidden fixed top-3 left-3 z-40 h-10 w-10 rounded-lg bg-slate-900 text-white flex items-center justify-center shadow-lg"
        aria-label="Open menu"
      >
        <Menu className="h-5 w-5" />
      </button>

      {/* Desktop sidebar */}
      <aside className="hidden lg:flex w-64 shrink-0 h-screen sticky top-0">{content}</aside>

      {/* Mobile drawer */}
      {open && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div className="w-64 h-full">{content}</div>
          <div className="flex-1 bg-slate-900/50 backdrop-blur-sm" onClick={() => setOpen(false)} />
          <button
            onClick={() => setOpen(false)}
            className="absolute top-4 right-4 h-9 w-9 rounded-lg bg-white/10 text-white flex items-center justify-center"
            aria-label="Close menu"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
      )}
    </>
  );
}