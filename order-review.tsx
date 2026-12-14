import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { CheckCircle2, XCircle, AlertTriangle, Upload, ShieldCheck } from "lucide-react";

type Check = { id: string; label: string; ref: string; pass: boolean; note: string };

export default function OrderReview() {
  const [orderDate, setOrderDate] = useState("");
  const [noticeDate, setNoticeDate] = useState("");
  const [showCause, setShowCause] = useState(false);
  const [approval, setApproval] = useState(false);
  const [jurisdiction, setJurisdiction] = useState(false);
  const [results, setResults] = useState<Check[] | null>(null);

  const run = () => {
    const order = new Date(orderDate + "T00:00:00");
    const notice = new Date(noticeDate + "T00:00:00");
    const days = Math.round((order.getTime() - notice.getTime()) / 86400000);

    const checks: Check[] = [
      {
        id: "limitation",
        label: "Order passed within limitation u/s 153",
        ref: "s.153(1)/(2)",
        pass: days > 0 && days <= 270,
        note: days > 0 ? `${days} days from notice — ${days <= 270 ? "within 9-month window" : "exceeds 9-month window"}` : "Invalid date sequence",
      },
      {
        id: "showcause",
        label: "Show-cause / opportunity of hearing granted",
        ref: "s.144B / s.148A(b)",
        pass: showCause,
        note: showCause ? "Opportunity recorded" : "No show-cause recorded — violates natural justice",
      },
      {
        id: "approval",
        label: "Approval of prescribed authority obtained",
        ref: "s.151",
        pass: approval,
        note: approval ? "Sanctioning authority approval present" : "Approval u/s 151 not evidenced",
      },
      {
        id: "jurisdiction",
        label: "AO had valid jurisdiction over the assessee",
        ref: "s.120 / s.124",
        pass: jurisdiction,
        note: jurisdiction ? "Jurisdiction confirmed" : "Jurisdiction not established",
      },
    ];
    setResults(checks);
  };

  const overall = results ? results.every((r) => r.pass) : null;

  return (
    <div className="grid lg:grid-cols-3 gap-6">
      <Card className="lg:col-span-1 border-slate-200 shadow-sm rounded-2xl bg-gradient-to-b from-blue-50 to-white">
        <CardHeader>
          <CardTitle className="font-serif text-lg">Assessment Order Review</CardTitle>
          <CardDescription>Independently verify AO compliance.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <label className="block cursor-pointer">
            <div className="border-2 border-dashed border-blue-300 rounded-xl p-6 text-center bg-white hover:bg-blue-50/50 transition-colors">
              <Upload className="h-7 w-7 mx-auto text-blue-500" />
              <div className="mt-2 text-sm font-medium text-slate-700">Upload Order PDF</div>
            </div>
            <input type="file" accept="application/pdf" className="hidden" />
          </label>

          <div className="space-y-1.5">
            <Label className="text-xs uppercase tracking-wide text-slate-500">Notice Date</Label>
            <Input type="date" value={noticeDate} onChange={(e) => setNoticeDate(e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs uppercase tracking-wide text-slate-500">Order Date</Label>
            <Input type="date" value={orderDate} onChange={(e) => setOrderDate(e.target.value)} />
          </div>

          <div className="space-y-2 text-sm">
            <Toggle label="Show-cause / hearing granted" value={showCause} onChange={setShowCause} />
            <Toggle label="Approval u/s 151 obtained" value={approval} onChange={setApproval} />
            <Toggle label="Jurisdiction valid" value={jurisdiction} onChange={setJurisdiction} />
          </div>

          <Button onClick={run} className="w-full bg-blue-600 hover:bg-blue-700 gap-2">
            <ShieldCheck className="h-4 w-4" /> Run Compliance Review
          </Button>
        </CardContent>
      </Card>

      <Card className="lg:col-span-2 border-slate-200 shadow-sm rounded-2xl">
        <CardHeader>
          <CardTitle className="font-serif text-lg">Compliance Findings</CardTitle>
          <CardDescription>Independent verification of statutory & procedural requirements.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {!results ? (
            <div className="border-2 border-dashed border-slate-200 rounded-xl p-16 text-center text-slate-400 text-sm">
              Enter order details and run the review to see findings.
            </div>
          ) : (
            <>
              <div className={`rounded-xl p-4 border flex items-center gap-3 ${overall ? "bg-emerald-50 border-emerald-200 text-emerald-800" : "bg-rose-50 border-rose-200 text-rose-800"}`}>
                {overall ? <CheckCircle2 className="h-5 w-5" /> : <AlertTriangle className="h-5 w-5" />}
                <span className="font-semibold">
                  {overall ? "Order appears compliant on checked parameters" : "Non-compliance / defects detected — challenge recommended"}
                </span>
              </div>

              <div className="space-y-3">
                {results.map((r) => (
                  <div key={r.id} className="rounded-xl border border-slate-200 bg-slate-50/60 p-4 flex items-start gap-3">
                    {r.pass ? <CheckCircle2 className="h-5 w-5 text-emerald-600 mt-0.5" /> : <XCircle className="h-5 w-5 text-rose-600 mt-0.5" />}
                    <div className="flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-medium text-slate-800">{r.label}</span>
                        <Badge variant="outline" className="bg-white text-xs">{r.ref}</Badge>
                      </div>
                      <div className="text-xs text-slate-500 mt-1">{r.note}</div>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function Toggle({ label, value, onChange }: { label: string; value: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 bg-white px-3 py-2 cursor-pointer hover:border-blue-300">
      <span className="text-slate-700">{label}</span>
      <input type="checkbox" checked={value} onChange={(e) => onChange(e.target.checked)} className="h-4 w-4 accent-blue-600" />
    </label>
  );
}