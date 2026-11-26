"use client";

import { useState } from "react";
import {
  Save,
  Bot,
  Globe,
  Layers,
  Plus,
  Trash2,
  CheckCircle2,
  ShieldAlert,
  Image as ImageIcon,
  PhoneCall,
  Upload,
  ExternalLink,
} from "lucide-react";

export interface CompanyInfo {
  companyNameVi: string;
  companyNameEn: string;
  portNameVi: string;
  portNameEn: string;
  portCode: string;
  hotline: string;
  phone: string;
  email: string;
  addressVi: string;
  addressEn: string;
  ePortUrl: string;
  smarthubUrl: string;
}

export interface ServiceItem {
  id: string;
  slug: string;
  titleVi: string;
  titleEn: string;
  excerptVi: string;
  excerptEn: string;
  contentVi: string;
  contentEn: string;
  icon?: string;
  thumbnailUrl?: string | null;
  isFeatured: boolean;
  aiAllowed: boolean;
}

export interface BannerItem {
  id: string;
  titleVi: string;
  titleEn: string;
  subTitleVi: string | null;
  subTitleEn: string | null;
  imageUrl: string;
  linkUrl: string | null;
  orderNumber: number;
  isActive: boolean;
}

export interface DepartmentContactItem {
  id: string;
  company: string;
  departmentVi: string;
  departmentEn: string;
  phone: string;
  email: string;
  location: string | null;
  orderNumber: number;
}

export interface AiKnowledgeItem {
  id: string;
  title: string;
  content: string;
  category: string;
  isActive: boolean;
}

export interface PostScopeItem {
  id: string;
  titleVi: string;
  type: string;
  isPublished: boolean;
  aiAllowed: boolean;
}

export interface PortalItem {
  id: string;
  nameVi: string;
  nameEn: string;
  descriptionVi: string | null;
  descriptionEn: string | null;
  url: string;
  icon: string;
  category: string;
  orderNumber: number;
  isActive: boolean;
  isFeatured: boolean;
}

export default function ContentManager({
  initialCompanyInfo,
  initialServices,
  initialBanners,
  initialDepartmentContacts,
  initialAiKnowledge,
  initialPosts,
  initialPortals = [],
}: {
  initialCompanyInfo: CompanyInfo;
  initialServices: ServiceItem[];
  initialBanners: BannerItem[];
  initialDepartmentContacts: DepartmentContactItem[];
  initialAiKnowledge: AiKnowledgeItem[];
  initialPosts: PostScopeItem[];
  initialPortals?: PortalItem[];
}) {
  const [tab, setTab] = useState<"GENERAL" | "BANNERS" | "SERVICES" | "CONTACTS" | "PORTALS" | "AI_SCOPE">("GENERAL");
  const [companyInfo, setCompanyInfo] = useState<CompanyInfo>(initialCompanyInfo);
  const [services, setServices] = useState<ServiceItem[]>(initialServices);
  const [banners, setBanners] = useState<BannerItem[]>(initialBanners);
  const [contacts, setContacts] = useState<DepartmentContactItem[]>(initialDepartmentContacts);
  const [aiItems, setAiItems] = useState<AiKnowledgeItem[]>(initialAiKnowledge);
  const [posts, setPosts] = useState<PostScopeItem[]>(initialPosts);
  const [portals, setPortals] = useState<PortalItem[]>(initialPortals);

  // Form thêm mới Portal
  const [showAddPortal, setShowAddPortal] = useState(false);
  const [newPortal, setNewPortal] = useState({
    nameVi: "",
    nameEn: "",
    descriptionVi: "",
    descriptionEn: "",
    url: "",
    icon: "Monitor",
    category: "EPORT",
    orderNumber: 0,
    isActive: true,
    isFeatured: true,
  });

  // Form thêm mới Banner
  const [showAddBanner, setShowAddBanner] = useState(false);
  const [newBanner, setNewBanner] = useState({
    titleVi: "",
    titleEn: "",
    subTitleVi: "",
    subTitleEn: "",
    imageUrl: "/images/itc/cang.jpg",
    linkUrl: "",
    orderNumber: 0,
    isActive: true,
  });

  // Form thêm mới Phòng ban
  const [showAddContact, setShowAddContact] = useState(false);
  const [newContact, setNewContact] = useState({
    company: "SP_ITC",
    departmentVi: "",
    departmentEn: "",
    phone: "",
    email: "",
    location: "Tòa nhà điều hành Cảng SP-ITC",
    orderNumber: 0,
  });

  // Form thêm mới AI Knowledge
  const [newAiTitle, setNewAiTitle] = useState("");
  const [newAiCategory, setNewAiCategory] = useState("POLICY");
  const [newAiContent, setNewAiContent] = useState("");

  const [toast, setToast] = useState("");
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(""), 3000);
  };

  const handleUploadImage = async (file: File): Promise<string | null> => {
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("category", "PORT");
      const res = await fetch("/api/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Upload thất bại");
      return data.media.url;
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : "Lỗi upload file");
      return null;
    } finally {
      setUploading(false);
    }
  };

  const saveCompanyInfo = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const res = await fetch("/api/content", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ target: "company_info", payload: companyInfo }),
    });
    setSaving(false);
    if (res.ok) notify("Đã lưu thông tin chung & cấu hình liên kết!");
  };

  const handleCreateBanner = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const res = await fetch("/api/content", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ target: "banner", payload: newBanner }),
    });
    setSaving(false);
    if (res.ok) {
      const data = await res.json();
      setBanners((prev) => [...prev, data.data]);
      setShowAddBanner(false);
      setNewBanner({
        titleVi: "",
        titleEn: "",
        subTitleVi: "",
        subTitleEn: "",
        imageUrl: "/images/itc/cang.jpg",
        linkUrl: "",
        orderNumber: banners.length + 1,
        isActive: true,
      });
      notify("Đã thêm banner mới thành công!");
    }
  };

  const saveBanner = async (banner: BannerItem) => {
    setSaving(true);
    const res = await fetch("/api/content", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ target: "banner", id: banner.id, payload: banner }),
    });
    setSaving(false);
    if (res.ok) notify("Đã cập nhật Banner!");
  };

  const deleteBanner = async (id: string) => {
    if (!confirm("Bạn có chắc muốn xóa banner này?")) return;
    setSaving(true);
    const res = await fetch(`/api/content?target=banner&id=${id}`, { method: "DELETE" });
    setSaving(false);
    if (res.ok) {
      setBanners((prev) => prev.filter((b) => b.id !== id));
      notify("Đã xóa banner!");
    }
  };

  const saveService = async (svc: ServiceItem) => {
    setSaving(true);
    const res = await fetch("/api/content", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ target: "service", id: svc.id, payload: svc }),
    });
    setSaving(false);
    if (res.ok) notify("Đã lưu cập nhật dịch vụ!");
  };

  const handleCreateContact = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const res = await fetch("/api/content", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ target: "department_contact", payload: newContact }),
    });
    setSaving(false);
    if (res.ok) {
      const data = await res.json();
      setContacts((prev) => [...prev, data.data]);
      setShowAddContact(false);
      setNewContact({
        company: "SP_ITC",
        departmentVi: "",
        departmentEn: "",
        phone: "",
        email: "",
        location: "Tòa nhà điều hành Cảng SP-ITC",
        orderNumber: contacts.length + 1,
      });
      notify("Đã thêm phòng ban mới vào danh bạ!");
    }
  };

  const saveContact = async (c: DepartmentContactItem) => {
    setSaving(true);
    const res = await fetch("/api/content", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ target: "department_contact", id: c.id, payload: c }),
    });
    setSaving(false);
    if (res.ok) notify("Đã lưu cập nhật danh bạ phòng ban!");
  };

  const deleteContact = async (id: string) => {
    if (!confirm("Bạn có chắc muốn xóa phòng ban này khỏi danh bạ?")) return;
    setSaving(true);
    const res = await fetch(`/api/content?target=department_contact&id=${id}`, { method: "DELETE" });
    setSaving(false);
    if (res.ok) {
      setContacts((prev) => prev.filter((c) => c.id !== id));
      notify("Đã xóa phòng ban khỏi danh bạ!");
    }
  };

  const addAiKnowledge = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAiTitle.trim() || !newAiContent.trim()) return;
    setSaving(true);
    const res = await fetch("/api/ai-knowledge", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: newAiTitle,
        category: newAiCategory,
        content: newAiContent,
      }),
    });
    setSaving(false);
    if (res.ok) {
      const data = await res.json();
      setAiItems((prev) => [data.data, ...prev]);
      setNewAiTitle("");
      setNewAiContent("");
      notify("Đã thêm quy tắc vào khuôn khổ AI!");
    }
  };

  const toggleAiKnowledge = async (item: AiKnowledgeItem) => {
    const res = await fetch(`/api/ai-knowledge/${item.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isActive: !item.isActive }),
    });
    if (res.ok) {
      setAiItems((prev) =>
        prev.map((i) => (i.id === item.id ? { ...i, isActive: !i.isActive } : i))
      );
      notify("Đã thay đổi trạng thái quy tắc AI!");
    }
  };

  const deleteAiKnowledge = async (id: string) => {
    if (!confirm("Bạn có chắc muốn xóa quy tắc AI này?")) return;
    const res = await fetch(`/api/ai-knowledge/${id}`, { method: "DELETE" });
    if (res.ok) {
      setAiItems((prev) => prev.filter((i) => i.id !== id));
      notify("Đã xóa quy tắc khỏi khuôn khổ AI!");
    }
  };

  const togglePostAiAllowed = async (post: PostScopeItem) => {
    const res = await fetch(`/api/posts/${post.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ aiAllowed: !post.aiAllowed }),
    });
    if (res.ok) {
      setPosts((prev) =>
        prev.map((p) => (p.id === post.id ? { ...p, aiAllowed: !p.aiAllowed } : p))
      );
      notify("Đã cập nhật quyền trả lời của AI cho bài viết!");
    }
  };

  const addPortal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPortal.nameVi || !newPortal.url) return;
    setSaving(true);
    try {
      const res = await fetch("/api/portals", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...newPortal, orderNumber: portals.length + 1 }),
      });
      if (res.ok) {
        const data = await res.json();
        setPortals((prev) => [...prev, data.data]);
        setShowAddPortal(false);
        setNewPortal({
          nameVi: "",
          nameEn: "",
          descriptionVi: "",
          descriptionEn: "",
          url: "",
          icon: "Monitor",
          category: "EPORT",
          orderNumber: 0,
          isActive: true,
          isFeatured: true,
        });
        notify("Đã thêm cổng dịch vụ mới thành công!");
      }
    } finally {
      setSaving(false);
    }
  };

  const savePortal = async (p: PortalItem) => {
    setSaving(true);
    try {
      const res = await fetch(`/api/portals/${p.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(p),
      });
      if (res.ok) notify("Đã lưu cập nhật cổng dịch vụ!");
    } finally {
      setSaving(false);
    }
  };

  const deletePortal = async (id: string) => {
    if (!confirm("Bạn có chắc muốn xóa cổng dịch vụ này?")) return;
    setSaving(true);
    try {
      const res = await fetch(`/api/portals/${id}`, { method: "DELETE" });
      if (res.ok) {
        setPortals((prev) => prev.filter((p) => p.id !== id));
        notify("Đã xóa cổng dịch vụ!");
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900">
            Quản trị Nội dung Web &amp; Dữ liệu Cảng
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Chỉnh sửa thông tin doanh nghiệp, banner, dịch vụ, danh bạ phòng ban và kiểm soát phạm vi trả lời của AI.
          </p>
        </div>

        {toast && (
          <div className="px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold flex items-center gap-2 shadow-md">
            <CheckCircle2 className="w-4 h-4" />
            <span>{toast}</span>
          </div>
        )}
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3">
        <button
          onClick={() => setTab("GENERAL")}
          className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-2 cursor-pointer transition-colors ${
            tab === "GENERAL"
              ? "bg-slate-900 text-white"
              : "bg-white text-slate-600 hover:bg-slate-200"
          }`}
        >
          <Globe className="w-4 h-4" />
          <span>Thông tin chung &amp; Cổng ngoài</span>
        </button>

        <button
          onClick={() => setTab("BANNERS")}
          className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-2 cursor-pointer transition-colors ${
            tab === "BANNERS"
              ? "bg-slate-900 text-white"
              : "bg-white text-slate-600 hover:bg-slate-200"
          }`}
        >
          <ImageIcon className="w-4 h-4" />
          <span>Banners Trang chủ ({banners.length})</span>
        </button>

        <button
          onClick={() => setTab("SERVICES")}
          className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-2 cursor-pointer transition-colors ${
            tab === "SERVICES"
              ? "bg-slate-900 text-white"
              : "bg-white text-slate-600 hover:bg-slate-200"
          }`}
        >
          <Layers className="w-4 h-4" />
          <span>Khối Dịch vụ ({services.length})</span>
        </button>

        <button
          onClick={() => setTab("CONTACTS")}
          className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-2 cursor-pointer transition-colors ${
            tab === "CONTACTS"
              ? "bg-slate-900 text-white"
              : "bg-white text-slate-600 hover:bg-slate-200"
          }`}
        >
          <PhoneCall className="w-4 h-4" />
          <span>Danh bạ Phòng ban ({contacts.length})</span>
        </button>

        <button
          onClick={() => setTab("PORTALS")}
          className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-2 cursor-pointer transition-colors ${
            tab === "PORTALS"
              ? "bg-slate-900 text-white"
              : "bg-white text-slate-600 hover:bg-slate-200"
          }`}
        >
          <ExternalLink className="w-4 h-4" />
          <span>Cổng Dịch vụ &amp; Portals ({portals.length})</span>
        </button>

        <button
          onClick={() => setTab("AI_SCOPE")}
          className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-2 cursor-pointer transition-colors ${
            tab === "AI_SCOPE"
              ? "bg-cyan-600 text-white"
              : "bg-white text-cyan-700 hover:bg-cyan-50 border border-cyan-200"
          }`}
        >
          <Bot className="w-4 h-4" />
          <span>Khuôn khổ AI ({aiItems.length})</span>
        </button>
      </div>

      {/* TAB 1: GENERAL */}
      {tab === "GENERAL" && (
        <form
          onSubmit={saveCompanyInfo}
          className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-6"
        >
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h2 className="text-base font-bold text-slate-900">
              Cấu hình Thông tin Cảng &amp; Đường dẫn Hệ thống Ngoài
            </h2>
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-700 text-white font-bold text-xs flex items-center gap-2 cursor-pointer"
            >
              <Save className="w-4 h-4" />
              <span>{saving ? "Đang lưu..." : "Lưu thông tin chung"}</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                Tên Cảng (Tiếng Việt)
              </label>
              <input
                type="text"
                value={companyInfo.portNameVi || ""}
                onChange={(e) => setCompanyInfo({ ...companyInfo, portNameVi: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                Tên Cảng (English)
              </label>
              <input
                type="text"
                value={companyInfo.portNameEn || ""}
                onChange={(e) => setCompanyInfo({ ...companyInfo, portNameEn: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                Mã cảng quốc tế (UN/LOCODE)
              </label>
              <input
                type="text"
                value={companyInfo.portCode || ""}
                onChange={(e) => setCompanyInfo({ ...companyInfo, portCode: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm font-mono text-cyan-700 font-bold"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                Hotline CSKH 24/7
              </label>
              <input
                type="text"
                value={companyInfo.hotline || ""}
                onChange={(e) => setCompanyInfo({ ...companyInfo, hotline: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm text-rose-600 font-bold"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                Số máy bàn Tổng đài
              </label>
              <input
                type="text"
                value={companyInfo.phone || ""}
                onChange={(e) => setCompanyInfo({ ...companyInfo, phone: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                Email CSKH
              </label>
              <input
                type="text"
                value={companyInfo.email || ""}
                onChange={(e) => setCompanyInfo({ ...companyInfo, email: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
              />
            </div>

            <div className="sm:col-span-2 lg:col-span-3">
              <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                Địa chỉ trụ sở cảng (Tiếng Việt)
              </label>
              <input
                type="text"
                value={companyInfo.addressVi || ""}
                onChange={(e) => setCompanyInfo({ ...companyInfo, addressVi: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
              />
            </div>

            <div className="sm:col-span-2 lg:col-span-3">
              <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                Địa chỉ trụ sở cảng (English)
              </label>
              <input
                type="text"
                value={companyInfo.addressEn || ""}
                onChange={(e) => setCompanyInfo({ ...companyInfo, addressEn: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
              />
            </div>

            <div className="sm:col-span-2 lg:col-span-1">
              <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                Link Cổng e-Port Container Tracking
              </label>
              <input
                type="text"
                value={companyInfo.ePortUrl || ""}
                onChange={(e) => setCompanyInfo({ ...companyInfo, ePortUrl: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
              />
            </div>
            <div className="sm:col-span-2 lg:col-span-2">
              <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                Link Cổng SmartHub Logistics / VSL
              </label>
              <input
                type="text"
                value={companyInfo.smarthubUrl || ""}
                onChange={(e) => setCompanyInfo({ ...companyInfo, smarthubUrl: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
              />
            </div>
          </div>
        </form>
      )}

      {/* TAB 2: BANNERS */}
      {tab === "BANNERS" && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-slate-900 text-base">
              Danh sách Banner Trình chiếu Trang chủ
            </h2>
            <button
              onClick={() => setShowAddBanner(!showAddBanner)}
              className="px-4 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-700 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Thêm Banner mới</span>
            </button>
          </div>

          {showAddBanner && (
            <form
              onSubmit={handleCreateBanner}
              className="bg-white rounded-2xl border-2 border-cyan-400 p-6 shadow-md space-y-4"
            >
              <h3 className="font-bold text-slate-900 text-sm">Thêm Banner Trang chủ mới</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                    Tiêu đề chính (VI) *
                  </label>
                  <input
                    type="text"
                    required
                    value={newBanner.titleVi}
                    onChange={(e) => setNewBanner({ ...newBanner, titleVi: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
                    placeholder="VD: Cửa ngõ Xuất Nhập Khẩu Đẳng cấp Quốc tế"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                    Tiêu đề chính (EN)
                  </label>
                  <input
                    type="text"
                    value={newBanner.titleEn}
                    onChange={(e) => setNewBanner({ ...newBanner, titleEn: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
                    placeholder="World-Class Maritime Gateway"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                    Phụ đề / Mô tả (VI)
                  </label>
                  <input
                    type="text"
                    value={newBanner.subTitleVi}
                    onChange={(e) => setNewBanner({ ...newBanner, subTitleVi: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                    Phụ đề / Mô tả (EN)
                  </label>
                  <input
                    type="text"
                    value={newBanner.subTitleEn}
                    onChange={(e) => setNewBanner({ ...newBanner, subTitleEn: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                    Đường dẫn ảnh Banner
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={newBanner.imageUrl}
                      onChange={(e) => setNewBanner({ ...newBanner, imageUrl: e.target.value })}
                      className="flex-1 px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
                    />
                    <label className="px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold flex items-center gap-1 cursor-pointer">
                      <Upload className="w-3.5 h-3.5" />
                      <span>{uploading ? "..." : "Tải ảnh"}</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={async (e) => {
                          const f = e.target.files?.[0];
                          if (!f) return;
                          const url = await handleUploadImage(f);
                          if (url) setNewBanner((prev) => ({ ...prev, imageUrl: url }));
                        }}
                      />
                    </label>
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                    Liên kết khi click nút
                  </label>
                  <input
                    type="text"
                    value={newBanner.linkUrl}
                    onChange={(e) => setNewBanner({ ...newBanner, linkUrl: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
                    placeholder="http://tracking.sp-itc.com.vn/"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddBanner(false)}
                  className="px-4 py-2 rounded-xl border border-slate-300 text-xs font-bold text-slate-700 cursor-pointer"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-700 text-white text-xs font-bold cursor-pointer"
                >
                  {saving ? "Đang lưu..." : "Lưu Banner"}
                </button>
              </div>
            </form>
          )}

          <div className="grid grid-cols-1 gap-4">
            {banners.map((b, idx) => (
              <div
                key={b.id}
                className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
                  <div className="flex items-center gap-2">
                    <span className="w-6 h-6 rounded-full bg-cyan-100 text-cyan-800 text-xs font-black flex items-center justify-center">
                      {idx + 1}
                    </span>
                    <span className="font-bold text-slate-900 text-sm">{b.titleVi}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <label className="flex items-center gap-1.5 text-xs font-bold cursor-pointer text-slate-700">
                      <input
                        type="checkbox"
                        checked={b.isActive}
                        onChange={(e) => {
                          const next = [...banners];
                          next[idx].isActive = e.target.checked;
                          setBanners(next);
                        }}
                        className="accent-cyan-600"
                      />
                      <span>Đang kích hoạt</span>
                    </label>
                    <button
                      onClick={() => deleteBanner(b.id)}
                      className="p-1.5 rounded-lg text-slate-400 hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
                      title="Xóa banner"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-500 uppercase mb-1">
                      Tiêu đề (VI)
                    </label>
                    <input
                      type="text"
                      value={b.titleVi}
                      onChange={(e) => {
                        const next = [...banners];
                        next[idx].titleVi = e.target.value;
                        setBanners(next);
                      }}
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm font-semibold"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-500 uppercase mb-1">
                      Tiêu đề (EN)
                    </label>
                    <input
                      type="text"
                      value={b.titleEn}
                      onChange={(e) => {
                        const next = [...banners];
                        next[idx].titleEn = e.target.value;
                        setBanners(next);
                      }}
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-500 uppercase mb-1">
                      Phụ đề (VI)
                    </label>
                    <input
                      type="text"
                      value={b.subTitleVi || ""}
                      onChange={(e) => {
                        const next = [...banners];
                        next[idx].subTitleVi = e.target.value;
                        setBanners(next);
                      }}
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-500 uppercase mb-1">
                      Phụ đề (EN)
                    </label>
                    <input
                      type="text"
                      value={b.subTitleEn || ""}
                      onChange={(e) => {
                        const next = [...banners];
                        next[idx].subTitleEn = e.target.value;
                        setBanners(next);
                      }}
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-[11px] font-bold text-slate-500 uppercase mb-1">
                      Ảnh nền Banner
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={b.imageUrl}
                        onChange={(e) => {
                          const next = [...banners];
                          next[idx].imageUrl = e.target.value;
                          setBanners(next);
                        }}
                        className="flex-1 px-3 py-2 rounded-xl border border-slate-300 text-sm"
                      />
                      <label className="px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold flex items-center gap-1 cursor-pointer">
                        <Upload className="w-3.5 h-3.5" />
                        <span>Đổi ảnh</span>
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={async (e) => {
                            const f = e.target.files?.[0];
                            if (!f) return;
                            const url = await handleUploadImage(f);
                            if (url) {
                              const next = [...banners];
                              next[idx].imageUrl = url;
                              setBanners(next);
                            }
                          }}
                        />
                      </label>
                    </div>
                  </div>
                </div>

                <div className="flex justify-end pt-2">
                  <button
                    onClick={() => saveBanner(b)}
                    disabled={saving}
                    className="px-4 py-1.5 rounded-xl bg-slate-900 text-white text-xs font-bold hover:bg-slate-800 cursor-pointer flex items-center gap-1.5"
                  >
                    <Save className="w-3.5 h-3.5" />
                    <span>Lưu Banner #{idx + 1}</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: SERVICES */}
      {tab === "SERVICES" && (
        <div className="space-y-6">
          <h2 className="font-bold text-slate-900 text-base">
            Quản trị Nội dung Dịch vụ Cảng &amp; Logistics
          </h2>
          {services.map((svc, idx) => (
            <div
              key={svc.id}
              className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
                <h3 className="font-bold text-slate-900 text-base">
                  Dịch vụ #{idx + 1}: {svc.titleVi}
                </h3>
                <div className="flex items-center gap-4 text-xs font-bold">
                  <label className="flex items-center gap-1.5 cursor-pointer text-slate-700">
                    <input
                      type="checkbox"
                      checked={svc.isFeatured}
                      onChange={(e) => {
                        const next = [...services];
                        next[idx].isFeatured = e.target.checked;
                        setServices(next);
                      }}
                      className="accent-cyan-600"
                    />
                    <span>Hiển thị trang chủ</span>
                  </label>

                  <label className="flex items-center gap-1.5 cursor-pointer text-cyan-700 bg-cyan-50 px-2.5 py-1 rounded-lg border border-cyan-200">
                    <input
                      type="checkbox"
                      checked={svc.aiAllowed}
                      onChange={(e) => {
                        const next = [...services];
                        next[idx].aiAllowed = e.target.checked;
                        setServices(next);
                      }}
                      className="accent-cyan-600"
                    />
                    <Bot className="w-3.5 h-3.5" />
                    <span>Cho phép AI tư vấn</span>
                  </label>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1">
                    Tên dịch vụ (VI)
                  </label>
                  <input
                    type="text"
                    value={svc.titleVi}
                    onChange={(e) => {
                      const next = [...services];
                      next[idx].titleVi = e.target.value;
                      setServices(next);
                    }}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm font-semibold"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1">
                    Tên dịch vụ (EN)
                  </label>
                  <input
                    type="text"
                    value={svc.titleEn}
                    onChange={(e) => {
                      const next = [...services];
                      next[idx].titleEn = e.target.value;
                      setServices(next);
                    }}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1">
                    Mô tả tóm tắt (VI)
                  </label>
                  <textarea
                    rows={2}
                    value={svc.excerptVi}
                    onChange={(e) => {
                      const next = [...services];
                      next[idx].excerptVi = e.target.value;
                      setServices(next);
                    }}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1">
                    Mô tả tóm tắt (EN)
                  </label>
                  <textarea
                    rows={2}
                    value={svc.excerptEn}
                    onChange={(e) => {
                      const next = [...services];
                      next[idx].excerptEn = e.target.value;
                      setServices(next);
                    }}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1">
                    Nội dung chi tiết dịch vụ (VI)
                  </label>
                  <textarea
                    rows={4}
                    value={svc.contentVi || ""}
                    onChange={(e) => {
                      const next = [...services];
                      next[idx].contentVi = e.target.value;
                      setServices(next);
                    }}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1">
                    Nội dung chi tiết dịch vụ (EN)
                  </label>
                  <textarea
                    rows={4}
                    value={svc.contentEn || ""}
                    onChange={(e) => {
                      const next = [...services];
                      next[idx].contentEn = e.target.value;
                      setServices(next);
                    }}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1">
                    Ảnh đại diện dịch vụ
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={svc.thumbnailUrl || ""}
                      onChange={(e) => {
                        const next = [...services];
                        next[idx].thumbnailUrl = e.target.value;
                        setServices(next);
                      }}
                      className="flex-1 px-3 py-2 rounded-xl border border-slate-300 text-sm"
                      placeholder="/images/itc/cang.jpg"
                    />
                    <label className="px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold flex items-center gap-1 cursor-pointer">
                      <Upload className="w-3.5 h-3.5" />
                      <span>Đổi ảnh</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={async (e) => {
                          const f = e.target.files?.[0];
                          if (!f) return;
                          const url = await handleUploadImage(f);
                          if (url) {
                            const next = [...services];
                            next[idx].thumbnailUrl = url;
                            setServices(next);
                          }
                        }}
                      />
                    </label>
                  </div>
                </div>
              </div>

              <div className="flex justify-end pt-2">
                <button
                  onClick={() => saveService(svc)}
                  disabled={saving}
                  className="px-5 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-700 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>Lưu dịch vụ #{idx + 1}</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* TAB 4: CONTACTS */}
      {tab === "CONTACTS" && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-bold text-slate-900 text-base">
                Quản lý Danh bạ Phòng ban &amp; Đường dây nóng nội bộ
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Thông tin này sẽ được hiển thị ra ngoài khu vực Liên hệ trên website và nạp vào dữ liệu tư vấn của AI.
              </p>
            </div>
            <button
              onClick={() => setShowAddContact(!showAddContact)}
              className="px-4 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-700 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Thêm Phòng ban</span>
            </button>
          </div>

          {showAddContact && (
            <form
              onSubmit={handleCreateContact}
              className="bg-white rounded-2xl border-2 border-cyan-400 p-6 shadow-md space-y-4"
            >
              <h3 className="font-bold text-slate-900 text-sm">Thêm Phòng ban mới</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                    Tên phòng ban (VI) *
                  </label>
                  <input
                    type="text"
                    required
                    value={newContact.departmentVi}
                    onChange={(e) => setNewContact({ ...newContact, departmentVi: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
                    placeholder="VD: Phòng Thương vụ & Khách hàng"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                    Tên phòng ban (EN)
                  </label>
                  <input
                    type="text"
                    value={newContact.departmentEn}
                    onChange={(e) => setNewContact({ ...newContact, departmentEn: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
                    placeholder="Commercial & Customer Care Dept"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                    Số điện thoại / Hotline *
                  </label>
                  <input
                    type="text"
                    required
                    value={newContact.phone}
                    onChange={(e) => setNewContact({ ...newContact, phone: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm font-semibold"
                    placeholder="(+84) 944 685 050"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                    Hòm thư Email *
                  </label>
                  <input
                    type="email"
                    required
                    value={newContact.email}
                    onChange={(e) => setNewContact({ ...newContact, email: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
                    placeholder="thuongvu@sp-itc.com.vn"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                    Trụ sở / Vị trí làm việc
                  </label>
                  <input
                    type="text"
                    value={newContact.location}
                    onChange={(e) => setNewContact({ ...newContact, location: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                    Đơn vị chủ quản
                  </label>
                  <select
                    value={newContact.company}
                    onChange={(e) => setNewContact({ ...newContact, company: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm bg-white"
                  >
                    <option value="SP_ITC">Cảng SP-ITC</option>
                    <option value="ITC_CORP">ITC Corp</option>
                  </select>
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddContact(false)}
                  className="px-4 py-2 rounded-xl border border-slate-300 text-xs font-bold text-slate-700 cursor-pointer"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-700 text-white text-xs font-bold cursor-pointer"
                >
                  {saving ? "Đang lưu..." : "Lưu Phòng ban"}
                </button>
              </div>
            </form>
          )}

          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm divide-y divide-slate-100">
            {contacts.map((c, idx) => (
              <div key={c.id} className="p-5 flex flex-wrap items-center justify-between gap-4">
                <div className="space-y-1 flex-1 min-w-[280px]">
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-100 text-slate-800">
                      {c.company === "SP_ITC" ? "Cảng SP-ITC" : "ITC Corp"}
                    </span>
                    <span className="font-bold text-sm text-slate-900">{c.departmentVi}</span>
                  </div>
                  <div className="text-xs text-slate-500">EN: {c.departmentEn}</div>
                  <div className="text-xs font-medium text-slate-700 flex flex-wrap gap-4 pt-1">
                    <span>SĐT: <strong className="text-cyan-700">{c.phone}</strong></span>
                    <span>Email: <strong className="text-slate-900">{c.email}</strong></span>
                    {c.location && <span className="text-slate-400">({c.location})</span>}
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={() => {
                      const newPhone = prompt("Nhập số điện thoại mới:", c.phone);
                      if (newPhone && newPhone.trim()) {
                        const updated = { ...c, phone: newPhone.trim() };
                        setContacts((prev) => prev.map((item) => (item.id === c.id ? updated : item)));
                        saveContact(updated);
                      }
                    }}
                    className="px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-xs font-bold text-slate-700 cursor-pointer"
                  >
                    Đổi SĐT
                  </button>
                  <button
                    onClick={() => deleteContact(c.id)}
                    className="p-1.5 rounded-lg text-slate-400 hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 5: AI KNOWLEDGE SCOPE */}
      {tab === "AI_SCOPE" && (
        <div className="space-y-6">
          <div className="p-4 rounded-2xl bg-cyan-50 border border-cyan-200 flex items-start gap-3 text-cyan-900 text-xs sm:text-sm">
            <ShieldAlert className="w-5 h-5 text-cyan-700 shrink-0 mt-0.5" />
            <div>
              <strong>Cơ chế kiểm soát khuôn khổ AI:</strong> Trợ lý AI sẽ{" "}
              <strong>chỉ được phép sử dụng</strong> các quy tắc/tài liệu đang bật bên dưới, các{" "}
              <em>Dịch vụ</em>, <em>Danh bạ phòng ban</em> và <em>Tin tức/Thông báo</em> có đánh dấu{" "}
              <strong>&ldquo;Cho phép AI trả lời&rdquo;</strong> để phản hồi khách hàng.
            </div>
          </div>

          {/* Add new AI Knowledge */}
          <form
            onSubmit={addAiKnowledge}
            className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4"
          >
            <h2 className="font-bold text-slate-900">
              Thêm Quy tắc / Kiến thức chuẩn cho AI
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="sm:col-span-2">
                <input
                  type="text"
                  required
                  value={newAiTitle}
                  onChange={(e) => setNewAiTitle(e.target.value)}
                  placeholder="Tiêu đề (VD: Quy định giờ làm việc cổng cảng ngày lễ)"
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
                />
              </div>
              <div>
                <select
                  value={newAiCategory}
                  onChange={(e) => setNewAiCategory(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm bg-white"
                >
                  <option value="POLICY">Quy tắc khuôn khổ (POLICY)</option>
                  <option value="OPERATION">Quy trình khai thác (OPERATION)</option>
                  <option value="FAQ">Câu hỏi thường gặp (FAQ)</option>
                  <option value="TARIFF_GUIDE">Hướng dẫn biểu phí (TARIFF_GUIDE)</option>
                </select>
              </div>
            </div>
            <textarea
              rows={3}
              required
              value={newAiContent}
              onChange={(e) => setNewAiContent(e.target.value)}
              placeholder="Nội dung chính xác mà AI được phép trích dẫn để trả lời khách hàng..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
            />
            <div className="flex justify-end">
              <button
                type="submit"
                disabled={saving}
                className="px-5 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-700 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Thêm vào khuôn khổ AI</span>
              </button>
            </div>
          </form>

          {/* List of AI Knowledge items */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm divide-y divide-slate-100">
            <div className="px-6 py-4 font-bold text-slate-900 text-sm">
              Danh sách Quy tắc &amp; Kiến thức AI đang quản trị ({aiItems.length})
            </div>
            {aiItems.map((item) => (
              <div key={item.id} className="p-5 flex items-start justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-100 text-slate-700">
                      {item.category}
                    </span>
                    <span className="font-bold text-sm text-slate-900">{item.title}</span>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">{item.content}</p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={() => toggleAiKnowledge(item)}
                    className={`px-3 py-1 rounded-lg text-xs font-bold cursor-pointer ${
                      item.isActive
                        ? "bg-emerald-50 text-emerald-700"
                        : "bg-slate-100 text-slate-500"
                    }`}
                  >
                    {item.isActive ? "Đang bật" : "Đang tắt"}
                  </button>
                  <button
                    onClick={() => deleteAiKnowledge(item.id)}
                    className="p-1.5 rounded-lg text-slate-400 hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Posts AI Scope */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm divide-y divide-slate-100">
            <div className="px-6 py-4 font-bold text-slate-900 text-sm">
              Phạm vi Tin tức &amp; Thông báo được phép cấp cho AI
            </div>
            {posts.map((post) => (
              <div key={post.id} className="px-6 py-3.5 flex items-center justify-between gap-4">
                <div>
                  <span className="text-xs font-bold text-slate-900">{post.titleVi}</span>
                  <span className="ml-2 text-[11px] text-slate-400">({post.type})</span>
                </div>
                <button
                  onClick={() => togglePostAiAllowed(post)}
                  className={`px-3 py-1 rounded-lg text-xs font-bold cursor-pointer shrink-0 ${
                    post.aiAllowed
                      ? "bg-cyan-50 text-cyan-700 border border-cyan-200"
                      : "bg-slate-100 text-slate-500"
                  }`}
                >
                  {post.aiAllowed ? "AI được phép trả lời" : "Chặn khỏi AI"}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB: PORTALS GATEWAY MANAGER */}
      {tab === "PORTALS" && (
        <div className="space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  Quản lý Cổng Dịch Vụ &amp; Hệ Thống Kết Nối Ngoài
                </h2>
                <p className="text-xs text-slate-500 mt-1">
                  Định tuyến nhanh các cổng thông tin (e-Port, SmartHub, VNACCS Hải quan, Hóa đơn điện tử, Cổng thanh toán) phục vụ khách hàng trên thanh tra cứu và trang chủ.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowAddPortal(!showAddPortal)}
                className="px-4 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-700 text-white font-bold text-xs flex items-center gap-1.5 cursor-pointer shadow-sm transition-all"
              >
                <Plus className="w-4 h-4" />
                <span>{showAddPortal ? "Đóng form" : "Thêm cổng mới"}</span>
              </button>
            </div>

            {/* Form thêm mới Portal */}
            {showAddPortal && (
              <form onSubmit={addPortal} className="mt-6 p-5 rounded-xl bg-slate-50 border border-slate-200 space-y-4">
                <div className="font-bold text-slate-800 text-sm">Thêm Cổng Dịch Vụ Mới</div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                      Tên cổng (Tiếng Việt) *
                    </label>
                    <input
                      type="text"
                      required
                      value={newPortal.nameVi}
                      onChange={(e) => setNewPortal({ ...newPortal, nameVi: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white"
                      placeholder="VD: Cổng Cảng Điện Tử e-Port SP-ITC"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                      Tên cổng (English)
                    </label>
                    <input
                      type="text"
                      value={newPortal.nameEn}
                      onChange={(e) => setNewPortal({ ...newPortal, nameEn: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white"
                      placeholder="e.g. SP-ITC e-Port Portal"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                      Đường dẫn URL *
                    </label>
                    <input
                      type="url"
                      required
                      value={newPortal.url}
                      onChange={(e) => setNewPortal({ ...newPortal, url: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white"
                      placeholder="https://eport.sp-itc.com.vn"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                      Biểu tượng (Icon)
                    </label>
                    <select
                      value={newPortal.icon}
                      onChange={(e) => setNewPortal({ ...newPortal, icon: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white"
                    >
                      <option value="Monitor">Monitor (Máy tính/e-Port)</option>
                      <option value="Ship">Ship (Tàu biển/SmartHub)</option>
                      <option value="ShieldCheck">ShieldCheck (Hải quan/An ninh)</option>
                      <option value="FileText">FileText (Hóa đơn/Chứng từ)</option>
                      <option value="CreditCard">CreditCard (Thanh toán)</option>
                      <option value="ExternalLink">ExternalLink (Liên kết ngoài)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                      Phân loại (Category)
                    </label>
                    <select
                      value={newPortal.category}
                      onChange={(e) => setNewPortal({ ...newPortal, category: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white"
                    >
                      <option value="EPORT">e-Port (Lệnh giao nhận)</option>
                      <option value="SMARTHUB">SmartHub (Logistics)</option>
                      <option value="CUSTOMS">Hải quan điện tử</option>
                      <option value="INVOICE">Hóa đơn điện tử</option>
                      <option value="PAYMENT">Cổng thanh toán</option>
                      <option value="OTHER">Hệ thống khác</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                      Mô tả ngắn (Tiếng Việt)
                    </label>
                    <input
                      type="text"
                      value={newPortal.descriptionVi}
                      onChange={(e) => setNewPortal({ ...newPortal, descriptionVi: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white"
                      placeholder="Mô tả công năng của cổng..."
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                      Mô tả ngắn (English)
                    </label>
                    <input
                      type="text"
                      value={newPortal.descriptionEn}
                      onChange={(e) => setNewPortal({ ...newPortal, descriptionEn: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white"
                      placeholder="English short description..."
                    />
                  </div>
                </div>

                <div className="flex justify-end gap-3 pt-3">
                  <button
                    type="button"
                    onClick={() => setShowAddPortal(false)}
                    className="px-4 py-2 rounded-xl border border-slate-300 text-slate-700 font-bold text-xs"
                  >
                    Hủy
                  </button>
                  <button
                    type="submit"
                    disabled={saving}
                    className="px-5 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-700 text-white font-bold text-xs shadow-sm flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
                  >
                    <Save className="w-3.5 h-3.5" />
                    <span>Lưu Cổng Mới</span>
                  </button>
                </div>
              </form>
            )}

            {/* Danh sách các Portal */}
            <div className="mt-6 space-y-4">
              {portals.length === 0 ? (
                <div className="p-8 text-center text-slate-400 text-sm">
                  Chưa có cổng dịch vụ nào. Hãy bấm &ldquo;Thêm cổng mới&rdquo;.
                </div>
              ) : (
                portals.map((p, idx) => (
                  <div
                    key={p.id}
                    className="p-5 rounded-2xl border border-slate-200 bg-white hover:border-slate-300 shadow-xs space-y-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-4">
                      <div className="flex items-center gap-2">
                        <span className="w-6 h-6 rounded-full bg-slate-100 text-slate-600 font-bold text-xs flex items-center justify-center">
                          {idx + 1}
                        </span>
                        <span className="px-2.5 py-0.5 rounded-md text-[11px] font-bold bg-cyan-50 text-cyan-800">
                          {p.category}
                        </span>
                        <span className="text-xs text-slate-400">Icon: {p.icon}</span>
                      </div>

                      <div className="flex items-center gap-3">
                        <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={p.isActive}
                            onChange={(e) => {
                              const updated = { ...p, isActive: e.target.checked };
                              setPortals((prev) => prev.map((item) => (item.id === p.id ? updated : item)));
                              savePortal(updated);
                            }}
                            className="w-4 h-4 accent-cyan-600"
                          />
                          <span>Kích hoạt</span>
                        </label>

                        <button
                          type="button"
                          onClick={() => deletePortal(p.id)}
                          className="p-2 rounded-lg text-slate-400 hover:bg-rose-50 hover:text-rose-600 transition-colors cursor-pointer"
                          title="Xóa cổng này"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-[11px] font-bold text-slate-500 uppercase mb-1">
                          Tên cổng (Tiếng Việt)
                        </label>
                        <input
                          type="text"
                          value={p.nameVi}
                          onChange={(e) =>
                            setPortals((prev) =>
                              prev.map((item) => (item.id === p.id ? { ...item, nameVi: e.target.value } : item))
                            )
                          }
                          className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-slate-500 uppercase mb-1">
                          Tên cổng (English)
                        </label>
                        <input
                          type="text"
                          value={p.nameEn}
                          onChange={(e) =>
                            setPortals((prev) =>
                              prev.map((item) => (item.id === p.id ? { ...item, nameEn: e.target.value } : item))
                            )
                          }
                          className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div className="sm:col-span-2">
                        <label className="block text-[11px] font-bold text-slate-500 uppercase mb-1">
                          Đường dẫn URL
                        </label>
                        <div className="flex gap-2">
                          <input
                            type="text"
                            value={p.url}
                            onChange={(e) =>
                              setPortals((prev) =>
                                prev.map((item) => (item.id === p.id ? { ...item, url: e.target.value } : item))
                              )
                            }
                            className="flex-1 px-3 py-2 rounded-xl border border-slate-300 text-sm"
                          />
                          <a
                            href={p.url}
                            target="_blank"
                            rel="noreferrer"
                            className="px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold flex items-center gap-1"
                          >
                            <span>Thử link</span>
                            <ExternalLink className="w-3.5 h-3.5" />
                          </a>
                        </div>
                      </div>

                      <div>
                        <label className="block text-[11px] font-bold text-slate-500 uppercase mb-1">
                          Thứ tự hiển thị
                        </label>
                        <input
                          type="number"
                          value={p.orderNumber}
                          onChange={(e) =>
                            setPortals((prev) =>
                              prev.map((item) =>
                                item.id === p.id ? { ...item, orderNumber: Number(e.target.value) } : item
                              )
                            )
                          }
                          className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                        />
                      </div>
                    </div>

                    <div className="flex justify-end pt-2">
                      <button
                        type="button"
                        onClick={() => savePortal(p)}
                        className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs flex items-center gap-1.5 cursor-pointer shadow-sm transition-all"
                      >
                        <Save className="w-3.5 h-3.5" />
                        <span>Lưu thay đổi cổng này</span>
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
