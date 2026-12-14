import { createContext, useContext, useMemo, useState, type ReactNode } from "react";

export type NoticeCategory =
  | "Summary Assessment"
  | "Regular Assessment"
  | "Reassessment"
  | "Other Notices";

export type NoticeRecord = {
  id: string;
  fileName: string;
  pan: string;
  assesseeName: string;
  ay: string;
  din: string;
  noticeNumber: string;
  section: string;
  aoDetails: string;
  issueDate: string;
  receiptDate: string;
  replyDueDate: string;
  category: NoticeCategory;
  act: "Income-tax Act, 1961" | "Income-tax Act, 2025";
  responseDays: number;
  status: "Pending" | "Replied" | "Overdue";
};

type Ctx = {
  notices: NoticeRecord[];
  addNotice: (n: NoticeRecord) => void;
  updateNotice: (id: string, patch: Partial<NoticeRecord>) => void;
  removeNotice: (id: string) => void;
};

const NoticeContext = createContext<Ctx | null>(null);

const seed: NoticeRecord[] = [
  {
    id: "N-1001",
    fileName: "143(2)_notice_AY2022-23.pdf",
    pan: "AAAPL1234C",
    assesseeName: "Meridian Textiles Pvt Ltd",
    ay: "2022-23",
    din: "ITBA/AST/S/143(2)/2023-24/1012345678",
    noticeNumber: "ITBA/143(2)/2023-24/00123",
    section: "143(2)",
    aoDetails: "DCIT Circle-4(1), Mumbai",
    issueDate: "2023-09-12",
    receiptDate: "2023-09-18",
    replyDueDate: "2023-10-03",
    category: "Regular Assessment",
    act: "Income-tax Act, 1961",
    responseDays: 15,
    status: "Pending",
  },
  {
    id: "N-1002",
    fileName: "148_reassessment_AY2018-19.pdf",
    pan: "ABCPM5678K",
    assesseeName: "R. Krishnamurthy",
    ay: "2018-19",
    din: "ITBA/AST/S/148/2024-25/1098765432",
    noticeNumber: "ITBA/148/2024-25/00456",
    section: "148",
    aoDetails: "ITO Ward-2(3), Chennai",
    issueDate: "2024-03-28",
    receiptDate: "2024-04-02",
    replyDueDate: "2024-04-17",
    category: "Reassessment",
    act: "Income-tax Act, 1961",
    responseDays: 15,
    status: "Overdue",
  },
];

export function NoticeProvider({ children }: { children: ReactNode }) {
  const [notices, setNotices] = useState<NoticeRecord[]>(seed);

  const value = useMemo<Ctx>(
    () => ({
      notices,
      addNotice: (n) => setNotices((prev) => [n, ...prev]),
      updateNotice: (id, patch) =>
        setNotices((prev) => prev.map((x) => (x.id === id ? { ...x, ...patch } : x))),
      removeNotice: (id) => setNotices((prev) => prev.filter((x) => x.id !== id)),
    }),
    [notices]
  );

  return <NoticeContext.Provider value={value}>{children}</NoticeContext.Provider>;
}

export function useNotices() {
  const ctx = useContext(NoticeContext);
  if (!ctx) throw new Error("useNotices must be used within NoticeProvider");
  return ctx;
}