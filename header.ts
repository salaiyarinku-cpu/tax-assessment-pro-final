import type { NoticeRecord } from "@/store/notice-store";
import { computeDeadlines, formatDate, RESPONSE_WINDOW_DAYS } from "@/lib/tax-utils";

export type TemplateId = "comprehensive" | "adjournment" | "jurisdiction" | "compliance";

export const TEMPLATES: { id: TemplateId; name: string; desc: string }[] = [
  { id: "comprehensive", name: "Comprehensive Reply", desc: "Facts, legal grounds, point-wise submissions & conclusion" },
  { id: "adjournment", name: "Adjournment Request", desc: "Extension of time for filing reply" },
  { id: "jurisdiction", name: "Jurisdiction Challenge", desc: "Assail notice on limitation / approval / natural justice" },
  { id: "compliance", name: "Compliance Submission", desc: "Information-gathering notices u/s 133(6), 131 etc." },
];

function header(n: NoticeRecord): string {
  return `To,
${n.aoDetails || "The Assessing Officer"}

Ref: Notice No. ${n.noticeNumber || "—"} dated ${formatDate(n.issueDate)}${n.din ? `\nDIN: ${n.din}` : ""}
PAN: ${n.pan}   |   Assessment Year: ${n.ay}   |   Section: ${n.section}
Assessee: ${n.assesseeName}`;
}

function footer(n: NoticeRecord): string {
  return `Thanking you,
Yours faithfully,
For ${n.assesseeName}

_________________________
Authorised Representative / Chartered Accountant

[CA VERIFICATION REQUIRED BEFORE FINALISATION]`;
}

export function buildReply(n: NoticeRecord, template: TemplateId): string {
  const dl = computeDeadlines(n);
  const window = n.responseDays || RESPONSE_WINDOW_DAYS[n.section] || 15;

  if (template === "adjournment") {
    return `SUBJECT: Request for Adjournment / Extension of Time — Notice u/s ${n.section}, AY ${n.ay}, PAN ${n.pan}

${header(n)}

Respected Sir/Madam,

1. The captioned notice u/s ${n.section} dated ${formatDate(n.issueDate)} was served on ${formatDate(n.receiptDate)} and the reply is presently due on ${formatDate(dl.assesseeLastDate)}.

2. The assessee is in the process of compiling voluminous supporting records, ledger extracts and bank statements for AY ${n.ay}, and requires additional time to furnish a comprehensive reply.

3. It is respectfully submitted that no prejudice would be caused to the Revenue if a short adjournment is granted, whereas denial would occasion prejudice to the assessee.

4. It is therefore prayed that an extension of 15 days from ${formatDate(dl.assesseeLastDate)} be granted for filing the reply, in the interest of natural justice.

${footer(n)}`;
  }

  if (template === "jurisdiction") {
    return `SUBJECT: Reply to Notice u/s ${n.section} — Challenge on Jurisdiction & Limitation — AY ${n.ay} — PAN ${n.pan}

${header(n)}

Respected Sir/Madam,

1. FACTS
   1.1 The assessee, ${n.assesseeName} (PAN: ${n.pan}), is a registered assessee regularly filing returns of income.
   1.2 The captioned notice u/s ${n.section} dated ${formatDate(n.issueDate)} was received on ${formatDate(n.receiptDate)}.
   1.3 The notice has been classified as a ${n.category} notice under the ${n.act}.

2. LEGAL GROUNDS
   2.1 The present reply is filed without prejudice to the assessee's rights and contentions.
   2.2 Applicable provisions: ${dl.sections.join(", ")}.
   2.3 The statutory response window for this notice is ${window} days from service, expiring on ${formatDate(dl.assesseeLastDate)}.
   2.4 The AO's order-passing limitation, on the facts, is ${formatDate(dl.orderLimitationDate)} (${dl.aoLimitDays} days from issuance).

3. GROUNDS OF CHALLENGE
   3.1 Limitation — The proceedings appear barred by limitation u/s 153, the prescribed period having expired on ${formatDate(dl.orderLimitationDate)}.
   3.2 Approval — Where the notice is u/s 148/148A, the mandatory approval of the prescribed authority u/s 151 is a jurisdictional pre-condition and is required to be evidenced on record.
   3.3 Natural Justice — No adequate opportunity of being heard has been afforded prior to the proposed action, contrary to s.144B and the principles of natural justice.
   3.4 Jurisdiction — The AO issuing the notice is required to establish valid jurisdiction u/s 120/124 over the assessee.

4. CONCLUSION
   4.1 In view of the above, the captioned notice and any consequent proceedings are liable to be quashed as being without jurisdiction and barred by limitation.
   4.2 Without prejudice, the assessee craves leave to file a reply on merits upon being furnished with the reasons recorded and the approval obtained.

${footer(n)}`;
  }

  if (template === "compliance") {
    return `SUBJECT: Compliance Submission in response to Notice u/s ${n.section} — AY ${n.ay} — PAN ${n.pan}

${header(n)}

Respected Sir/Madam,

1. The captioned notice u/s ${n.section} dated ${formatDate(n.issueDate)}, served on ${formatDate(n.receiptDate)}, called for information/documents specified therein.

2. The assessee respectfully submits the following documents/information in compliance:
   (a) Copy of the return of income and computation for AY ${n.ay} — Annexure A
   (b) Statement of affairs / balance sheet and profit & loss account — Annexure B
   (c) Ledger extracts and bank statements for the relevant period — Annexure C
   (d) Confirmations / reconciliations as called for — Annexure D

3. The information furnished is true and complete to the best of the assessee's knowledge and belief, and is supported by books of account maintained in the ordinary course.

4. The assessee undertakes to furnish any further information or clarification as may be required by the Assessing Officer.

${footer(n)}`;
  }

  return `SUBJECT: Reply to Notice u/s ${n.section} of the ${n.act} — AY ${n.ay} — PAN ${n.pan}${n.din ? ` — DIN ${n.din}` : ""}

${header(n)}

Respected Sir/Madam,

1. FACTS
   1.1 The assessee, ${n.assesseeName} (PAN: ${n.pan}), is a registered assessee regularly filing returns of income.
   1.2 The above notice u/s ${n.section} dated ${formatDate(n.issueDate)} was received on ${formatDate(n.receiptDate)}.
   1.3 The notice has been classified as a ${n.category} notice under the ${n.act}.

2. LEGAL GROUNDS
   2.1 The present reply is filed without prejudice to the assessee's rights and contentions.
   2.2 The statutory response window for this notice is ${window} days from service, expiring on ${formatDate(dl.assesseeLastDate)}.
   2.3 Applicable provisions: ${dl.sections.join(", ")}.
   2.4 The AO's order-passing limitation, on the facts, is ${formatDate(dl.orderLimitationDate)}.

3. POINT-WISE SUBMISSIONS
   3.1 The assessee has duly maintained books of account and supporting documentation for AY ${n.ay}.
   3.2 All primary submissions, ledger extracts, bank statements and computation of income are enclosed herewith as Annexure A.
   3.3 The assessee respectfully submits that the issues raised are duly explained and no adverse inference is warranted.
   3.4 The additions, if any proposed, are unsupported by any incriminating material recovered during the course of proceedings.

4. CONCLUSION
   4.1 In view of the above, it is respectfully prayed that the submissions may be considered and the proceedings closed accordingly.
   4.2 The assessee undertakes to furnish any further information as may be required.

${footer(n)}`;
}