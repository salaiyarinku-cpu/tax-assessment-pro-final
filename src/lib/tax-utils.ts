import type { NoticeRecord, NoticeCategory } from "@/store/notice-store";

export const RESPONSE_WINDOW_DAYS: Record<string, number> = {
  "143(1)": 30,
  "143(2)": 15,
  "142(1)": 15,
  "148": 30,
  "148A": 30,
  "156": 30,
  "133(6)": 15,
  "131": 15,
  "271(1)(c)": 30,
};

export const ORDER_LIMITATION_DAYS: Record<NoticeCategory, number> = {
  "Summary Assessment": 270,
  "Regular Assessment": 365,
  "Reassessment": 365,
  "Other Notices": 180,
};

export function formatDate(iso: string): string {
  if (!iso) return "—";
  const d = new Date(iso);
  if (isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
}

export function addDays(iso: string, days: number): string {
  const d = new Date(iso);
  if (isNaN(d.getTime())) return "";
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

export function daysBetween(a: string, b: string): number {
  const d1 = new Date(a).getTime();
  const d2 = new Date(b).getTime();
  if (isNaN(d1) || isNaN(d2)) return 0;
  return Math.round((d2 - d1) / 86400000);
}

export interface DeadlineResult {
  aoIssuanceDeadline: string;
  orderLimitationDate: string;
  aoLimitDays: number;
  aoDaysUsed: number;
  assesseeLastDate: string;
  daysRemaining: number;
  overdueDays: number;
  verdict: "WITHIN TIME" | "TIME-BARRED" | "VERIFICATION REQUIRED";
  sections: string[];
  notes: string[];
}

export function computeDeadlines(n: NoticeRecord): DeadlineResult {
  const window = n.responseDays || RESPONSE_WINDOW_DAYS[n.section] || 15;
  const limitDays = ORDER_LIMITATION_DAYS[n.category] ?? 180;

  const aoIssuanceDeadline = addDays(n.issueDate, 15);
  const orderLimitationDate = addDays(n.issueDate, limitDays);
  const assesseeLastDate = addDays(n.receiptDate, window);

  const today = new Date().toISOString().slice(0, 10);
  const daysRemaining = daysBetween(today, assesseeLastDate);
  const overdueDays = daysRemaining < 0 ? Math.abs(daysRemaining) : 0;
  const aoDaysUsed = daysBetween(n.issueDate, today);

  let verdict: DeadlineResult["verdict"] = "VERIFICATION REQUIRED";
  if (aoDaysUsed > limitDays) verdict = "TIME-BARRED";
  else if (aoDaysUsed <= limitDays && aoDaysUsed > 0) verdict = "WITHIN TIME";

  const sections = ["s.143", "s.153", "s.144B"];
  if (n.section.startsWith("148")) sections.push("s.148", "s.148A", "s.151");
  if (n.section.startsWith("142")) sections.push("s.142(1)");
  if (n.section.startsWith("133")) sections.push("s.133(6)");

  const notes = [
    `Statutory response window for u/s ${n.section} is ${window} days from service.`,
    `Order-passing limitation for ${n.category} computed as ${limitDays} days from notice issuance.`,
    "Exceptions under s.153(3), s.144B, court stays and s.148A approvals must be verified by the CA.",
  ];

  return {
    aoIssuanceDeadline,
    orderLimitationDate,
    aoLimitDays: limitDays,
    aoDaysUsed,
    assesseeLastDate,
    daysRemaining,
    overdueDays,
    verdict,
    sections,
    notes,
  };
}

export function urgencyLabel(days: number): { label: string; tone: string } {
  if (days < 0) return { label: "OVERDUE", tone: "bg-rose-100 text-rose-800 border-rose-200" };
  if (days <= 3) return { label: "URGENT", tone: "bg-rose-100 text-rose-800 border-rose-200" };
  if (days <= 7) return { label: "DUE SOON", tone: "bg-amber-100 text-amber-800 border-amber-200" };
  return { label: "ON TRACK", tone: "bg-emerald-100 text-emerald-800 border-emerald-200" };
}

export function classifyNotice(section: string): NoticeCategory {
  const s = section.replace(/\s/g, "");
  if (s.startsWith("143(1)")) return "Summary Assessment";
  if (s.startsWith("143(2)") || s.startsWith("142(1)") || s.startsWith("144")) return "Regular Assessment";
  if (s.startsWith("148") || s.startsWith("147")) return "Reassessment";
  return "Other Notices";
}

export function extractFields(text: string): Partial<NoticeRecord> {
  const out: Partial<NoticeRecord> = {};
  const pan = text.match(/\b([A-Z]{5}[0-9]{4}[A-Z])\b/);
  if (pan) out.pan = pan[1];

  const ay = text.match(/(?:A\.?Y\.?|Assessment Year)\s*[:\-]?\s*(\d{4}\s*[-–]\s*\d{2,4})/i);
  if (ay) out.ay = ay[1].replace(/\s/g, "");

  const din = text.match(/DIN\s*[:\-]?\s*([A-Z0-9\/\-]{6,})/i);
  if (din) out.din = din[1];

  const sec = text.match(/(?:u\/s|under section|section)\s*([0-9]{2,3}(?:\([0-9A-Za-z]+\))*)/i);
  if (sec) out.section = sec[1];

  const noticeNo = text.match(/(?:Notice No\.?|Notice Number)\s*[:\-]?\s*([A-Z0-9\/\-]{4,})/i);
  if (noticeNo) out.noticeNumber = noticeNo[1];

  const name = text.match(/(?:Name of Assessee|Assessee Name|Name)\s*[:\-]?\s*([A-Za-z .&]+)/i);
  if (name) out.assesseeName = name[1].trim();

  const ao = text.match(/(?:Assessing Officer|AO)\s*[:\-]?\s*([A-Za-z0-9 ,.\-]+)/i);
  if (ao) out.aoDetails = ao[1].trim();

  return out;
}

export function generateReplyDraft(n: NoticeRecord): string {
  const dl = computeDeadlines(n);
  return `SUBJECT: Reply to Notice u/s ${n.section} — AY ${n.ay} — PAN ${n.pan}

To,
${n.aoDetails || "The Assessing Officer"}

Ref: Notice No. ${n.noticeNumber || "—"} dated ${formatDate(n.issueDate)}

1. FACTS
   1.1 The assessee, ${n.assesseeName}, PAN ${n.pan}, is a registered assessee regularly filing returns.
   1.2 The captioned notice u/s ${n.section} was served on ${formatDate(n.receiptDate)}.

2. LEGAL GROUNDS
   2.1 Applicable provisions: ${dl.sections.join(", ")}.
   2.2 Reply due date: ${formatDate(dl.assesseeLastDate)}.

3. CONCLUSION
   3.1 The submissions may kindly be considered and the proceedings closed.

Thanking you,
For ${n.assesseeName}

_________________________
Authorised Representative / Chartered Accountant`;
}