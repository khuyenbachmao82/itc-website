"use client";

import { useState } from "react";
import Image from "next/image";
import {
  Upload,
  Copy,
  Trash2,
  FileText,
  CheckCircle2,
  Search,
  ExternalLink,
} from "lucide-react";

export interface MediaItem {
  id: string;
  filename: string;
  originalName: string;
  mimeType: string;
  size: number;
  url: string;
  altVi: string | null;
  altEn: string | null;
  category: string;
  createdAt: string;
}

export default function MediaManager({
  initialMedia,
}: {
  initialMedia: MediaItem[];
}) {
  const [mediaList, setMediaList] = useState<MediaItem[]>(initialMedia);
  const [category, setCategory] = useState("ALL");
  const [search, setSearch] = useState("");
  const [uploading, setUploading] = useState(false);
  const [toast, setToast] = useState("");

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(""), 3000);
  };

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("category", category === "ALL" ? "GENERAL" : category);

      const res = await fetch("/api/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Upload thất bại");

      setMediaList((prev) => [
        {
          ...data.media,
          createdAt: new Date().toISOString(),
        },
        ...prev,
      ]);
      notify("Đã tải lên tệp mới thành công!");
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : "Lỗi tải tệp");
    } finally {
      setUploading(false);
    }
  };

  const copyUrl = (url: string) => {
    navigator.clipboard.writeText(url);
    notify("Đã sao chép đường dẫn: " + url);
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Bạn có chắc chắn muốn xóa file này?")) return;
    try {
      const res = await fetch(`/api/upload?id=${id}`, { method: "DELETE" });
      if (res.ok) {
        setMediaList((prev) => prev.filter((m) => m.id !== id));
        notify("Đã xóa file media!");
      }
    } catch {
      alert("Lỗi xóa file");
    }
  };

  const filtered = mediaList.filter((m) => {
    const matchCat = category === "ALL" || m.category === category;
    const matchSearch =
      !search ||
      m.originalName.toLowerCase().includes(search.toLowerCase()) ||
      m.url.toLowerCase().includes(search.toLowerCase());
    return matchCat && matchSearch;
  });

  const formatSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900">
            Kho Media &amp; Tài liệu Cảng
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Quản lý tất cả hình ảnh, tài liệu PDF biểu cước và văn bản thông báo đã tải lên website.
          </p>
        </div>

        <div className="flex items-center gap-3">
          {toast && (
            <div className="px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold flex items-center gap-2 shadow-md">
              <CheckCircle2 className="w-4 h-4" />
              <span>{toast}</span>
            </div>
          )}

          <label className="px-5 py-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-700 text-white font-bold text-xs shadow-sm flex items-center gap-2 cursor-pointer transition-colors">
            <Upload className="w-4 h-4" />
            <span>{uploading ? "Đang tải lên..." : "Tải tệp mới"}</span>
            <input
              type="file"
              accept="image/*,application/pdf"
              className="hidden"
              onChange={handleUpload}
              disabled={uploading}
            />
          </label>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2 overflow-x-auto">
          {["ALL", "BANNER", "PORT", "SERVICE", "NEWS", "GENERAL"].map((cat) => (
            <button
              key={cat}
              onClick={() => setCategory(cat)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold cursor-pointer transition-colors ${
                category === cat
                  ? "bg-slate-900 text-white"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              {cat === "ALL" ? "Tất cả" : cat}
            </button>
          ))}
        </div>

        <div className="relative min-w-[240px]">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Tìm theo tên file..."
            className="w-full pl-9 pr-3.5 py-1.5 rounded-xl border border-slate-300 text-xs"
          />
        </div>
      </div>

      {/* Media Grid */}
      {filtered.length === 0 ? (
        <div className="bg-white p-12 rounded-2xl border border-slate-200 text-center text-slate-400 text-sm">
          Chưa có tệp nào trong mục này. Bấm &ldquo;Tải tệp mới&rdquo; ở góc phải để thêm ảnh hoặc tài liệu PDF.
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {filtered.map((item) => {
            const isPdf = item.mimeType === "application/pdf" || item.url.endsWith(".pdf");
            return (
              <div
                key={item.id}
                className="group bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm hover:shadow-md transition-all flex flex-col justify-between"
              >
                <div className="relative aspect-video w-full bg-slate-100 overflow-hidden flex items-center justify-center">
                  {isPdf ? (
                    <div className="flex flex-col items-center justify-center text-rose-500 p-2">
                      <FileText className="w-10 h-10" />
                      <span className="text-[10px] font-bold mt-1 uppercase">Tài liệu PDF</span>
                    </div>
                  ) : (
                    <Image
                      src={item.url}
                      alt={item.originalName}
                      fill
                      className="object-cover group-hover:scale-105 transition-transform"
                    />
                  )}
                  <div className="absolute top-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <a
                      href={item.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-1.5 rounded-lg bg-slate-900/80 hover:bg-slate-900 text-white text-xs"
                      title="Mở file"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>
                </div>

                <div className="p-3 space-y-1.5 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="text-xs font-bold text-slate-900 truncate" title={item.originalName}>
                      {item.originalName}
                    </div>
                    <div className="text-[10px] text-slate-400 flex items-center justify-between pt-1">
                      <span>{formatSize(item.size)}</span>
                      <span className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 font-semibold">
                        {item.category}
                      </span>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-1">
                    <button
                      onClick={() => copyUrl(item.url)}
                      className="flex-1 px-2 py-1 rounded-lg bg-slate-100 hover:bg-cyan-50 hover:text-cyan-700 text-slate-700 text-[11px] font-bold flex items-center justify-center gap-1 cursor-pointer transition-colors"
                      title="Sao chép URL"
                    >
                      <Copy className="w-3 h-3" />
                      <span>Copy link</span>
                    </button>
                    <button
                      onClick={() => handleDelete(item.id)}
                      className="p-1 rounded-lg text-slate-400 hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
                      title="Xóa tệp"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
