import { useNotices } from "@/store/notice-store";
import { computeDeadlines, formatDate, urgencyLabel } from "@/lib/tax-utils";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { AlertTriangle, Clock, FileText, Upload, CheckCircle2 } from "lucide-react";

export default function Dashboard({ onNavigate }: { onNavigate: (t: string) => void }) {
  const { notices } = useNotices();

  const enriched = notices.map((n) => ({ n, dl: computeDeadlines(n) }));
  const overdue = enriched.filter((e) => e.dl.daysRemaining < 0).length;
  const urgent = enriched.filter((e) => e.dl.daysRemaining >= 0 && e.dl.daysRemaining <= 7).length;
  const timeBarred = enriched.filter((e) => e.dl.verdict === "TIME-BARRED").length;

  return (
    <div className="space-y-6">
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={<FileText className="h-5 w-5" />} label="Total Notices" value={notices.length} tone="bg-blue-50 text-blue-700" />
        <StatCard icon={<Clock className="h-5 w-5" />} label="Due Within 7 Days" value={urgent} tone="bg-amber-50 text-amber-700" />
        <StatCard icon={<AlertTriangle className="h-5 w-5" />} label="Overdue Replies" value={overdue} tone="bg-rose-50 text-rose-700" />
        <StatCard icon={<CheckCircle2 className="h-5 w-5" />} label="Time-Barred Orders" value={timeBarred} tone="bg-emerald-50 text-emerald-700" />
      </div>

      <Card className="border-slate-200 shadow-sm rounded-2xl">
        <CardHeader className="flex flex-row items-center justify-between flex-wrap gap-3">
          <div>
            <CardTitle className="font-serif text-lg">Notice Register</CardTitle>
            <CardDescription>Client records, classification and deadline tracking.</CardDescription>
          </div>
          <Button onClick={() => onNavigate("upload")} className="bg-blue-600 hover:bg-blue-700 gap-2">
            <Upload className="h-4 w-4" /> Upload Notice
          </Button>
        </CardHeader>
        <CardContent>
          {notices.length === 0 ? (
            <div className="border-2 border-dashed border-slate-200 rounded-xl p-16 text-center text-slate-400">
              <FileText className="h-10 w-10 mx-auto mb-3 text-slate-300" />
              <div className="text-sm">No notices uploaded yet.</div>
              <div className="text-xs mt-1">Upload a PDF notice to begin analysis.</div>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-xs uppercase tracking-wide text-slate-400 border-b border-slate-100">
                    <th className="py-3 pr-4">Assessee</th>
                    <th className="py-3 pr-4">PAN</th>
                    <th className="py-3 pr-4">AY</th>
                    <th className="py-3 pr-4">Section</th>
                    <th className="py-3 pr-4">Category</th>
                    <th className="py-3 pr-4">Reply Due</th>
                    <th className="py-3 pr-4">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {enriched.map(({ n, dl }) => {
                    const u = urgencyLabel(dl.daysRemaining);
                    return (
                      <tr key={n.id} className="border-b border-slate-50 hover:bg-slate-50/60">
                        <td className="py-3 pr-4 font-medium text-slate-800">{n.assesseeName}</td>
                        <td className="py-3 pr-4 font-mono text-xs text-slate-600">{n.pan}</td>
                        <td className="py-3 pr-4 text-slate-600">{n.ay}</td>
                        <td className="py-3 pr-4 text-slate-600">{n.section}</td>
                        <td className="py-3 pr-4"><Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">{n.category}</Badge></td>
                        <td className="py-3 pr-4 text-slate-600">{formatDate(dl.assesseeLastDate)}</td>
                        <td className="py-3 pr-4"><Badge variant="outline" className={u.tone + " border"}>{u.label}</Badge></td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function StatCard({ icon, label, value, tone }: { icon: React.ReactNode; label: string; value: number; tone: string }) {
  return (
    <Card className="border-slate-200 shadow-sm rounded-2xl">
      <CardContent className="p-5 flex items-center gap-4">
        <div className={`h-11 w-11 rounded-xl flex items-center justify-center ${tone}`}>{icon}</div>
        <div>
          <div className="text-2xl font-bold text-slate-800">{value}</div>
          <div className="text-xs text-slate-500">{label}</div>
        </div>
      </CardContent>
    </Card>
  );
}