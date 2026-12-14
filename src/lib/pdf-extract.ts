import type { NoticeCategory, NoticeRecord } from "@/store/notice-store";
import { RESPONSE_WINDOW_DAYS, addDays } from "@/lib/tax-utils";

export type ExtractedNotice = {
  pan: string;
  assesseeName: string;
  ay: string;
  din: string;
  noticeNumber: string;
  section: string;
  aoDetails: string;
  issueDate: string;
  receiptDate: string;
  category: NoticeCategory;
  act: NoticeRecord["act"];
  responseDays: number;
  confidence: number;
  rawText: string;
};

const PAN_RE = /\b([A-Z]{5}[0-9]{4}[A-Z])\b/;
const DIN_RE = /\b(ITBA\/[A-Z0-9()/.-]+)\b/i;
const AY_RE = /\b(?:A\.?Y\.?|Assessment Year)\s*[:\-]?\s*(\d{4}\s*[-–]\s*\d{2,4})/i;
const SECTION_RE = /\b(?:u\/s|under section|section)\s*\.?\s*(\d{2,3}\s*\(?[0-9A-Za-z]{0,3}\)?)/i;
const NOTICE_NO_RE = /\b(?:Notice\s*(?:No\.?|Number)|Ref\.?\s*No\.?)\s*[:\-]?\s*([A-Z0-9()/.-]{6,})/i;
const AO_RE = /\b((?:DCIT|ACIT|ITO|JCIT|ADIT|CIT|PCIT|Addl\.?\s*CIT)[^\n,]{0,80})/i;
const DATE_RE = /\b(\d{1,2}[./-]\d{1,2}[./-]\d{2,4})\b/g;

function normalizeDate(raw: string): string {
  const parts = raw.split(/[./-]/).map((p) => p.trim());
  if (parts.length !== 3) return "";
  let [d, m, y] = parts;
  if (y.length === 2) y = "20" + y;
  const dd = d.padStart(2, "0");
  const mm = m.padStart(2, "0");
  const dt = new Date(`${y}-${mm}-${dd}T00:00:00`);
  if (isNaN(dt.getTime())) return "";
  return `${y}-${mm}-${dd}`;
}

function findDates(text: string): string[] {
  const out: string[] = [];
  const matches = text.match(DATE_RE) || [];
  for (const m of matches) {
    const n = normalizeDate(m);
    if (n) out.push(n);
  }
  return out;
}

function classify(section: string, text: string): NoticeCategory {
  const s = section.replace(/\s/g, "");
  if (/^143\(1\)|^154|^139\(9\)/.test(s)) return "Summary Assessment";
  if (/^147|^148|^148A/.test(s)) return "Reassessment";
  if (/^143\(2\)|^142\(1\)|^143\(3\)|^144/.test(s)) return "Regular Assessment";
  if (/reassessment|reopen|escapement/i.test(text)) return "Reassessment";
  if (/summary|intimation/i.test(text)) return "Summary Assessment";
  return "Other Notices";
}

function pickSection(text: string): string {
  const m = text.match(SECTION_RE);
  if (m) return m[1].replace(/\s/g, "");
  if (/\b148A\b/.test(text)) return "148A";
  if (/\b148\b/.test(text)) return "148";
  if (/\b143\(2\)/.test(text)) return "143(2)";
  if (/\b143\(1\)/.test(text)) return "143(1)";
  return "143(2)";
}

export function extractNoticeFromText(text: string, fileName: string): ExtractedNotice {
  const clean = text.replace(/\s+/g, " ").trim();

  const pan = (clean.match(PAN_RE)?.[1] || "").toUpperCase();
  const din = clean.match(DIN_RE)?.[1] || "";
  const ayRaw = clean.match(AY_RE)?.[1] || "";
  const ay = ayRaw.replace(/\s/g, "").replace("–", "-");
  const section = pickSection(clean);
  const noticeNumber = clean.match(NOTICE_NO_RE)?.[1] || "";
  const aoDetails = clean.match(AO_RE)?.[1]?.trim() || "";

  const dates = findDates(clean);
  const issueDate = dates[0] || "";
  const receiptDate = dates[1] || dates[0] || "";

  const nameMatch =
    clean.match(/(?:Name of (?:the )?Assessee|Assessee Name|In the case of)\s*[:\-]?\s*([A-Z][A-Za-z0-9&.,()\- ]{3,60})/i) ||
    clean.match(/(?:Shri|Smt|M\/s|Mr\.|Mrs\.)\s+([A-Z][A-Za-z0-9&.,()\- ]{3,60})/);
  const assesseeName = (nameMatch?.[1] || "").trim().replace(/[.,]$/, "");

  const category = classify(section, clean);
  const responseDays = RESPONSE_WINDOW_DAYS[section] || 15;

  let confidence = 0;
  if (pan) confidence += 25;
  if (ay) confidence += 20;
  if (section) confidence += 20;
  if (issueDate) confidence += 15;
  if (receiptDate) confidence += 10;
  if (assesseeName) confidence += 10;

  return {
    pan,
    assesseeName,
    ay,
    din,
    noticeNumber,
    section,
    aoDetails,
    issueDate,
    receiptDate,
    category,
    act: "Income-tax Act, 1961",
    responseDays,
    confidence: Math.min(confidence, 100),
    rawText: clean.slice(0, 4000),
  };
}

export function buildRecordFromExtract(
  ex: ExtractedNotice,
  fileName: string
): NoticeRecord {
  return {
    id: "N-" + Math.floor(1000 + Math.random() * 9000),
    fileName,
    pan: ex.pan,
    assesseeName: ex.assesseeName,
    ay: ex.ay,
    din: ex.din,
    noticeNumber: ex.noticeNumber,
    section: ex.section,
    aoDetails: ex.aoDetails,
    issueDate: ex.issueDate,
    receiptDate: ex.receiptDate,
    replyDueDate: ex.receiptDate ? addDays(ex.receiptDate, ex.responseDays) : "",
    category: ex.category,
    act: ex.act,
    responseDays: ex.responseDays,
    status: "Pending",
  };
}

export async function extractPdfText(file: File): Promise<string> {
  const buffer = await file.arrayBuffer();
  const bytes = new Uint8Array(buffer);
  const decoder = new TextDecoder("latin1");
  const raw = decoder.decode(bytes);

  const chunks: string[] = [];

  // Extract text from uncompressed PDF streams (Tj / TJ operators)
  const streamRe = /stream\r?\n([\s\S]*?)\r?\nendstream/g;
  let m: RegExpExecArray | null;
  while ((m = streamRe.exec(raw)) !== null) {
    const body = m[1];
    const tjRe = /\(((?:\\.|[^\\()])*)\)\s*Tj/g;
    let t: RegExpExecArray | null;
    while ((t = tjRe.exec(body)) !== null) {
      chunks.push(t[1].replace(/\\([()\\])/g, "$1"));
    }
    const tjArrRe = /\[((?:[^\][]|\\.)*)\]\s*TJ/g;
    let a: RegExpExecArray | null;
    while ((a = tjArrRe.exec(body)) !== null) {
      const inner = a[1];
      const strRe = /\(((?:\\.|[^\\()])*)\)/g;
      let s: RegExpExecArray | null;
      const line: string[] = [];
      while ((s = strRe.exec(inner)) !== null) {
        line.push(s[1].replace(/\\([()\\])/g, "$1"));
      }
      if (line.length) chunks.push(line.join(""));
    }
  }

  if (chunks.length === 0) {
    // Fallback: pull any readable ASCII runs from the raw bytes
    const ascii = raw.replace(/[^\x20-\x7E\n]/g, " ");
    return ascii;
  }

  return chunks.join("\n");
}