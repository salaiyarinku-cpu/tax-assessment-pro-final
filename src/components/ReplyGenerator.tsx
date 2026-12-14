import { useMemo, useState } from "react";
import { useNotices } from "@/store/notice-store";
import { computeDeadlines, formatDate, urgencyLabel } from "@/lib/tax-utils";
import { buildReply, TEMPLATES, type TemplateId } from "@/lib/reply-templates";
import { exportWord, exportPdf } from "@/lib/export-doc";
import { copyToClipboard } from "@/lib/clipboard";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Sparkles, Copy, FileText, ShieldAlert, FileDown, Printer, RotateCcw, CheckCircle2 } from "lucide-react";

export default function ReplyGenerator() {
  const { notices } = useNotices();
  const [selected, setSelected] = useState(notices[0]?.id ?? "");
  const [template, setTemplate] = useState<TemplateId>("comprehensive");
  const [draft, setDraft] = useState("");
  const [copied, setCopied] = useState(false);
  const [dirty, setDirty] = useState(false);

  const notice = notices.find((n) => n.id === selected) ?? notices[0];

  const dl = useMemo(() => (notice ? computeDeadlines(notice) : null), [notice]);
  const u = dl ? urgencyLabel(dl.daysRemaining) : null;

  const generate = () => {
    if (!notice) return;
    setDraft(buildReply(notice, template));
    setDirty(false);
  };

  const copy = async () => {
    const ok = await copyToClipboard(draft);
    setCopied(ok);
    setTimeout(() => setCopied(false), 1500);
  };

  const baseName = notice ? `Reply_${notice.section.replace(/[()]/g, "")}_AY${notice.ay}_${notice.pan}` : "Reply";
  const title = notice ? `Reply u/s ${notice.section} — AY ${notice.ay}` : "Reply";

  if (!notice) {
    return (
      <Card className="border-slate-200 rounded-2xl">
        <CardContent className="p-10 text-center text-slate-400">Upload a notice to generate replies.</CardContent>
      </Card>
    );
  }

  return (
    <div className="grid lg:grid-cols-3 gap-6">
      <div className="lg:col-span-1 space-y-6">
        <Card className="border-slate-200 shadow-sm rounded-2xl bg-gradient-to-b from-blue-50 to-white">
          <CardHeader>
            <CardTitle className="font-serif text-lg">Draft Builder</CardTitle>
            <CardDescription>Legally structured, editable reply drafts.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-1.5">
              <div className="text-xs uppercase tracking-wide text-slate-500">Select Notice</div>
              <Select value={selected} onValueChange={(v) => { setSelected(v); setDraft(""); }}>
                <SelectTrigger className="bg-white"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {notices.map((n) => (
                    <SelectItem key={n.id} value={n.id}>{n.assesseeName} · u/s {n.section}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <div className="text-xs uppercase tracking-wide text-slate-500">Template</div>
              <Select value={template} onValueChange={(v) => setTemplate(v as TemplateId)}>
                <SelectTrigger className="bg-white"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {TEMPLATES.map((t) => (
                    <SelectItem key={t.id} value={t.id}>{t.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <p className="text-xs text-slate-500 pt-1">
                {TEMPLATES.find((t) => t.id === template)?.desc}
              </p>
            </div>

            <Button onClick={generate} className="w-full bg-blue-600 hover:bg-blue-700 gap-2">
              <Sparkles className="h-4 w-4" /> Generate Draft
            </Button>

            <div className="flex items-start gap-2 text-xs bg-amber-50 border border-amber-200 text-amber-800 rounded-lg p-3">
              <ShieldAlert className="h-4 w-4 mt-0.5 shrink-0" />
              <span>AI-assisted draft. Mandatory CA verification before filing.</span>
            </div>
          </CardContent>
        </Card>

        <Card className="border-slate-200 shadow-sm rounded-2xl">
          <CardHeader><CardTitle className="text-base font-serif">Notice Snapshot</CardTitle></CardHeader>
          <CardContent className="space-y-2 text-xs">
            <Row k="Assessee" v={notice.assesseeName} />
            <Row k="PAN" v={notice.pan} />
            <Row k="AY" v={notice.ay} />
            <Row k="Section" v={notice.section} />
            <Row k="Category" v={notice.category} />
            <Row k="AO" v={notice.aoDetails} />
            <div className="pt-2 mt-2 border-t border-slate-100 space-y-2">
              <Row k="Served" v={formatDate(notice.receiptDate)} />
              <Row k="Reply Due" v={formatDate(dl!.assesseeLastDate)} />
              <Row k="AO Limitation" v={formatDate(dl!.orderLimitationDate)} />
            </div>
            {u && (
              <div className="pt-2">
                <Badge className={u.tone + " border"} variant="outline">{u.label}</Badge>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <Card className="lg:col-span-2 border-slate-200 shadow-sm rounded-2xl">
        <CardHeader className="flex flex-row items-center justify-between gap-3 flex-wrap">
          <div>
            <CardTitle className="font-serif text-lg">Reply Draft</CardTitle>
            <CardDescription>Edit inline, then export to Word or PDF.</CardDescription>
          </div>
          {draft && (
            <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200 gap-1">
              <CheckCircle2 className="h-3.5 w-3.5" /> {dirty ? "Edited" : "Draft Ready"}
            </Badge>
          )}
        </CardHeader>
        <CardContent className="space-y-4">
          {!draft ? (
            <div className="border-2 border-dashed border-slate-200 rounded-xl p-16 text-center text-slate-400">
              <FileText className="h-10 w-10 mx-auto mb-3 text-slate-300" />
              <div className="text-sm">No draft generated yet.</div>
              <div className="text-xs mt-1">Pick a notice & template, then click "Generate Draft".</div>
            </div>
          ) : (
            <>
              <Textarea
                value={draft}
                onChange={(e) => { setDraft(e.target.value); setDirty(true); }}
                className="min-h-96 font-mono text-xs bg-slate-50 leading-relaxed"
              />
              <div className="flex flex-wrap gap-2">
                <Button variant="outline" onClick={copy} className="gap-2">
                  <Copy className="h-4 w-4" /> {copied ? "Copied!" : "Copy"}
                </Button>
                <Button onClick={() => exportWord(draft, baseName, title)} className="gap-2 bg-blue-600 hover:bg-blue-700">
                  <FileDown className="h-4 w-4" /> Word (.doc)
                </Button>
                <Button onClick={() => exportPdf(draft, title)} variant="outline" className="gap-2">
                  <Printer className="h-4 w-4" /> PDF
                </Button>
                <Button variant="ghost" onClick={generate} className="gap-2 text-slate-500">
                  <RotateCcw className="h-4 w-4" /> Reset
                </Button>
              </div>
              <p className="text-xs text-slate-400">
                PDF export opens a print-ready letterhead view — choose "Save as PDF" in the print dialog.
              </p>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function Row({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex justify-between gap-3">
      <span className="text-slate-400 shrink-0">{k}</span>
      <span className="font-medium text-slate-700 text-right truncate">{v || "—"}</span>
    </div>
  );
}