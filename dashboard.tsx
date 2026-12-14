import { useNotices } from "@/store/notice-store";
import { computeDeadlines, formatDate, urgencyLabel } from "@/lib/tax-utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { NavKey } from "@/components/Sidebar";
import {
  AlertTriangle,
  Clock,
  FileWarning,
  CheckCircle2,
  ArrowRight,
  TrendingUp,
  CalendarClock,
  Gavel,
} from "lucide-react";

export default function Dashboard({ onNavigate }: { onNavigate: (k: NavKey) => void }) {
  const { notices } = useNotices();

  const enriched = notices.map((n) => ({ n, dl: computeDeadlines(n) }));
  const pending = enriched.filter((e) => e.n.status === "Pending").length;
  const overdue = enriched.filter((e) => e.dl.daysRemaining < 0).length;
  const timeBarred = enriched.filter((e) => e.dl.verdict === "TIME-BARRED").length;
  const withinTime = enriched.filter((e) => e.dl.verdict === "WITHIN TIME").length;

  const stats = [
    { label: "Total Notices", value: notices.length, icon: FileWarning, tone: "bg-blue-50 text-blue-700 border-blue-100", bar: "bg-blue-600" },
    { label: "Pending Replies", value: pending, icon: Clock, tone: "bg-amber-50 text-amber-700 border-amber-100", bar: "bg-amber-500" },
    { label: "Overdue", value: overdue, icon: AlertTriangle, tone: "bg-rose-50 text-rose-700 border-rose-100", bar: "bg-rose-500" },
    { label: "Within Time", value: withinTime, icon: CheckCircle2, tone: "bg-emerald-50 text-emerald-700 border-emerald-100", bar: "bg-emerald-500" },
  ];

  const upcoming = [...enriched]
    .filter((e) => e.dl.daysRemaining >= 0)
    .sort((a, b) => a.dl.daysRemaining - b.dl.daysRemaining)
    .slice(0, 4);

  return (
    <div className="space-y-6">
      <div className="rounded-2xl bg-gradient-to-r from-slate-900 via-blue-950 to-blue-900 text-white p-6 md:p-8 shadow-md relative overflow-hidden">
        <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-blue-500/10" />
        <div className="absolute right-20 bottom-0 h-24 w-24 rounded-full bg-blue-400/10" />
        <div className="relative flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="text-xs uppercase tracking-widest text-blue-300/80">Practice Overview</div>
            <h2 className="text-2xl md:text-3xl font-bold font-serif mt-1">Good day, Counsel.</h2>
            <p className="text-sm text-blue-100/80 mt-2 max-w-xl">
              {notices.length} notices tracked · {overdue} overdue · {timeBarred} flagged time-barred.
              Review deadlines and generate replies from one workspace.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button onClick={() => onNavigate("deadlines")} className="bg-white text-blue-900 hover:bg-blue-50 gap-2">
              <CalendarClock className="h-4 w-4" /> Check Deadlines
            </Button>
            <Button onClick={() => onNavigate("reply")} variant="outline" className="bg-transparent border-white/30 text-white hover:bg-white/10 gap-2">
              <Gavel className="h-4 w-4" /> Generate Reply
            </Button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((s) => (
          <Card key={s.label} className="border-slate-200 shadow-sm rounded-2xl overflow-hidden">
            <div className={`h-1 ${s.bar}`} />
            <CardContent className="p-5">
              <div className="flex items-start justify-between">
                <div className={`inline-flex h-10 w-10 items-center justify-center rounded-xl border ${s.tone}`}>
                  <s.icon className="h-5 w-5" />
                </div>
                <TrendingUp className="h-4 w-4 text-slate-300" />
              </div>
              <div className="mt-3 text-3xl font-bold text-slate-900">{s.value}</div>
              <div className="text-xs uppercase tracking-wide text-slate-500 mt-1">{s.label}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2 border-slate-200 shadow-sm rounded-2xl">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-lg font-serif">Notice Register</CardTitle>
            <Button size="sm" variant="outline" onClick={() => onNavigate("upload")} className="gap-1">
              Add Notice <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          </CardHeader>
          <CardContent className="space-y-3">
            {enriched.length === 0 && (
              <div className="text-center py-10 text-slate-400 text-sm">No notices on record.</div>
            )}
            {enriched.map(({ n, dl }) => {
              const u = urgencyLabel(dl.daysRemaining);
              return (
                <div
                  key={n.id}
                  className="rounded-xl border border-slate-200 bg-slate-50/60 p-4 hover:border-blue-300 hover:bg-blue-50/40 transition-colors"
                >
                  <div className="flex items-start justify-between gap-3 flex-wrap">
                    <div className="flex items-start gap-3">
                      <div className="h-9 w-9 rounded-lg bg-blue-900 text-blue-100 flex items-center justify-center text-xs font-bold shrink-0">
                        {n.section.replace(/[^0-9]/g, "").slice(0, 3) || "IT"}
                      </div>
                      <div>
                        <div className="font-semibold text-slate-900">{n.assesseeName}</div>
                        <div className="text-xs text-slate-500 mt-0.5">
                          PAN {n.pan} · AY {n.ay} · u/s {n.section}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant="outline" className="bg-white">{n.category}</Badge>
                      <Badge className={u.tone + " border"} variant="outline">{u.label}</Badge>
                    </div>
                  </div>
                  <div className="mt-3 grid grid-cols-2 md:grid-cols-4 gap-3 text-xs">
                    <div><div className="text-slate-400">Issued</div><div className="font-medium">{formatDate(n.issueDate)}</div></div>
                    <div><div className="text-slate-400">Served</div><div className="font-medium">{formatDate(n.receiptDate)}</div></div>
                    <div><div className="text-slate-400">Reply Due</div><div className="font-medium">{formatDate(dl.assesseeLastDate)}</div></div>
                    <div><div className="text-slate-400">AO Verdict</div><div className="font-medium">{dl.verdict}</div></div>
                  </div>
                </div>
              );
            })}
          </CardContent>
        </Card>

        <div className="space-y-6">
          <Card className="border-slate-200 shadow-sm rounded-2xl">
            <CardHeader><CardTitle className="text-lg font-serif">Upcoming Deadlines</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              {upcoming.length === 0 && (
                <div className="text-sm text-slate-400 py-4 text-center">No upcoming deadlines.</div>
              )}
              {upcoming.map(({ n, dl }) => {
                const u = urgencyLabel(dl.daysRemaining);
                return (
                  <div key={n.id} className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-lg bg-slate-100 border border-slate-200 flex flex-col items-center justify-center shrink-0">
                      <span className="text-sm font-bold text-slate-800 leading-none">{dl.daysRemaining}</span>
                      <span className="text-[9px] text-slate-400 uppercase">days</span>
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="text-sm font-medium text-slate-800 truncate">{n.assesseeName}</div>
                      <div className="text-xs text-slate-500">u/s {n.section} · {formatDate(dl.assesseeLastDate)}</div>
                    </div>
                    <Badge className={u.tone + " border"} variant="outline">{u.label}</Badge>
                  </div>
                );
              })}
            </CardContent>
          </Card>

          <Card className="border-slate-200 shadow-sm rounded-2xl bg-gradient-to-br from-slate-900 to-blue-950 text-white">
            <CardHeader><CardTitle className="text-lg font-serif text-white">Compliance Alerts</CardTitle></CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div className="flex items-start gap-2">
                <AlertTriangle className="h-4 w-4 text-amber-300 mt-0.5 shrink-0" />
                <span>{overdue} notice(s) past reply deadline — file condonation / adjournment request.</span>
              </div>
              <div className="flex items-start gap-2">
                <Clock className="h-4 w-4 text-blue-300 mt-0.5 shrink-0" />
                <span>{timeBarred} order(s) flagged TIME-BARRED — verify limitation u/s 153.</span>
              </div>
              <div className="flex items-start gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-300 mt-0.5 shrink-0" />
                <span>{withinTime} proceeding(s) within statutory time.</span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}