"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Newspaper, Bell, FileText, Calendar, X, Download, ChevronRight, ExternalLink } from "lucide-react";
import { Lang } from "@/lib/dictionaries";

interface Post {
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
  publishedAt: string;
}

export default function NewsSection({ lang }: { lang: Lang }) {
  const [posts, setPosts] = useState<Post[]>([]);
  const [filter, setFilter] = useState<"ALL" | "NEWS" | "ANNOUNCEMENT">("ALL");
  const [selectedPost, setSelectedPost] = useState<Post | null>(null);

  useEffect(() => {
    fetch("/api/posts?published=true&limit=6")
      .then((res) => res.json())
      .then((data) => {
        if (data.success && Array.isArray(data.data)) {
          setPosts(data.data);
        }
      })
      .catch(() => {});
  }, []);

  const filtered = posts.filter((p) => (filter === "ALL" ? true : p.type === filter));

  if (posts.length === 0) return null;

  return (
    <section id="news" className="py-20 bg-white border-t border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-8">
        <div className="flex flex-wrap items-end justify-between gap-6 mb-10">
          <div>
            <h2 className="text-xs font-bold uppercase tracking-widest text-cyan-600 mb-2">
              {lang === "vi" ? "CẬP NHẬT MỚI NHẤT" : "LATEST UPDATES"}
            </h2>
            <h3 className="text-3xl font-black text-slate-900 tracking-tight">
              {lang === "vi" ? "TIN TỨC & THÔNG BÁO CẢNG" : "NEWS & TERMINAL NOTICES"}
            </h3>
          </div>

          <div className="flex items-center gap-2 bg-slate-100 p-1 rounded-xl">
            <button
              onClick={() => setFilter("ALL")}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition-colors ${
                filter === "ALL" ? "bg-white text-slate-900 shadow-sm" : "text-slate-600"
              }`}
            >
              {lang === "vi" ? "Tất cả" : "All"}
            </button>
            <button
              onClick={() => setFilter("ANNOUNCEMENT")}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition-colors ${
                filter === "ANNOUNCEMENT" ? "bg-white text-amber-700 shadow-sm" : "text-slate-600"
              }`}
            >
              {lang === "vi" ? "Thông báo" : "Notices"}
            </button>
            <button
              onClick={() => setFilter("NEWS")}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition-colors ${
                filter === "NEWS" ? "bg-white text-cyan-700 shadow-sm" : "text-slate-600"
              }`}
            >
              {lang === "vi" ? "Tin tức" : "News"}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {filtered.map((post) => (
            <article
              key={post.id}
              onClick={() => setSelectedPost(post)}
              className="group bg-slate-50 rounded-3xl border border-slate-200 overflow-hidden hover:shadow-xl hover:border-cyan-400 transition-all cursor-pointer flex flex-col justify-between"
            >
              <div>
                <div className="relative h-44 w-full bg-slate-200 overflow-hidden">
                  <Image
                    src={post.thumbnailUrl || "/images/itc/cang.jpg"}
                    alt={lang === "vi" ? post.titleVi : post.titleEn}
                    fill
                    className="object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute top-3 left-3">
                    {post.type === "ANNOUNCEMENT" ? (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-500 text-white text-[11px] font-bold shadow">
                        <Bell className="w-3 h-3" />
                        <span>{lang === "vi" ? "Thông báo" : "Notice"}</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-cyan-600 text-white text-[11px] font-bold shadow">
                        <Newspaper className="w-3 h-3" />
                        <span>{lang === "vi" ? "Tin tức" : "News"}</span>
                      </span>
                    )}
                  </div>
                </div>

                <div className="p-5 flex flex-col">
                  <div className="flex items-center gap-1.5 text-[11px] text-slate-400 mb-2">
                    <Calendar className="w-3.5 h-3.5" />
                    <span>{new Date(post.publishedAt).toLocaleDateString("vi-VN")}</span>
                  </div>
                  <h4 className="font-bold text-slate-900 text-base group-hover:text-cyan-700 transition-colors line-clamp-2">
                    {lang === "vi" ? post.titleVi : post.titleEn}
                  </h4>
                  <p className="text-xs text-slate-600 mt-2 line-clamp-3 leading-relaxed">
                    {lang === "vi" ? post.summaryVi : post.summaryEn}
                  </p>
                </div>
              </div>

              <div className="px-5 pb-5 pt-2 border-t border-slate-100 flex items-center justify-between">
                <span className="text-xs font-bold text-cyan-600 group-hover:text-cyan-700 flex items-center gap-1">
                  <span>{lang === "vi" ? "Xem chi tiết" : "Read details"}</span>
                  <ChevronRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
                </span>

                {post.pdfAttachmentUrl && (
                  <span className="inline-flex items-center gap-1 text-[11px] font-bold text-rose-600 bg-rose-50 px-2 py-0.5 rounded">
                    <FileText className="w-3 h-3" />
                    <span>PDF</span>
                  </span>
                )}
              </div>
            </article>
          ))}
        </div>

        {/* View All Button */}
        <div className="mt-12 text-center">
          <Link
            href="/news"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs shadow-md transition-all group"
          >
            <span>{lang === "vi" ? "Xem toàn bộ tin tức & thông báo cảng" : "View all terminal news & notices"}</span>
            <ChevronRight className="w-4 h-4 text-cyan-400 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>
      </div>

      {/* Modal Read Post */}
      {selectedPost && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setSelectedPost(null)}
        >
          <div
            className="bg-white rounded-3xl max-w-2xl w-full max-h-[85vh] overflow-y-auto shadow-2xl border border-slate-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sticky top-0 bg-white/95 backdrop-blur border-b border-slate-100 px-6 py-4 flex items-center justify-between">
              <span className="text-xs font-bold uppercase text-cyan-600">
                {selectedPost.type === "ANNOUNCEMENT"
                  ? lang === "vi"
                    ? "Thông báo nghiệp vụ"
                    : "Notice"
                  : lang === "vi"
                  ? "Tin tức hoạt động"
                  : "News"}
              </span>
              <button
                onClick={() => setSelectedPost(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-800 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <h3 className="text-xl sm:text-2xl font-black text-slate-900">
                {lang === "vi" ? selectedPost.titleVi : selectedPost.titleEn}
              </h3>
              <div className="text-xs text-slate-400 flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5" />
                <span>{new Date(selectedPost.publishedAt).toLocaleDateString("vi-VN")}</span>
              </div>
              <div className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">
                {lang === "vi" ? selectedPost.contentVi : selectedPost.contentEn}
              </div>
              {selectedPost.pdfAttachmentUrl && (
                <div className="pt-3 border-t border-slate-100">
                  <a
                    href={selectedPost.pdfAttachmentUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-rose-50 text-rose-700 hover:bg-rose-100 font-bold text-xs"
                  >
                    <Download className="w-4 h-4" />
                    <span>{lang === "vi" ? "Tải văn bản đính kèm (PDF)" : "Download Attachment (PDF)"}</span>
                  </a>
                </div>
              )}

              <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                <Link
                  href={`/news/${selectedPost.slug}`}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-cyan-600 hover:text-cyan-700"
                >
                  <span>{lang === "vi" ? "Mở bài viết ở trang riêng" : "Open standalone page"}</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </Link>
                <button
                  onClick={() => setSelectedPost(null)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-50 cursor-pointer"
                >
                  {lang === "vi" ? "Đóng" : "Close"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
