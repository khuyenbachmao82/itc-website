"use client";

import { useState } from "react";
import {
  MessageSquare,
  CheckCircle2,
  Clock,
  Send,
  X,
  AlertTriangle,
} from "lucide-react";

export interface FeedbackItem {
  id: string;
  fullName: string;
  companyName: string | null;
  email: string;
  phone: string;
  subject: string;
  message: string;
  status: string;
  adminReply: string | null;
  repliedBy: string | null;
  repliedAt: string | null;
  createdAt: string;
}

export default function FeedbackManager({
  initialFeedbacks,
}: {
  initialFeedbacks: FeedbackItem[];
}) {
  const [feedbacks, setFeedbacks] = useState<FeedbackItem[]>(initialFeedbacks);
  const [filter, setFilter] = useState<"ALL" | "NEW" | "IN_PROGRESS" | "RESOLVED">("ALL");
  const [selected, setSelected] = useState<FeedbackItem | null>(null);
  const [replyText, setReplyText] = useState("");
  const [replyStatus, setReplyStatus] = useState("RESOLVED");
  const [saving, setSaving] = useState(false);

  const openModal = (item: FeedbackItem) => {
    setSelected(item);
    setReplyText(item.adminReply || "");
    setReplyStatus(item.status === "NEW" ? "RESOLVED" : item.status);
  };

  const handleSaveReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected) return;
    setSaving(true);

    try {
      const res = await fetch(`/api/feedback/${selected.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: replyStatus,
          adminReply: replyText,
        }),
      });
      const data = await res.json();
      if (res.ok && data.data) {
        setFeedbacks((prev) =>
          prev.map((f) => (f.id === selected.id ? data.data : f))
        );
        setSelected(null);
      }
    } finally {
      setSaving(false);
    }
  };

  const filtered = feedbacks.filter((f) =>
    filter === "ALL" ? true : f.status === filter
  );

  const statusBadge = (status: string) => {
    if (status === "RESOLVED") {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800">
          <CheckCircle2 className="w-3 h-3" />
          <span>Đã giải quyết</span>
        </span>
      );
    }
    if (status === "IN_PROGRESS") {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-cyan-100 text-cyan-800">
          <Clock className="w-3 h-3" />
          <span>Đang xử lý</span>
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-100 text-amber-800">
        <AlertTriangle className="w-3 h-3" />
        <span>Mới (NEW)</span>
      </span>
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900">
            Quản lý &amp; Phản hồi Complain Khách hàng
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Tiếp nhận, phản hồi chính thức và tự động ghi nhận thời gian xử lý KPI cho Admin.
          </p>
        </div>

        <div className="flex items-center gap-1.5 bg-white p-1 rounded-xl border border-slate-200 shadow-sm">
          {(["ALL", "NEW", "IN_PROGRESS", "RESOLVED"] as const).map((st) => (
            <button
              key={st}
              onClick={() => setFilter(st)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition-colors ${
                filter === st
                  ? "bg-slate-900 text-white"
                  : "text-slate-600 hover:bg-slate-100"
              }`}
            >
              {st === "ALL"
                ? "Tất cả"
                : st === "NEW"
                ? "Mới"
                : st === "IN_PROGRESS"
                ? "Đang xử lý"
                : "Đã xong"}
            </button>
          ))}
        </div>
      </div>

      {/* List */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm divide-y divide-slate-100">
        {filtered.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500">
            Không có phản ánh nào trong mục này.
          </div>
        ) : (
          filtered.map((fb) => (
            <div
              key={fb.id}
              className="p-5 hover:bg-slate-50 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="space-y-1.5 flex-1">
                <div className="flex flex-wrap items-center gap-2.5">
                  {statusBadge(fb.status)}
                  <span className="font-bold text-sm text-slate-900">{fb.fullName}</span>
                  {fb.companyName && (
                    <span className="text-xs text-slate-500">({fb.companyName})</span>
                  )}
                  <span className="text-[11px] text-slate-400">
                    • {new Date(fb.createdAt).toLocaleString("vi-VN")}
                  </span>
                </div>
                <div className="text-xs font-bold text-cyan-700">{fb.subject}</div>
                <p className="text-xs text-slate-600 leading-relaxed">{fb.message}</p>
                <div className="text-[11px] text-slate-400">
                  SĐT: {fb.phone} • Email: {fb.email}
                </div>

                {fb.adminReply && (
                  <div className="mt-2 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900">
                    <div className="font-bold text-emerald-800 mb-0.5">
                      Phản hồi từ {fb.repliedBy || "Admin"}:
                    </div>
                    <div>{fb.adminReply}</div>
                  </div>
                )}
              </div>

              <button
                onClick={() => openModal(fb)}
                className="shrink-0 px-4 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-700 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer self-start sm:self-center"
              >
                <MessageSquare className="w-3.5 h-3.5" />
                <span>{fb.adminReply ? "Cập nhật phản hồi" : "Phản hồi ngay"}</span>
              </button>
            </div>
          ))
        )}
      </div>

      {/* Reply Modal */}
      {selected && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setSelected(null)}
        >
          <div
            className="bg-white rounded-2xl max-w-lg w-full shadow-2xl border border-slate-200 overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between">
              <h3 className="font-bold text-sm">
                Phản hồi khách hàng: {selected.fullName}
              </h3>
              <button
                onClick={() => setSelected(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveReply} className="p-6 space-y-4">
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-700">
                <div className="font-bold text-slate-900 mb-1">{selected.subject}</div>
                <div>{selected.message}</div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                  Trạng thái xử lý
                </label>
                <select
                  value={replyStatus}
                  onChange={(e) => setReplyStatus(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm bg-white"
                >
                  <option value="IN_PROGRESS">Đang xử lý (IN_PROGRESS)</option>
                  <option value="RESOLVED">Đã giải quyết xong (RESOLVED)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                  Nội dung phản hồi chính thức *
                </label>
                <textarea
                  rows={4}
                  required
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  placeholder="Nhập câu trả lời gửi đến khách hàng..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setSelected(null)}
                  className="px-4 py-2 rounded-xl border border-slate-300 text-xs font-bold text-slate-700 cursor-pointer"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-700 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>{saving ? "Đang lưu..." : "Lưu & Ghi nhận KPI"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
