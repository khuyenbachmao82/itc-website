import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import AiChatWidget from "@/components/shared/AiChatWidget";
import PreviewBanner from "@/components/shared/PreviewBanner";
import { isPreviewActive } from "@/lib/draftLoader";
import {
  Calendar,
  FileText,
  Download,
  Printer,
  ChevronRight,
  Bell,
  Newspaper,
  ShieldCheck,
  Share2,
} from "lucide-react";

export const instant = false;

interface PostPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: PostPageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = await prisma.post.findUnique({ where: { slug } });

  if (!post) {
    return { title: "Không tìm thấy bài viết | Cảng SP-ITC" };
  }

  return {
    title: `${post.titleVi} | Cảng Container Quốc tế SP-ITC`,
    description: post.summaryVi,
    openGraph: {
      title: `${post.titleVi} | SP-ITC`,
      description: post.summaryVi,
      type: "article",
      publishedTime: post.publishedAt.toISOString(),
      images: post.thumbnailUrl ? [post.thumbnailUrl] : ["/images/itc/cang.jpg"],
    },
  };
}

export default async function PostDetailPage({ params }: PostPageProps) {
  const { slug } = await params;
  const isPreview = await isPreviewActive();

  const [post, relatedPosts, setting, departmentContacts] = await Promise.all([
    prisma.post.findUnique({ where: { slug } }),
    prisma.post.findMany({
      where: { isPublished: true, NOT: { slug } },
      orderBy: { publishedAt: "desc" },
      take: 5,
    }),
    prisma.setting.findUnique({ where: { key: "company_info" } }),
    prisma.departmentContact.findMany({ orderBy: { orderNumber: "asc" } }),
  ]);

  if (!post || (!post.isPublished && !isPreview)) {
    notFound();
  }

  let companyInfo = null;
  if (setting?.value) {
    try {
      companyInfo = JSON.parse(setting.value);
    } catch {
      companyInfo = null;
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      {isPreview && <PreviewBanner />}
      <Header
        lang="vi"
        setLang={() => {}}
        companyInfo={companyInfo || undefined}
      />

      <main className="flex-grow">
        {/* Breadcrumb Header */}
        <section className="bg-slate-900 text-white py-8 border-b border-slate-800">
          <div className="max-w-7xl mx-auto px-4 sm:px-8 space-y-3">
            <div className="flex items-center gap-2 text-xs text-slate-400">
              <Link href="/" className="hover:text-cyan-400 transition-colors">
                Trang chủ
              </Link>
              <ChevronRight className="w-3.5 h-3.5" />
              <Link href="/news" className="hover:text-cyan-400 transition-colors">
                Tin tức &amp; Thông báo
              </Link>
              <ChevronRight className="w-3.5 h-3.5" />
              <span className="text-cyan-300 font-semibold truncate max-w-md">
                {post.titleVi}
              </span>
            </div>
          </div>
        </section>

        {/* Article Body & Sidebar */}
        <section className="max-w-7xl mx-auto px-4 sm:px-8 py-12">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
            {/* Article Content */}
            <article className="lg:col-span-2 bg-white rounded-3xl p-6 sm:p-10 border border-slate-200 shadow-sm space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
                <div className="flex items-center gap-3">
                  {post.type === "ANNOUNCEMENT" ? (
                    <span className="inline-flex items-center gap-1 px-3 py-1 rounded-xl bg-amber-500 text-white text-xs font-bold shadow-sm">
                      <Bell className="w-3.5 h-3.5" />
                      <span>Thông báo cảng biển</span>
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 px-3 py-1 rounded-xl bg-cyan-600 text-white text-xs font-bold shadow-sm">
                      <Newspaper className="w-3.5 h-3.5" />
                      <span>Tin tức hoạt động</span>
                    </span>
                  )}

                  <div className="flex items-center gap-1 text-xs text-slate-400">
                    <Calendar className="w-3.5 h-3.5" />
                    <span>{new Date(post.publishedAt).toLocaleDateString("vi-VN")}</span>
                  </div>
                </div>

                <div className="text-xs font-semibold text-slate-400 flex items-center gap-1">
                  <ShieldCheck className="w-4 h-4 text-cyan-600" />
                  <span>Nguồn: Cảng Container Quốc tế SP-ITC</span>
                </div>
              </div>

              <h1 className="text-2xl sm:text-4xl font-black text-slate-900 leading-tight">
                {post.titleVi}
              </h1>

              {post.summaryVi && (
                <div className="p-4 rounded-2xl bg-slate-50 border-l-4 border-cyan-500 text-slate-700 font-medium text-sm leading-relaxed">
                  {post.summaryVi}
                </div>
              )}

              {post.thumbnailUrl && (
                <div className="relative aspect-video w-full rounded-2xl overflow-hidden bg-slate-100 shadow-sm border border-slate-100">
                  <Image
                    src={post.thumbnailUrl}
                    alt={post.titleVi}
                    fill
                    className="object-cover"
                    priority
                  />
                </div>
              )}

              <div className="text-base text-slate-700 leading-relaxed whitespace-pre-line space-y-4 pt-4">
                {post.contentVi}
              </div>

              {/* PDF Attachment Box */}
              {post.pdfAttachmentUrl && (
                <div className="mt-8 p-6 rounded-2xl bg-rose-50 border border-rose-200 flex flex-wrap items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-xl bg-rose-500 text-white flex items-center justify-center shrink-0">
                      <FileText className="w-6 h-6" />
                    </div>
                    <div>
                      <div className="font-bold text-slate-900 text-sm">Văn bản / Thông báo chính thức đính kèm</div>
                      <div className="text-xs text-rose-700 mt-0.5">Định dạng tệp: Tài liệu PDF chính thức của SP-ITC</div>
                    </div>
                  </div>
                  <a
                    href={post.pdfAttachmentUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-5 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs flex items-center gap-2 shadow-sm transition-all"
                  >
                    <Download className="w-4 h-4" />
                    <span>Tải văn bản PDF</span>
                  </a>
                </div>
              )}

              {/* Action buttons */}
              <div className="pt-6 border-t border-slate-100 flex items-center justify-between">
                <Link
                  href="/news"
                  className="px-4 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-xs font-bold text-slate-700 transition-colors"
                >
                  ← Quay lại danh sách tin
                </Link>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => {
                      if (typeof window !== "undefined") window.print();
                    }}
                    className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                  >
                    <Printer className="w-3.5 h-3.5" />
                    <span>In bài</span>
                  </button>
                </div>
              </div>
            </article>

            {/* Sidebar */}
            <aside className="space-y-6">
              <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-4">
                <h3 className="font-black text-slate-900 text-sm uppercase tracking-wider border-b border-slate-100 pb-3">
                  Tin tức &amp; Thông báo Mới khác
                </h3>
                <div className="space-y-4">
                  {relatedPosts.map((r) => (
                    <Link
                      key={r.id}
                      href={`/news/${r.slug}`}
                      className="group flex gap-3 items-start border-b border-slate-100 pb-3 last:border-b-0 last:pb-0"
                    >
                      <div className="relative w-20 h-14 rounded-lg overflow-hidden bg-slate-100 shrink-0">
                        <Image
                          src={r.thumbnailUrl || "/images/itc/cang.jpg"}
                          alt={r.titleVi}
                          fill
                          className="object-cover group-hover:scale-105 transition-transform"
                        />
                      </div>
                      <div className="space-y-1 min-w-0">
                        <h4 className="text-xs font-bold text-slate-900 group-hover:text-cyan-700 transition-colors line-clamp-2 leading-snug">
                          {r.titleVi}
                        </h4>
                        <div className="text-[11px] text-slate-400">
                          {new Date(r.publishedAt).toLocaleDateString("vi-VN")}
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>

              {/* Quick CSKH Box */}
              <div className="bg-slate-900 text-white rounded-3xl p-6 border border-slate-800 space-y-4">
                <div className="text-cyan-400 font-bold text-xs uppercase tracking-wider">
                  Tổng đài Hỗ trợ 24/7
                </div>
                <div className="text-sm font-semibold text-slate-300">
                  Quý khách cần giải đáp về lịch trình tàu hoặc thủ tục cổng cảng?
                </div>
                <a
                  href={`tel:${(companyInfo?.hotline || "0944685050").replace(/[^0-9+]/g, "")}`}
                  className="block text-center py-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-bold text-xs transition-colors"
                >
                  Gọi ngay: {companyInfo?.hotline || "(+84) 944 685 050"}
                </a>
              </div>
            </aside>
          </div>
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
