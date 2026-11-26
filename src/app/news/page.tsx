import Link from "next/link";
import Image from "next/image";
import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import AiChatWidget from "@/components/shared/AiChatWidget";
import {
  Newspaper,
  Bell,
  Calendar,
  FileText,
  Search,
  ChevronRight,
  ShieldCheck,
  Download,
} from "lucide-react";

export const instant = false;

export const metadata: Metadata = {
  title: "Tin tức & Thông báo Cảng | Cảng Container Quốc tế SP-ITC",
  description:
    "Cập nhật các tin tức khai thác cảng, thông báo bảo trì kỹ thuật, lịch trình tàu và chính sách dịch vụ mới nhất từ Cảng SP-ITC.",
};

interface NewsPageProps {
  searchParams: Promise<{ type?: string; q?: string }>;
}

export default async function NewsListingPage({ searchParams }: NewsPageProps) {
  const { type, q } = await searchParams;

  const where: Record<string, unknown> = {
    isPublished: true,
  };

  if (type && ["NEWS", "ANNOUNCEMENT", "CAREER"].includes(type)) {
    where.type = type;
  }

  const [posts, setting, departmentContacts] = await Promise.all([
    prisma.post.findMany({
      where,
      orderBy: { publishedAt: "desc" },
    }),
    prisma.setting.findUnique({ where: { key: "company_info" } }),
    prisma.departmentContact.findMany({ orderBy: { orderNumber: "asc" } }),
  ]);

  let companyInfo = null;
  if (setting?.value) {
    try {
      companyInfo = JSON.parse(setting.value);
    } catch {
      companyInfo = null;
    }
  }

  const filteredPosts = q
    ? posts.filter(
        (p) =>
          p.titleVi.toLowerCase().includes(q.toLowerCase()) ||
          p.summaryVi.toLowerCase().includes(q.toLowerCase())
      )
    : posts;

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <Header
        lang="vi"
        setLang={() => {}}
        companyInfo={companyInfo || undefined}
      />

      <main className="flex-grow">
        {/* Hero Header */}
        <section className="bg-slate-950 text-white py-14 border-b border-slate-800">
          <div className="max-w-7xl mx-auto px-4 sm:px-8 space-y-4">
            <div className="flex items-center gap-2 text-xs text-slate-400">
              <Link href="/" className="hover:text-cyan-400 transition-colors">
                Trang chủ
              </Link>
              <ChevronRight className="w-3.5 h-3.5" />
              <span className="text-cyan-300 font-semibold">Tin tức &amp; Thông báo</span>
            </div>

            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-900/60 border border-cyan-500/40 text-cyan-300 text-xs font-bold">
              <ShieldCheck className="w-4 h-4 text-cyan-400" />
              <span>TRUNG TÂM TRUYỀN THÔNG • CẢNG SP-ITC</span>
            </div>

            <h1 className="text-3xl sm:text-5xl font-black text-white tracking-tight">
              Tin tức &amp; Thông báo Cảng biển
            </h1>
            <p className="text-sm sm:text-base text-slate-300 max-w-2xl leading-relaxed">
              Các bản tin hoạt động, thông báo bảo trì hệ thống e-Port &amp; SmartHub, lịch tàu cập cầu cảng và các chính sách dịch vụ mới nhất.
            </p>
          </div>
        </section>

        {/* Filter and Content */}
        <section className="max-w-7xl mx-auto px-4 sm:px-8 py-12 space-y-8">
          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-2 overflow-x-auto">
              <Link
                href="/news"
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-colors ${
                  !type
                    ? "bg-slate-900 text-white"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                Tất cả bài viết
              </Link>
              <Link
                href="/news?type=ANNOUNCEMENT"
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-colors ${
                  type === "ANNOUNCEMENT"
                    ? "bg-amber-600 text-white"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                Thông báo nghiệp vụ
              </Link>
              <Link
                href="/news?type=NEWS"
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-colors ${
                  type === "NEWS"
                    ? "bg-cyan-600 text-white"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                Tin tức hoạt động
              </Link>
            </div>

            <form action="/news" method="GET" className="relative min-w-[260px]">
              {type && <input type="hidden" name="type" value={type} />}
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
              <input
                type="text"
                name="q"
                defaultValue={q || ""}
                placeholder="Tìm kiếm bài viết..."
                className="w-full pl-9 pr-4 py-2 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-cyan-500 outline-none"
              />
            </form>
          </div>

          {filteredPosts.length === 0 ? (
            <div className="bg-white p-12 rounded-3xl border border-slate-200 text-center text-slate-400 text-sm">
              Không tìm thấy bài viết nào phù hợp với điều kiện tìm kiếm.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {filteredPosts.map((post) => (
                <article
                  key={post.id}
                  className="group bg-white rounded-3xl border border-slate-200 overflow-hidden hover:shadow-xl hover:border-cyan-400 transition-all duration-300 flex flex-col justify-between"
                >
                  <div>
                    <div className="relative h-48 w-full bg-slate-100 overflow-hidden">
                      <Image
                        src={post.thumbnailUrl || "/images/itc/cang.jpg"}
                        alt={post.titleVi}
                        fill
                        className="object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      <div className="absolute top-3 left-3">
                        {post.type === "ANNOUNCEMENT" ? (
                          <span className="inline-flex items-center gap-1 px-3 py-1 rounded-xl bg-amber-500 text-white text-[11px] font-bold shadow-md">
                            <Bell className="w-3 h-3" />
                            <span>Thông báo</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-3 py-1 rounded-xl bg-cyan-600 text-white text-[11px] font-bold shadow-md">
                            <Newspaper className="w-3 h-3" />
                            <span>Tin tức</span>
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="p-6 space-y-2.5">
                      <div className="flex items-center gap-1.5 text-xs text-slate-400">
                        <Calendar className="w-3.5 h-3.5" />
                        <span>{new Date(post.publishedAt).toLocaleDateString("vi-VN")}</span>
                      </div>
                      <h3 className="font-bold text-slate-900 text-lg group-hover:text-cyan-700 transition-colors line-clamp-2 leading-snug">
                        {post.titleVi}
                      </h3>
                      <p className="text-xs text-slate-600 line-clamp-3 leading-relaxed">
                        {post.summaryVi}
                      </p>
                    </div>
                  </div>

                  <div className="px-6 pb-6 pt-2 border-t border-slate-100 flex items-center justify-between">
                    <Link
                      href={`/news/${post.slug}`}
                      className="text-xs font-bold text-cyan-600 hover:text-cyan-700 flex items-center gap-1"
                    >
                      <span>Xem chi tiết</span>
                      <ChevronRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
                    </Link>

                    {post.pdfAttachmentUrl && (
                      <a
                        href={post.pdfAttachmentUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-rose-50 text-rose-700 font-bold text-[11px] hover:bg-rose-100"
                        title="Tải văn bản đính kèm"
                      >
                        <FileText className="w-3 h-3" />
                        <span>PDF</span>
                      </a>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </main>

      <Footer
        lang="vi"
        companyInfo={companyInfo || undefined}
        contacts={departmentContacts}
      />
      <AiChatWidget lang="vi" />
    </div>
  );
}
