import { useState } from "react";
import { useNotices } from "@/store/notice-store";
import { computeDeadlines, formatDate, urgencyLabel } from "@/lib/tax-utils";
import { copyToClipboard } from "@/lib/clipboard";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { AlertTriangle, CheckCircle2, HelpCircle, Copy, FileSignature, Gavel, UserCheck } from "lucide-react";

const verdictTone: Record<string, string> = {
  "WITHIN TIME": "bg-emerald-100 text-emerald-800 border-emerald-200",
  "TIME-BARRED": "bg-rose-100 text-rose-800 border-rose-200",
  "VERIFICATION REQUIRED": "bg-amber-100 text-amber-800 border-amber-200",
};

export default function DeadlineChecker() {
  const { notices } = useNotices();
  const [selected, setSelected] = useState(notices[0]?.id ?? "");
  const [draft, setDraft] = useState("");
  const [copied, setCopied] = useState(false);

  const notice = notices.find((n) => n.id === selected) ?? notices[0];

  if (!notice) {
    return <Card className="border-slate-200 rounded-2xl"><CardContent className="p-10 text-center text-slate-400">Upload a notice to run deadline checks.</CardContent></Card>;
  }

  const dl = computeDeadlines(notice);
  const u = urgencyLabel(dl.daysRemaining);
  const VerdictIcon = dl.verdict === "WITHIN TIME" ? CheckCircle2 : dl.verdict === "TIME-BARRED" ? AlertTriangle : HelpCircle;

  const makeExtension = () => {
    setDraft(
`SUBJECT: Request for Extension of Time — Notice u/s ${notice.section}, AY ${notice.ay}, PAN ${notice.pan}

To,
${notice.aoDetails}

Ref: Notice No. ${notice.noticeNumber} dated ${formatDate(notice.issueDate)}

Respected Sir/Madam,

1. The captioned notice was served on ${formatDate(notice.receiptDate)} and the reply is presently due on ${formatDate(dl.assesseeLastDate)}.
2. The assessee is in the process of compiling voluminous supporting records and requires additional time to furnish a comprehensive reply.
3. It is therefore respectfully requested that an extension of 15 days be granted for filing the reply, in the interest of natural justice.

Yours faithfully,
For ${notice.assesseeName}
_________________________
Authorised Representative / Chartered Accountant`
    );
  };

  const copy = async () => {
    const ok = await copyToClipboard(draft);
    setCopied(ok);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-3">
        <span className="text-sm text-slate-500">Select notice:</span>
        <Select value={selected} onValueChange={setSelected}>
          <SelectTrigger className="w-80 bg-white"><SelectValue /></SelectTrigger>
          <SelectContent>
            {notices.map((n) => (
              <SelectItem key={n.id} value={n.id}>{n.assesseeName} · u/s {n.section} · AY {n.ay}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <Card className="border-slate-200 shadow-sm rounded-2xl overflow-hidden">
          <div className="h-1 bg-blue-700" />
          <CardHeader>
            <CardTitle className="font-serif text-lg flex items-center gap-2">
              <Gavel className="h-5 w-5 text-blue-700" /> AO Timeline & Limitation
            </CardTitle>
            <CardDescription>Statutory order-passing limitation check.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Badge variant="outline" className={verdictTone[dl.verdict] + " border text-sm px-3 py-1"}>
              <VerdictIcon className="h-3.5 w-3.5 mr-1" /> {dl.verdict}
            </Badge>
            <div className="grid grid-cols-2 gap-3 text-sm">
              <Stat label="Notice Issued" value={formatDate(notice.issueDate)} />
              <Stat label="Issuance Window (15d)" value={formatDate(dl.aoIssuanceDeadline)} />
              <Stat label="Order Limitation Date" value={formatDate(dl.orderLimitationDate)} />
              <Stat label="Days Elapsed" value={`${dl.aoDaysUsed} / ${dl.aoLimitDays}`} />
            </div>
            <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 text-xs text-slate-600 space-y-2">
              <div className="font-semibold text-slate-700">Applicable Sections</div>
              <div className="flex flex-wrap gap-1.5">
                {dl.sections.map((s) => <Badge key={s} variant="outline" className="bg-white">{s}</Badge>)}
              </div>
              <ul className="list-disc pl-4 space-y-1 mt-2">
                {dl.notes.map((note, i) => <li key={i}>{note}</li>)}
              </ul>
            </div>
          </CardContent>
        </Card>

        <Card className="border-slate-200 shadow-sm rounded-2xl overflow-hidden">
          <div className="h-1 bg-emerald-600" />
          <CardHeader>
            <CardTitle className="font-serif text-lg flex items-center gap-2">
              <UserCheck className="h-5 w-5 text-emerald-600" /> Assessee Reply Deadline
            </CardTitle>
            <CardDescription>Based on service date and prescribed response window.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center gap-3">
              <Badge className={u.tone + " border"} variant="outline">{u.label}</Badge>
              {dl.daysRemaining >= 0 ? (
                <span className="text-sm text-slate-600">{dl.daysRemaining} day(s) remaining</span>
              ) : (
                <span className="text-sm text-rose-600 font-medium">Overdue by {dl.overdueDays} day(s)</span>
              )}
            </div>
            <div className="grid grid-cols-2 gap-3 text-sm">
              <Stat label="Service Date" value={formatDate(notice.receiptDate)} />
              <Stat label="Response Window" value={`${notice.responseDays} days`} />
              <Stat label="Last Date to Reply" value={formatDate(dl.assesseeLastDate)} />
              <Stat label="Notice Section" value={notice.section} />
            </div>

            <Button onClick={makeExtension} className="bg-blue-600 hover:bg-blue-700 gap-2 w-full">
              <FileSignature className="h-4 w-4" /> Generate Extension Request Draft
            </Button>

            {draft && (
              <div className="space-y-2">
                <Textarea value={draft} onChange={(e) => setDraft(e.target.value)} className="min-h-56 font-mono text-xs bg-slate-50" />
                <Button variant="outline" size="sm" onClick={copy} className="gap-2">
                  <Copy className="h-3.5 w-3.5" /> {copied ? "Copied!" : "Copy Draft"}
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <div className="text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-xl p-4">
        ⚠ Deadlines shown are indicative and derived from the Income-tax Act, 1961 / 2025 and Finance Act provisions. Exceptions (s.153(3), s.144B, court stays, s.148A approvals) must be verified by the CA before finalisation.
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-slate-200 bg-white p-3">
      <div className="text-[11px] uppercase tracking-wide text-slate-400">{label}</div>
      <div className="font-semibold text-slate-800 mt-0.5">{value}</div>
    </div>
  );
}