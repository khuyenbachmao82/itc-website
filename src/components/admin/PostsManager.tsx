"use client";

import { useState } from "react";
import Image from "next/image";
import {
  Plus,
  Pencil,
  Trash2,
  Eye,
  EyeOff,
  Save,
  X,
  Upload,
  FileText,
  Sparkles,
  ExternalLink,
  Bot,
  Calendar,
  Layers,
  ArrowRight,
} from "lucide-react";

export interface PostItem {
  id: string;
  slug: string;
  type: string;
  titleVi: string;
  titleEn: string;
  summaryVi: string;
  summaryEn: string;
  contentVi: string;
  contentEn: string;
  thumbnailUrl: string | null;
  pdfAttachmentUrl: string | null;
  isPublished: boolean;
  aiAllowed: boolean;
  publishedAt: string;
}

const EMPTY_FORM = {
  type: "NEWS",
  titleVi: "",
  titleEn: "",
  summaryVi: "",
  summaryEn: "",
  contentVi: "",
  contentEn: "",
  thumbnailUrl: "",
  pdfAttachmentUrl: "",
  isPublished: true,
  aiAllowed: true,
};

export default function PostsManager({ initialPosts }: { initialPosts: PostItem[] }) {
  const [posts, setPosts] = useState<PostItem[]>(initialPosts);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [translating, setTranslating] = useState(false);
  const [translateSuccess, setTranslateSuccess] = useState(false);
  const [activeTab, setActiveTab] = useState<"edit" | "preview">("edit");
  const [previewLang, setPreviewLang] = useState<"vi" | "en">("vi");
  const [error, setError] = useState("");

  const openCreate = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setError("");
    setActiveTab("edit");
    setTranslateSuccess(false);
    setShowForm(true);
  };

  const openEdit = (post: PostItem) => {
    setEditingId(post.id);
    setForm({
      type: post.type,
      titleVi: post.titleVi,
      titleEn: post.titleEn,
      summaryVi: post.summaryVi,
      summaryEn: post.summaryEn,
      contentVi: post.contentVi,
      contentEn: post.contentEn,
      thumbnailUrl: post.thumbnailUrl || "",
      pdfAttachmentUrl: post.pdfAttachmentUrl || "",
      isPublished: post.isPublished,
      aiAllowed: post.aiAllowed !== undefined ? post.aiAllowed : true,
    });
    setError("");
    setActiveTab("edit");
    setTranslateSuccess(false);
    setShowForm(true);
  };

  const handleUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
    field: "thumbnailUrl" | "pdfAttachmentUrl"
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("category", "NEWS");
      const res = await fetch("/api/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Upload thất bại");
      setForm((prev) => ({ ...prev, [field]: data.media.url }));
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Lỗi upload file");
    } finally {
      setUploading(false);
    }
  };

  const handleAiTranslate = async () => {
    if (!form.titleVi.trim() && !form.contentVi.trim()) {
      setError("Vui lòng nhập ít nhất Tiêu đề hoặc Nội dung tiếng Việt trước khi dùng AI dịch.");
      return;
    }
    setTranslating(true);
    setError("");
    setTranslateSuccess(false);

    try {
      const res = await fetch("/api/ai-translate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          titleVi: form.titleVi,
          summaryVi: form.summaryVi,
          contentVi: form.contentVi,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Dịch thuật AI thất bại.");

      setForm((prev) => ({
        ...prev,
        titleEn: data.data.titleEn || prev.titleEn,
        summaryEn: data.data.summaryEn || prev.summaryEn,
        contentEn: data.data.contentEn || prev.contentEn,
      }));
      setTranslateSuccess(true);
      setTimeout(() => setTranslateSuccess(false), 4000);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Có lỗi khi gọi AI dịch thuật.");
    } finally {
      setTranslating(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError("");

    try {
      const url = editingId ? `/api/posts/${editingId}` : "/api/posts";
      const method = editingId ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Lưu bài viết thất bại.");

      if (editingId) {
        setPosts((prev) =>
          prev.map((p) => (p.id === editingId ? data.data : p))
        );
      } else {
        setPosts((prev) => [data.data, ...prev]);
      }

      setShowForm(false);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Có lỗi xảy ra.");
    } finally {
      setSaving(false);
    }
  };

  const togglePublish = async (post: PostItem) => {
    const res = await fetch(`/api/posts/${post.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isPublished: !post.isPublished }),
    });
    if (res.ok) {
      const data = await res.json();
      setPosts((prev) => prev.map((p) => (p.id === post.id ? data.data : p)));
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Bạn có chắc chắn muốn xóa bài viết này?")) return;
    const res = await fetch(`/api/posts/${id}`, { method: "DELETE" });
    if (res.ok) {
      setPosts((prev) => prev.filter((p) => p.id !== id));
    }
  };

  const typeBadge = (type: string) => {
    if (type === "ANNOUNCEMENT") {
      return (
        <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-100 text-amber-800">
          Thông báo cảng
        </span>
      );
    }
    if (type === "CAREER") {
      return (
        <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800">
          Tuyển dụng
        </span>
      );
    }
    return (
      <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-cyan-100 text-cyan-800">
        Tin tức hoạt động
      </span>
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900">
            Quản lý Tin tức, Thông báo &amp; Tuyển dụng
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Đăng tin tức mới, thông báo vận hành cảng, lịch tàu hoặc cơ hội nghề nghiệp. Tích hợp AI dịch song ngữ 1 chạm.
          </p>
        </div>
        <button
          onClick={openCreate}
          className="px-5 py-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-700 text-white font-bold text-sm shadow-sm flex items-center gap-2 cursor-pointer transition-all"
        >
          <Plus className="w-4 h-4" />
          <span>Thêm bài viết mới</span>
        </button>
      </div>

      {/* Create / Edit Modal Form */}
      {showForm && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xl overflow-hidden transition-all">
          <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4 bg-slate-50/70">
            <div className="flex items-center gap-3">
              <h2 className="text-lg font-bold text-slate-900">
                {editingId ? "Chỉnh sửa bài viết" : "Đăng bài viết / Thông báo mới"}
              </h2>
              {/* Tab Selector */}
              <div className="flex items-center bg-slate-200/80 p-0.5 rounded-lg text-xs font-semibold">
                <button
                  type="button"
                  onClick={() => setActiveTab("edit")}
                  className={`px-3 py-1.5 rounded-md transition-all ${
                    activeTab === "edit"
                      ? "bg-white text-slate-900 shadow-sm"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  Biên soạn
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab("preview")}
                  className={`px-3 py-1.5 rounded-md flex items-center gap-1.5 transition-all ${
                    activeTab === "preview"
                      ? "bg-white text-cyan-700 shadow-sm"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>Xem trước (Live Preview)</span>
                </button>
              </div>
            </div>
            <button
              onClick={() => setShowForm(false)}
              className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-200 hover:text-slate-700 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {error && (
            <div className="mx-6 mt-4 p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold">
              {error}
            </div>
          )}

          {translateSuccess && (
            <div className="mx-6 mt-4 p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-emerald-600" />
              <span>AI đã dịch và tóm tắt Tiêu đề, Tóm tắt &amp; Nội dung tiếng Anh thành công!</span>
            </div>
          )}

          {activeTab === "edit" ? (
            <form onSubmit={handleSave} className="p-6 space-y-5">
              {/* Top controls: Category, IsPublished, AiAllowed */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-4 rounded-xl bg-slate-50 border border-slate-200/80">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                    Phân loại bài viết
                  </label>
                  <select
                    value={form.type}
                    onChange={(e) => setForm({ ...form, type: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white"
                  >
                    <option value="NEWS">Tin tức hoạt động cảng (NEWS)</option>
                    <option value="ANNOUNCEMENT">Thông báo vận hành / Nghỉ lễ (ANNOUNCEMENT)</option>
                    <option value="CAREER">Tin tuyển dụng ITC (CAREER)</option>
                  </select>
                </div>

                <div className="flex items-center">
                  <label className="flex items-center gap-2.5 cursor-pointer text-sm font-semibold text-slate-700">
                    <input
                      type="checkbox"
                      checked={form.isPublished}
                      onChange={(e) => setForm({ ...form, isPublished: e.target.checked })}
                      className="w-4 h-4 accent-cyan-600 rounded"
                    />
                    <span>Hiển thị công khai trên website</span>
                  </label>
                </div>

                <div className="flex items-center">
                  <label className="flex items-center gap-2.5 cursor-pointer text-sm font-semibold text-slate-700">
                    <input
                      type="checkbox"
                      checked={form.aiAllowed}
                      onChange={(e) => setForm({ ...form, aiAllowed: e.target.checked })}
                      className="w-4 h-4 accent-indigo-600 rounded"
                    />
                    <div className="flex items-center gap-1.5">
                      <Bot className="w-4 h-4 text-indigo-600" />
                      <span>Cho phép AI Trợ lý trích dẫn tư vấn</span>
                    </div>
                  </label>
                </div>
              </div>

              {/* AI Auto Translate Banner */}
              <div className="flex items-center justify-between p-3.5 rounded-xl bg-gradient-to-r from-cyan-50 via-blue-50 to-indigo-50 border border-cyan-200/80">
                <div className="flex items-center gap-2.5 text-xs text-slate-700">
                  <Sparkles className="w-4 h-4 text-cyan-600 shrink-0" />
                  <span>
                    Chỉ cần nhập Tiêu đề và Nội dung <strong>Tiếng Việt</strong>, sau đó nhấn nút để AI tự động dịch thuật ngữ hàng hải sang <strong>Tiếng Anh</strong>.
                  </span>
                </div>
                <button
                  type="button"
                  onClick={handleAiTranslate}
                  disabled={translating}
                  className="px-3.5 py-1.5 rounded-lg bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-700 hover:to-blue-700 text-white font-bold text-xs shadow-sm flex items-center gap-1.5 shrink-0 cursor-pointer disabled:opacity-50"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>{translating ? "AI đang dịch..." : "⚡ AI Dịch 1 Chạm"}</span>
                </button>
              </div>

              {/* Titles */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                    Tiêu đề (Tiếng Việt) *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.titleVi}
                    onChange={(e) => setForm({ ...form, titleVi: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:border-cyan-500 focus:outline-none"
                    placeholder="Ví dụ: Cảng SP-ITC tiếp nhận tuyến dịch vụ hàng hải quốc tế mới..."
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                    Tiêu đề (English)
                  </label>
                  <input
                    type="text"
                    value={form.titleEn}
                    onChange={(e) => setForm({ ...form, titleEn: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:border-cyan-500 focus:outline-none"
                    placeholder="English title (Click AI Dịch hoặc tự nhập)"
                  />
                </div>
              </div>

              {/* Summaries */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                    Tóm tắt ngắn (Tiếng Việt)
                  </label>
                  <textarea
                    rows={2}
                    value={form.summaryVi}
                    onChange={(e) => setForm({ ...form, summaryVi: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm focus:border-cyan-500 focus:outline-none"
                    placeholder="Tóm tắt ngắn 1-2 câu hiển thị tại danh sách tin tức..."
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                    Tóm tắt ngắn (English)
                  </label>
                  <textarea
                    rows={2}
                    value={form.summaryEn}
                    onChange={(e) => setForm({ ...form, summaryEn: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm focus:border-cyan-500 focus:outline-none"
                    placeholder="English summary..."
                  />
                </div>
              </div>

              {/* Detailed Contents */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                    Nội dung chi tiết (Tiếng Việt) *
                  </label>
                  <textarea
                    rows={8}
                    required
                    value={form.contentVi}
                    onChange={(e) => setForm({ ...form, contentVi: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-normal focus:border-cyan-500 focus:outline-none"
                    placeholder="Nhập toàn bộ nội dung bài viết bằng Tiếng Việt (hỗ trợ xuống dòng)..."
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                    Nội dung chi tiết (English)
                  </label>
                  <textarea
                    rows={8}
                    value={form.contentEn}
                    onChange={(e) => setForm({ ...form, contentEn: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-normal focus:border-cyan-500 focus:outline-none"
                    placeholder="English detailed content (tự động cập nhật khi nhấn AI Dịch)..."
                  />
                </div>
              </div>

              {/* Attachments: Thumbnail & PDF */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                    Ảnh bìa đại diện (URL hoặc Tải lên)
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={form.thumbnailUrl}
                      onChange={(e) => setForm({ ...form, thumbnailUrl: e.target.value })}
                      placeholder="/images/itc/spitc_terminal.jpg"
                      className="flex-1 px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
                    />
                    <label className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold flex items-center gap-1.5 cursor-pointer">
                      <Upload className="w-3.5 h-3.5" />
                      <span>{uploading ? "..." : "Tải ảnh"}</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => handleUpload(e, "thumbnailUrl")}
                      />
                    </label>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                    Văn bản PDF đính kèm (nếu có thông báo chính thức)
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={form.pdfAttachmentUrl}
                      onChange={(e) =>
                        setForm({ ...form, pdfAttachmentUrl: e.target.value })
                      }
                      placeholder="/uploads/thong-bao-cang.pdf"
                      className="flex-1 px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
                    />
                    <label className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold flex items-center gap-1.5 cursor-pointer">
                      <FileText className="w-3.5 h-3.5" />
                      <span>{uploading ? "..." : "Tải PDF"}</span>
                      <input
                        type="file"
                        accept="application/pdf"
                        className="hidden"
                        onChange={(e) => handleUpload(e, "pdfAttachmentUrl")}
                      />
                    </label>
                  </div>
                </div>
              </div>

              {/* Form Actions */}
              <div className="flex items-center justify-between pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setActiveTab("preview")}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 font-bold text-xs flex items-center gap-1.5 cursor-pointer"
                >
                  <Eye className="w-3.5 h-3.5 text-cyan-600" />
                  <span>Xem trước trước khi lưu</span>
                </button>

                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setShowForm(false)}
                    className="px-5 py-2.5 rounded-xl border border-slate-300 text-slate-700 font-bold text-sm hover:bg-slate-50 cursor-pointer"
                  >
                    Hủy
                  </button>
                  <button
                    type="submit"
                    disabled={saving}
                    className="px-6 py-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-700 text-white font-bold text-sm shadow-sm flex items-center gap-2 disabled:opacity-60 cursor-pointer"
                  >
                    <Save className="w-4 h-4" />
                    <span>{saving ? "Đang lưu..." : "Lưu bài viết"}</span>
                  </button>
                </div>
              </div>
            </form>
          ) : (
            /* Live Preview Screen */
            <div className="p-6 space-y-6">
              <div className="flex items-center justify-between pb-3 border-b border-slate-200">
                <div className="text-xs text-slate-500">
                  Đây là giao diện thực tế mà đối tác, hãng tàu và khách hàng sẽ nhìn thấy trên trang bài viết chi tiết.
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-slate-600">Xem ngôn ngữ:</span>
                  <div className="inline-flex rounded-lg bg-slate-100 p-0.5 text-xs font-bold">
                    <button
                      type="button"
                      onClick={() => setPreviewLang("vi")}
                      className={`px-2.5 py-1 rounded-md ${
                        previewLang === "vi" ? "bg-white text-slate-900 shadow-xs" : "text-slate-500"
                      }`}
                    >
                      Tiếng Việt
                    </button>
                    <button
                      type="button"
                      onClick={() => setPreviewLang("en")}
                      className={`px-2.5 py-1 rounded-md ${
                        previewLang === "en" ? "bg-white text-slate-900 shadow-xs" : "text-slate-500"
                      }`}
                    >
                      English
                    </button>
                  </div>
                </div>
              </div>

              {/* Preview container */}
              <div className="max-w-3xl mx-auto bg-slate-50 p-6 sm:p-8 rounded-2xl border border-slate-200">
                <div className="flex flex-wrap items-center gap-3 mb-4">
                  {typeBadge(form.type)}
                  <span className="text-xs text-slate-500 flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-slate-400" />
                    Hôm nay
                  </span>
                  {form.aiAllowed && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-indigo-50 text-indigo-700">
                      <Bot className="w-3 h-3" />
                      AI Assisted
                    </span>
                  )}
                </div>

                <h1 className="text-2xl sm:text-3xl font-black text-slate-900 leading-tight mb-4">
                  {previewLang === "vi"
                    ? form.titleVi || "Tiêu đề bài viết Tiếng Việt"
                    : form.titleEn || form.titleVi || "Article English Title"}
                </h1>

                {(previewLang === "vi" ? form.summaryVi : form.summaryEn || form.summaryVi) && (
                  <p className="text-base text-slate-700 font-medium leading-relaxed mb-6 border-l-4 border-cyan-500 pl-4 bg-white/60 py-2 rounded-r-lg">
                    {previewLang === "vi" ? form.summaryVi : form.summaryEn || form.summaryVi}
                  </p>
                )}

                {form.thumbnailUrl && (
                  <div className="relative aspect-video rounded-xl overflow-hidden mb-6 border border-slate-200 bg-slate-200">
                    <Image
                      src={form.thumbnailUrl}
                      alt="Preview banner"
                      fill
                      className="object-cover"
                      unoptimized
                    />
                  </div>
                )}

                <div className="prose max-w-none text-slate-800 text-sm leading-relaxed whitespace-pre-wrap mb-8">
                  {previewLang === "vi"
                    ? form.contentVi || "Nội dung bài viết sẽ hiển thị tại đây..."
                    : form.contentEn || form.contentVi || "Detailed article content will render here..."}
                </div>

                {form.pdfAttachmentUrl && (
                  <div className="p-4 rounded-xl bg-white border border-slate-200 flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg bg-rose-50 text-rose-600 flex items-center justify-center font-bold text-xs">
                        PDF
                      </div>
                      <div>
                        <div className="font-bold text-slate-900 text-sm">Văn bản thông báo gốc đính kèm</div>
                        <div className="text-xs text-slate-500 truncate max-w-md">{form.pdfAttachmentUrl}</div>
                      </div>
                    </div>
                    <span className="px-3 py-1.5 rounded-lg bg-slate-100 text-slate-700 font-bold text-xs flex items-center gap-1.5">
                      <span>Mở xem PDF</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </span>
                  </div>
                )}
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setActiveTab("edit")}
                  className="px-5 py-2.5 rounded-xl border border-slate-300 text-slate-700 font-bold text-sm hover:bg-slate-50 cursor-pointer"
                >
                  Quay lại biên soạn
                </button>
                <button
                  type="button"
                  onClick={handleSave}
                  disabled={saving}
                  className="px-6 py-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-700 text-white font-bold text-sm shadow-sm flex items-center gap-2 cursor-pointer"
                >
                  <Save className="w-4 h-4" />
                  <span>{saving ? "Đang lưu..." : "Xác nhận & Lưu bài"}</span>
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Posts Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-5 py-3.5">Phân loại</th>
                <th className="px-5 py-3.5">Tiêu đề bài viết</th>
                <th className="px-5 py-3.5 text-center">AI RAG</th>
                <th className="px-5 py-3.5 text-center">Hiển thị</th>
                <th className="px-5 py-3.5 text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {posts.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-5 py-8 text-center text-slate-500">
                    Chưa có bài viết nào. Hãy bấm &ldquo;Thêm bài viết mới&rdquo;.
                  </td>
                </tr>
              ) : (
                posts.map((post) => (
                  <tr key={post.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="px-5 py-4 whitespace-nowrap">{typeBadge(post.type)}</td>
                    <td className="px-5 py-4 max-w-md">
                      <div className="font-bold text-slate-900 line-clamp-1">{post.titleVi}</div>
                      <div className="text-xs text-slate-500 mt-0.5 line-clamp-1">{post.titleEn}</div>
                      {post.pdfAttachmentUrl && (
                        <div className="mt-1 flex items-center gap-1 text-[11px] font-semibold text-rose-600">
                          <FileText className="w-3 h-3" />
                          <span>Kèm file PDF</span>
                        </div>
                      )}
                    </td>
                    <td className="px-5 py-4 whitespace-nowrap text-center">
                      {post.aiAllowed ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold bg-indigo-50 text-indigo-700" title="Được phép sử dụng bởi AI Trợ lý">
                          <Bot className="w-3 h-3" />
                          <span>AI On</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold bg-slate-100 text-slate-400" title="Bị giới hạn khỏi AI">
                          <span>AI Off</span>
                        </span>
                      )}
                    </td>
                    <td className="px-5 py-4 whitespace-nowrap text-center">
                      <button
                        onClick={() => togglePublish(post)}
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold cursor-pointer transition-all ${
                          post.isPublished
                            ? "bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                            : "bg-slate-100 text-slate-500 hover:bg-slate-200"
                        }`}
                      >
                        {post.isPublished ? (
                          <>
                            <Eye className="w-3.5 h-3.5" />
                            <span>Đang hiện</span>
                          </>
                        ) : (
                          <>
                            <EyeOff className="w-3.5 h-3.5" />
                            <span>Đang ẩn</span>
                          </>
                        )}
                      </button>
                    </td>
                    <td className="px-5 py-4 whitespace-nowrap text-right space-x-1">
                      <a
                        href={`/news/${post.slug}`}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-block p-2 rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-800"
                        title="Xem trang công khai"
                      >
                        <ExternalLink className="w-4 h-4" />
                      </a>
                      <button
                        onClick={() => openEdit(post)}
                        className="p-2 rounded-lg text-slate-600 hover:bg-cyan-50 hover:text-cyan-700 cursor-pointer"
                        title="Chỉnh sửa"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(post.id)}
                        className="p-2 rounded-lg text-slate-600 hover:bg-rose-50 hover:text-rose-700 cursor-pointer"
                        title="Xóa"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
