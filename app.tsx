import { useState } from "react";
import { useNotices } from "@/store/notice-store";
import NoticeUpload from "@/components/NoticeUpload";
import DeadlineChecker from "@/components/DeadlineChecker";
import ReplyGenerator from "@/components/ReplyGenerator";
import Dashboard from "@/components/Dashboard";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Scale, LayoutDashboard, Upload, Clock, FileSignature } from "lucide-react";

export default function App() {
  const { notices } = useNotices();
  const [tab, setTab] = useState("dashboard");

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="bg-gradient-to-r from-blue-900 via-blue-800 to-blue-700 text-white shadow-lg">
        <div className="max-w-7xl mx-auto px-6 py-6 flex items-center justify-between flex-wrap gap-4">
          <div className="flex items-center gap-3">
            <div className="h-11 w-11 rounded-xl bg-white/15 backdrop-blur flex items-center justify-center ring-1 ring-white/20">
              <Scale className="h-6 w-6" />
            </div>
            <div>
              <h1 className="font-serif text-2xl font-bold tracking-tight">Tax Assessment Pro</h1>
              <p className="text-xs text-blue-100/80 uppercase tracking-widest">Income Tax Notice Assistant · CA Desk</p>
            </div>
          </div>
          <Badge className="bg-white/15 text-white border-white/20 hover:bg-white/20">
            {notices.length} notice{notices.length === 1 ? "" : "s"} on record
          </Badge>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-8">
        <Tabs value={tab} onValueChange={setTab} className="space-y-6">
          <TabsList className="bg-white border border-slate-200 shadow-sm rounded-xl p-1 h-auto flex-wrap">
            <TabsTrigger value="dashboard" className="gap-2 data-[state=active]:bg-blue-600 data-[state=active]:text-white rounded-lg px-4 py-2">
              <LayoutDashboard className="h-4 w-4" /> Dashboard
            </TabsTrigger>
            <TabsTrigger value="upload" className="gap-2 data-[state=active]:bg-blue-600 data-[state=active]:text-white rounded-lg px-4 py-2">
              <Upload className="h-4 w-4" /> Upload & Classify
            </TabsTrigger>
            <TabsTrigger value="deadlines" className="gap-2 data-[state=active]:bg-blue-600 data-[state=active]:text-white rounded-lg px-4 py-2">
              <Clock className="h-4 w-4" /> Deadline Checker
            </TabsTrigger>
            <TabsTrigger value="reply" className="gap-2 data-[state=active]:bg-blue-600 data-[state=active]:text-white rounded-lg px-4 py-2">
              <FileSignature className="h-4 w-4" /> AI Reply Generator
            </TabsTrigger>
          </TabsList>

          <TabsContent value="dashboard"><Dashboard onNavigate={setTab} /></TabsContent>
          <TabsContent value="upload"><NoticeUpload /></TabsContent>
          <TabsContent value="deadlines"><DeadlineChecker /></TabsContent>
          <TabsContent value="reply"><ReplyGenerator /></TabsContent>
        </Tabs>
      </main>

      <footer className="border-t border-slate-200 bg-white mt-12">
        <div className="max-w-7xl mx-auto px-6 py-6 text-xs text-slate-400 flex flex-wrap justify-between gap-2">
          <span>Prepared under the Income-tax Act, 1961 / Income-tax Act, 2025 · Finance Act provisions</span>
          <span>CA verification mandatory before finalisation</span>
        </div>
      </footer>
    </div>
  );
}