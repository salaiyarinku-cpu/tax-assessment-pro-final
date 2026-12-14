import { useRef, useState } from "react";
import { useNotices, type NoticeRecord } from "@/store/notice-store";
import { classifyNotice, extractFields } from "@/lib/tax-utils";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Upload, FileText, Loader2, Trash2, CheckCircle2 } from "lucide-react";

export default function NoticeUpload() {
  const { notices, addNotice, removeNotice } = useNotices();
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState("");

  const handleFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setBusy(true);
    for (const file of Array.from(files)) {
      setStatus(`Reading ${file.name}…`);
      const text = await readFileText(file);
      const extracted = extractFields(text);
      const section = extracted.section || "143(2)";
      const record: NoticeRecord = {
        id: crypto.randomUUID(),
        fileName: file.name,
        pan: extracted.pan || "—",
        assesseeName: extracted.assesseeName || "Unnamed Assessee",
        ay: extracted.ay || "—",
        din: extracted.din || "",
        noticeNumber: extracted.noticeNumber || "—",
        section,
        category: classifyNotice(section),
        act: "Income-tax Act, 1961",
        aoDetails: extracted.aoDetails || "The Assessing Officer",
        issueDate: new Date().toISOString().slice(0, 10),
        receiptDate: new Date().toISOString().slice(0, 10),
        responseDays: 15,
        uploadedAt: new Date().toISOString(),
        rawText: text.slice(0, 4000),
      };
      addNotice(record);
    }
    setStatus("Extraction complete.");
    setBusy(false);
    if (inputRef.current) inputRef.current.value = "";
  };

  return (
    <div className="grid lg:grid-cols-3 gap-6">
      <Card className="lg:col-span-1 border-slate-200 shadow-sm rounded-2xl bg-gradient-to-b from-blue-50 to-white">
        <CardHeader>
          <CardTitle className="font-serif text-lg">Upload Notice</CardTitle>
          <CardDescription>PDF or text notices are parsed for key fields.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div
            onClick={() => inputRef.current?.click()}
            className="border-2 border-dashed border-blue-200 hover:border-blue-400 hover:bg-blue-50/50 transition rounded-xl p-8 text-center cursor-pointer"
          >
            {busy ? <Loader2 className="h-8 w-8 mx-auto mb-2 text-blue-600 animate-spin" /> : <Upload className="h-8 w-8 mx-auto mb-2 text-blue-500" />}
            <div className="text-sm font-medium text-slate-700">Click to upload</div>
            <div className="text-xs text-slate-400 mt-1">PDF, TXT supported</div>
          </div>
          <input ref={inputRef} type="file" accept=".pdf,.txt" multiple className="hidden" onChange={(e) => handleFiles(e.target.files)} />
          {status && <div className="text-xs text-slate-500">{status}</div>}
          <div className="rounded-lg bg-amber-50 border border-amber-200 text-amber-800 text-xs p-3">
            Extracted fields are indicative. Verify PAN, AY, section and dates before relying on them.
          </div>
        </CardContent>
      </Card>

      <Card className="lg:col-span-2 border-slate-200 shadow-sm rounded-2xl">
        <CardHeader>
          <CardTitle className="font-serif text-lg">Extracted Records</CardTitle>
          <CardDescription>Review and edit classification before proceeding.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {notices.length === 0 ? (
            <div className="border-2 border-dashed border-slate-200 rounded-xl p-16 text-center text-slate-400">
              <FileText className="h-10 w-10 mx-auto mb-3 text-slate-300" />
              <div className="text-sm">No records yet.</div>
            </div>
          ) : (
            notices.map((n) => (
              <div key={n.id} className="rounded-xl border border-slate-200 bg-white p-4 hover:shadow-sm transition">
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-2 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                      <span className="font-medium text-slate-800">{n.assesseeName}</span>
                      <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">{n.category}</Badge>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs">
                      <Field k="PAN" v={n.pan} />
                      <Field k="AY" v={n.ay} />
                      <Field k="Section" v={n.section} />
                      <Field k="Notice No." v={n.noticeNumber} />
                      <Field k="DIN" v={n.din || "—"} />
                      <Field k="AO" v={n.aoDetails} />
                    </div>
                  </div>
                  <Button variant="ghost" size="icon" onClick={() => removeNotice(n.id)} className="text-slate-400 hover:text-rose-600">
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function Field({ k, v }: { k: string; v: string }) {
  return (
    <div className="rounded-lg bg-slate-50 border border-slate-100 px-2.5 py-1.5">
      <div className="text-[10px] uppercase tracking-wide text-slate-400">{k}</div>
      <div className="font-medium text-slate-700 truncate">{v}</div>
    </div>
  );
}

async function readFileText(file: File): Promise<string> {
  if (file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf")) {
    const buf = await file.arrayBuffer();
    const bytes = new Uint8Array(buf);
    const decoder = new TextDecoder("latin1");
    const raw = decoder.decode(bytes);
    const matches = raw.match(/\(([^()\\]{2,})\)/g) || [];
    const text = matches.map((m) => m.slice(1, -1)).join(" ");
    return text || raw.slice(0, 4000);
  }
  return await file.text();
}