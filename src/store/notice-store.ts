import { create } from "zustand";

export type NoticeCategory =
  | "Summary Assessment"
  | "Regular Assessment"
  | "Reassessment"
  | "Other Notices";

export interface NoticeRecord {
  id: string;
  fileName: string;
  pan: string;
  assesseeName: string;
  ay: string;
  din: string;
  noticeNumber: string;
  section: string;
  category: NoticeCategory;
  act: string;
  aoDetails: string;
  issueDate: string;
  receiptDate: string;
  responseDays: number;
  uploadedAt: string;
  rawText: string;
}

interface NoticeState {
  notices: NoticeRecord[];
  addNotice: (n: NoticeRecord) => void;
  removeNotice: (id: string) => void;
  clear: () => void;
}

export const useNotices = create<NoticeState>((set) => ({
  notices: [],
  addNotice: (n) => set((s) => ({ notices: [n, ...s.notices] })),
  removeNotice: (id) => set((s) => ({ notices: s.notices.filter((x) => x.id !== id) })),
  clear: () => set({ notices: [] }),
}));