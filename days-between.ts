import type { NoticeCategory, NoticeRecord } from "@/store/notice-store";

export const CATEGORY_SECTIONS: Record<NoticeCategory, string[]> = {
  "Summary Assessment": ["143(1)", "154", "139(9)"],
  "Regular Assessment": ["143(2)", "142(1)", "143(3)", "144"],
  Reassessment: ["147", "148", "148A", "143(2)", "144"],
  "Other Notices": ["133(6)", "131", "133A", "142(2A)"],
};

export const RESPONSE_WINDOW_DAYS: Record<string, number> = {
  "143(1)": 30,
  "139(9)": 15,
  "142(1)": 15,
  "143(2)": 15,
  "148": 15,
  "148A": 15,
  "133(6)": 15,
  "131": 15,
  "154": 30,
};

export function daysBetween(from: string, to: string): number {
  const a = new Date(from + "T00:00:00");
  const b = new Date(to + "T00:00:00");
  return Math.round((b.getTime() - a.getTime()) / 86400000);
}

export function addDays(date: string, days: number): string {
  const d = new Date(date + "T00:00:00");
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

export function formatDate(d: string): string {
  if (!d) return "—";
  const dt = new Date(d + "T00:00:00");
  return dt.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
}

export type DeadlineVerdict = "WITHIN TIME" | "TIME-BARRED" | "VERIFICATION REQUIRED";

export type DeadlineResult = {
  verdict: DeadlineVerdict;
  aoIssuanceDeadline: string;
  orderLimitationDate: string;
  assesseeLastDate: string;
  daysRemaining: number;
  overdueDays: number;
  aoDaysUsed: number;
  aoLimitDays: number;
  notes: string[];
  sections: string[];
};

export function computeDeadlines(n: NoticeRecord): DeadlineResult {
  const notes: string[] = [];
  const sections = [n.section, ...CATEGORY_SECTIONS[n.category]].filter(
    (v, i, a) => a.indexOf(v) === i
  );

  const responseDays = n.responseDays || RESPONSE_WINDOW_DAYS[n.section] || 15;
  const assesseeLastDate = addDays(n.receiptDate, responseDays);
  const today = new Date().toISOString().slice(0, 10);
  const daysRemaining = daysBetween(today, assesseeLastDate);
  const overdueDays = daysRemaining < 0 ? Math.abs(daysRemaining) : 0;

  const aoIssuanceDeadline = addDays(n.issueDate, 15);
  const aoLimitDays = n.category === "Reassessment" ? 365 : 270;
  const orderLimitationDate = addDays(n.issueDate, aoLimitDays);
  const aoDaysUsed = daysBetween(n.issueDate, today);

  let verdict: DeadlineVerdict = "VERIFICATION REQUIRED";

  if (n.category === "Summary Assessment") {
    verdict = "WITHIN TIME";
    notes.push("Summary assessment u/s 143(1) — no limitation on order passing; intimation may be issued within 9 months from end of AY (s.143(1)(a)).");
  } else if (n.category === "Regular Assessment") {
    if (aoDaysUsed <= aoLimitDays) {
      verdict = "WITHIN TIME";
      notes.push(`Regular assessment order must be passed within 9 months from end of AY (s.153(1)) — approx. ${aoLimitDays} days from notice issuance.`);
    } else {
      verdict = "TIME-BARRED";
      notes.push("Order appears beyond the 9-month limitation u/s 153(1). Verify AY-end reference date and any exclusions.");
    }
  } else if (n.category === "Reassessment") {
    if (aoDaysUsed <= aoLimitDays) {
      verdict = "WITHIN TIME";
      notes.push("Reassessment order limitation u/s 153(2) — 9 months from end of FY in which notice u/s 148 was served (12 months for certain cases).");
    } else {
      verdict = "VERIFICATION REQUIRED";
      notes.push("Reassessment limitation depends on FY of service of s.148 notice and any s.153(3) exclusions — manual verification required.");
    }
  } else {
    notes.push("Notice under information-gathering provisions — no statutory order-passing limitation; reply compliance is mandatory.");
  }

  if (n.section === "148" || n.section === "148A") {
    notes.push("Approval u/s 151 (Addl. CIT/CIT/PCIT) is mandatory before issue of s.148 notice — verify sanctioning authority.");
    notes.push("Compliance with s.148A(b) show-cause and s.148A(d) order is a jurisdictional pre-condition (Rajeev Bansal, SC 2024).");
  }

  if (n.section === "143(2)") {
    notes.push("Notice u/s 143(2) must be served within 3 months from end of the FY in which the return was furnished (proviso to s.143(2)).");
  }

  return {
    verdict,
    aoIssuanceDeadline,
    orderLimitationDate,
    assesseeLastDate,
    daysRemaining,
    overdueDays,
    aoDaysUsed,
    aoLimitDays,
    notes,
    sections,
  };
}

export function urgencyLabel(daysRemaining: number): { label: string; tone: string } {
  if (daysRemaining < 0) return { label: "OVERDUE", tone: "bg-rose-100 text-rose-700 border-rose-200" };
  if (daysRemaining <= 3) return { label: "CRITICAL", tone: "bg-rose-100 text-rose-700 border-rose-200" };
  if (daysRemaining <= 7) return { label: "URGENT", tone: "bg-amber-100 text-amber-800 border-amber-200" };
  if (daysRemaining <= 15) return { label: "MODERATE", tone: "bg-blue-100 text-blue-700 border-blue-200" };
  return { label: "COMFORTABLE", tone: "bg-emerald-100 text-emerald-700 border-emerald-200" };
}

export function generateReplyDraft(n: NoticeRecord): string {
  const dl = computeDeadlines(n);
  return `SUBJECT: Reply to Notice u/s ${n.section} of the ${n.act} — AY ${n.ay} — PAN ${n.pan} — DIN ${n.din}

To,
${n.aoDetails}

Ref: Notice No. ${n.noticeNumber} dated ${formatDate(n.issueDate)}, served on ${formatDate(n.receiptDate)}

Respected Sir/Madam,

1. FACTS
   1.1 The assessee, ${n.assesseeName} (PAN: ${n.pan}), is a registered assessee regularly filing returns of income.
   1.2 The above notice u/s ${n.section} dated ${formatDate(n.issueDate)} was received on ${formatDate(n.receiptDate)}.
   1.3 The notice has been classified as a ${n.category} notice under the ${n.act}.

2. LEGAL GROUNDS
   2.1 The present reply is filed without prejudice to the assessee's rights and contentions.
   2.2 The statutory response window for this notice is ${n.responseDays || RESPONSE_WINDOW_DAYS[n.section] || 15} days from service, expiring on ${formatDate(dl.assesseeLastDate)}.
   2.3 Applicable provisions: ${dl.sections.join(", ")}.

3. POINT-WISE SUBMISSIONS
   3.1 The assessee has duly maintained books of account and supporting documentation for AY ${n.ay}.
   3.2 All primary submissions, ledger extracts, bank statements and computation of income are enclosed herewith as Annexure A.
   3.3 The assessee respectfully submits that the issues raised are duly explained and no adverse inference is warranted.

4. CONCLUSION
   4.1 In view of the above, it is respectfully prayed that the submissions may be considered and the proceedings closed accordingly.
   4.2 The assessee undertakes to furnish any further information as may be required.

Thanking you,
Yours faithfully,
For ${n.assesseeName}

_________________________
Authorised Representative / Chartered Accountant

[CA VERIFICATION REQUIRED BEFORE FINALISATION]`;
}