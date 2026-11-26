"use client";

import { useState } from "react";
import Link from "next/link";
import { Eye, CheckCircle2, ArrowLeft, X, Loader2 } from "lucide-react";

const SECTION_LABELS: Record<string, string> = {
  company_info: "Thông tin chung",
  banners: "Banners",
  services: "Dịch vụ",
  contacts: "Danh bạ",
  portals: "Portals",
};

export default function PreviewBanner({
  draftSections = [],
}: {
  draftSections?: string[];
}) {
  const [publishing, setPublishing] = useState(false);
  const [exiting, setExiting] = useState(false);

  const handlePublish = async () => {
    setPublishing(true);
    try {
      const res = await fetch("/api/draft/publish", { method: "POST" });
      if (res.ok) {
        window.location.reload();
      } else {
        alert("Không thể xuất bản bản nháp. Vui lòng kiểm tra phiên đăng nhập Admin.");
      }
    } finally {
      setPublishing(false);
    }
  };

  const handleExitPreview = async () => {
    setExiting(true);
    try {
      await fetch("/api/preview", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ enabled: false }),
      });
      window.location.reload();
    } finally {
      setExiting(false);
    }
  };

  return (
    <div className="sticky top-0 z-[60] bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600 text-slate-950 shadow-lg border-b border-amber-700/30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5 text-xs sm:text-sm font-bold">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-950 text-amber-400 text-[11px] font-black tracking-wide">
            <Eye className="w-3.5 h-3.5" />
            <span>PREVIEW MODE</span>
          </span>
          <span>
            Đang xem trước bản nháp — Khách hàng bên ngoài chưa thấy thay đổi này.
          </span>
          {draftSections.length > 0 && (
            <span className="px-2.5 py-0.5 rounded-lg bg-white/40 text-slate-900 text-xs font-extrabold">
              Chờ duyệt: {draftSections.map((s) => SECTION_LABELS[s] || s).join(", ")}
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
          <button
            type="button"
            onClick={handlePublish}
            disabled={publishing || exiting}
            className="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm flex items-center gap-1.5 cursor-pointer disabled:opacity-60 transition-colors"
          >
            {publishing ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <CheckCircle2 className="w-3.5 h-3.5" />
            )}
            <span>{publishing ? "Đang xuất bản..." : "Xuất bản chính thức (Commit)"}</span>
          </button>

          <Link
            href="/admin/content"
            className="px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white flex items-center gap-1.5 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Quay lại Admin</span>
          </Link>

          <button
            type="button"
            onClick={handleExitPreview}
            disabled={publishing || exiting}
            className="px-3 py-1.5 rounded-xl bg-white/80 hover:bg-white text-slate-900 flex items-center gap-1 cursor-pointer disabled:opacity-60 transition-colors"
            title="Thoát chế độ xem trước"
          >
            <X className="w-3.5 h-3.5" />
            <span>Thoát Preview</span>
          </button>
        </div>
      </div>
    </div>
  );
}
