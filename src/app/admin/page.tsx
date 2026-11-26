import { redirect } from "next/navigation";
import Link from "next/link";
import { getAdminSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import {
  Newspaper,
  MessageSquare,
  Image as ImageIcon,
  Layers,
  PlusCircle,
} from "lucide-react";

export const instant = false;

export default async function AdminDashboardPage() {
  const session = await getAdminSession();
  if (!session) {
    redirect("/admin/login");
  }

  const [postCount, allFeedbacks, mediaCount, serviceCount] = await Promise.all([
    prisma.post.count(),
    prisma.feedback.findMany({ orderBy: { createdAt: "desc" } }),
    prisma.media.count(),
    prisma.service.count(),
  ]);

  const totalFeedback = allFeedbacks.length;
  const resolvedFeedbacks = allFeedbacks.filter((f) => f.status === "RESOLVED");
  const newFeedbacks = allFeedbacks.filter((f) => f.status === "NEW");
  const completionRate =
    totalFeedback > 0 ? Math.round((resolvedFeedbacks.length / totalFeedback) * 100) : 100;

  // Avg response time in minutes
  const repliedWithTime = resolvedFeedbacks.filter((f) => f.repliedAt);
  const avgMinutes =
    repliedWithTime.length > 0
      ? Math.round(
          repliedWithTime.reduce(
            (acc, f) =>
              acc + (f.repliedAt!.getTime() - f.createdAt.getTime()) / 60000,
            0
          ) / repliedWithTime.length
        )
      : 0;

  // Overdue SLA (> 2 hours and still NEW)
  const twoHoursAgo = Date.now() - 2 * 60 * 60 * 1000;
  const overdueCount = newFeedbacks.filter(
    (f) => f.createdAt.getTime() < twoHoursAgo
  ).length;

  const feedbackCount = newFeedbacks.length;
  const recentFeedbacks = allFeedbacks.slice(0, 5);

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-black text-slate-900">Bảng điều khiển Quản trị</h1>
            <p className="text-sm text-slate-600 mt-1">
              Quản lý tin tức, thông báo bảo trì và theo dõi phản ánh từ khách hàng.
            </p>
          </div>
          <Link
            href="/admin/posts"
            className="px-5 py-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-700 text-white font-bold text-sm shadow-sm flex items-center gap-2"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Đăng bài / Thông báo mới</span>
          </Link>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <Link
            href="/admin/posts"
            className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm hover:border-cyan-500 transition-all"
          >
            <div className="flex items-center justify-between text-cyan-600 mb-3">
              <Newspaper className="w-6 h-6" />
              <span className="text-xs font-bold uppercase text-slate-400">Bài viết</span>
            </div>
            <div className="text-3xl font-black text-slate-900">{postCount}</div>
            <div className="text-xs text-slate-500 mt-1">Tin tức &amp; Thông báo</div>
          </Link>

          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
            <div className="flex items-center justify-between text-amber-600 mb-3">
              <MessageSquare className="w-6 h-6" />
              <span className="text-xs font-bold uppercase text-slate-400">Phản ánh mới</span>
            </div>
            <div className="text-3xl font-black text-slate-900">{feedbackCount}</div>
            <div className="text-xs text-slate-500 mt-1">Chưa xử lý (NEW)</div>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
            <div className="flex items-center justify-between text-emerald-600 mb-3">
              <Layers className="w-6 h-6" />
              <span className="text-xs font-bold uppercase text-slate-400">Dịch vụ</span>
            </div>
            <div className="text-3xl font-black text-slate-900">{serviceCount}</div>
            <div className="text-xs text-slate-500 mt-1">Lĩnh vực hoạt động</div>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
            <div className="flex items-center justify-between text-indigo-600 mb-3">
              <ImageIcon className="w-6 h-6" />
              <span className="text-xs font-bold uppercase text-slate-400">Kho Media</span>
            </div>
            <div className="text-3xl font-black text-slate-900">{mediaCount}</div>
            <div className="text-xs text-slate-500 mt-1">Ảnh &amp; Tài liệu đã tải</div>
          </div>
        </div>

        {/* KPI Xử lý Phản ánh */}
        <div className="bg-slate-900 text-white rounded-2xl p-6 shadow-md border border-slate-800">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <h2 className="font-bold text-sm uppercase tracking-wider text-cyan-400">
              KPI Xử lý Phản ánh &amp; Complain Khách hàng
            </h2>
            <Link
              href="/admin/feedback"
              className="text-xs font-bold text-cyan-300 hover:underline"
            >
              Đi tới trang xử lý →
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-slate-800/70 rounded-xl p-4 border border-slate-700">
              <div className="text-xs text-slate-400">Tỷ lệ giải quyết hoàn tất</div>
              <div className="text-2xl font-black text-emerald-400 mt-1">
                {completionRate}%{" "}
                <span className="text-xs font-normal text-slate-400">
                  ({resolvedFeedbacks.length}/{totalFeedback})
                </span>
              </div>
            </div>
            <div className="bg-slate-800/70 rounded-xl p-4 border border-slate-700">
              <div className="text-xs text-slate-400">Thời gian phản hồi trung bình</div>
              <div className="text-2xl font-black text-cyan-400 mt-1">
                {avgMinutes > 60
                  ? `${Math.round((avgMinutes / 60) * 10) / 10} giờ`
                  : `${avgMinutes} phút`}
              </div>
            </div>
            <div className="bg-slate-800/70 rounded-xl p-4 border border-slate-700">
              <div className="text-xs text-slate-400">Quá hạn SLA (&gt; 2 giờ chưa xử lý)</div>
              <div
                className={`text-2xl font-black mt-1 ${
                  overdueCount > 0 ? "text-rose-400" : "text-emerald-400"
                }`}
              >
                {overdueCount} mục
              </div>
            </div>
          </div>
        </div>

        {/* Recent Feedbacks */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
            <h2 className="font-bold text-slate-900">Phản ánh khách hàng gần đây</h2>
            <span className="text-xs text-slate-500">5 mục mới nhất</span>
          </div>
          <div className="divide-y divide-slate-100">
            {recentFeedbacks.length === 0 ? (
              <div className="p-6 text-sm text-slate-500 text-center">
                Chưa có phản ánh nào từ khách hàng.
              </div>
            ) : (
              recentFeedbacks.map((fb) => (
                <div key={fb.id} className="p-5 hover:bg-slate-50 transition-colors">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="font-bold text-sm text-slate-900">
                      {fb.fullName}{" "}
                      {fb.companyName && (
                        <span className="text-slate-500 font-normal">({fb.companyName})</span>
                      )}
                    </div>
                    <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-100 text-amber-800">
                      {fb.status}
                    </span>
                  </div>
                  <div className="text-xs text-cyan-700 font-semibold mt-1">{fb.subject}</div>
                  <p className="text-xs text-slate-600 mt-1.5 line-clamp-2">{fb.message}</p>
                  <div className="text-[11px] text-slate-400 mt-2">
                    {fb.phone} • {fb.email}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </main>
  );
}
