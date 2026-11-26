import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import AiChatWidget from "@/components/shared/AiChatWidget";
import {
  Ship,
  Anchor,
  Layers,
  Warehouse,
  PhoneCall,
  CheckCircle2,
  ChevronRight,
  ArrowLeft,
  ShieldCheck,
  Clock,
  Sparkles,
} from "lucide-react";

export const instant = false;

interface ServicePageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: ServicePageProps): Promise<Metadata> {
  const { slug } = await params;
  const service = await prisma.service.findUnique({ where: { slug } });

  if (!service) {
    return { title: "Dịch vụ không tìm thấy | Cảng SP-ITC" };
  }

  return {
    title: `${service.titleVi} | Cảng Container Quốc tế SP-ITC`,
    description: service.excerptVi,
    openGraph: {
      title: `${service.titleVi} | Cảng SP-ITC`,
      description: service.excerptVi,
      type: "article",
    },
  };
}

export default async function ServiceDetailPage({ params }: ServicePageProps) {
  const { slug } = await params;

  const [service, allServices, setting, departmentContacts] = await Promise.all([
    prisma.service.findUnique({ where: { slug } }),
    prisma.service.findMany({ orderBy: { orderNumber: "asc" } }),
    prisma.setting.findUnique({ where: { key: "company_info" } }),
    prisma.departmentContact.findMany({ orderBy: { orderNumber: "asc" } }),
  ]);

  if (!service) {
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

  const getServiceSpecs = (slug: string) => {
    switch (slug) {
      case "port-terminal-services":
        return [
          { label: "Chiều dài cầu tàu", val: "1.000+ mét liên tục" },
          { label: "Độ sâu luồng & mớn nước", val: "-12.5 mét trước bến" },
          { label: "Trọng tải tàu tiếp nhận", val: "Tàu container biển đến 50.000 DWT" },
          { label: "Hệ thống cẩu bốc dỡ", val: "Cẩu giàn Liebherr STS tầm với 14 hàng" },
          { label: "Thiết bị bãi", val: "Cẩu bãi e-RTG Kalmar & xe nâng hàng chuyên dụng" },
          { label: "Công suất thiết kế", val: "2.000.000 TEUs / năm" },
        ];
      case "sea-transportation":
        return [
          { label: "Trọng tải đội tàu", val: "20.000 DWT đến 50.000 DWT" },
          { label: "Loại tàu khai thác", val: "Tàu hàng rời chuyên dụng (Bulk Carrier)" },
          { label: "Mặt hàng chủ lực", val: "Clinker, Than đá, Thạch cao, Quặng sắt" },
          { label: "Tuyến hàng hải", val: "Nội địa Bắc - Nam & Quốc tế Đông Nam Á" },
          { label: "Tiêu chuẩn kỹ thuật", val: "Đăng kiểm quốc tế VR / ClassNK / DNV" },
          { label: "Đội ngũ thuyền viên", val: "Thuyền viên chuyên nghiệp, dày dạn kinh nghiệm" },
        ];
      case "barge-inland-waterway":
        return [
          { label: "Sức chứa sà lan", val: "72 TEU đến 250 TEU / sà lan" },
          { label: "Tần suất kết nối", val: "Chuyến chạy liên tục 24/7 hàng ngày" },
          { label: "Tuyến kết nối chính", val: "SP-ITC ⇄ Cái Mép ⇄ Cát Lái ⇄ ĐBSCL" },
          { label: "Thời gian trung chuyển", val: "Rút ngắn tối đa so với đường bộ" },
          { label: "Hệ thống định vị", val: "Giám sát hải trình GPS / AIS thời gian thực" },
          { label: "Bảo hiểm hàng hóa", val: "Bảo hiểm trách nhiệm dân sự chủ tàu toàn diện" },
        ];
      case "warehouse-cfs-logistics":
        return [
          { label: "Hạ tầng kho bãi", val: "Kho CFS & Kho Ngoại quan tiêu chuẩn cao" },
          { label: "Vị trí kho", val: "Ngay trong khuôn viên Cảng SP-ITC" },
          { label: "Nghiệp vụ thực hiện", val: "Đóng rút hàng container, lưu kho, phân phối" },
          { label: "An ninh & Giám sát", val: "Hệ thống Camera 24/7 & PCCC tự động" },
          { label: "Hải quan trực tiếp", val: "Cán bộ Hải quan giám sát và thông quan tại chỗ" },
          { label: "Phần mềm quản lý", val: "Hệ thống WMS kết nối tự động với TOS" },
        ];
      default:
        return [
          { label: "Phục vụ", val: "24/7 không gián đoạn" },
          { label: "Chất lượng", val: "Tiêu chuẩn quốc tế" },
        ];
    }
  };

  const specs = getServiceSpecs(service.slug);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <Header
        lang="vi"
        setLang={() => {}}
        companyInfo={companyInfo || undefined}
      />

      <main className="flex-grow">
        {/* Breadcrumb & Hero */}
        <section className="bg-slate-950 text-white relative overflow-hidden py-16">
          <div className="absolute inset-0 z-0 opacity-25">
            <Image
              src={service.thumbnailUrl || "/images/itc/cang.jpg"}
              alt={service.titleVi}
              fill
              className="object-cover"
              priority
            />
          </div>
          <div className="absolute inset-0 bg-gradient-to-r from-slate-950 via-slate-950/85 to-transparent"></div>

          <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-8 space-y-4">
            <div className="flex items-center gap-2 text-xs text-slate-400">
              <Link href="/" className="hover:text-cyan-400 transition-colors">
                Trang chủ
              </Link>
              <ChevronRight className="w-3.5 h-3.5" />
              <Link href="/#services" className="hover:text-cyan-400 transition-colors">
                Dịch vụ
              </Link>
              <ChevronRight className="w-3.5 h-3.5" />
              <span className="text-cyan-300 font-semibold">{service.titleVi}</span>
            </div>

            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-900/60 border border-cyan-500/40 text-cyan-300 text-xs font-bold">
              <ShieldCheck className="w-4 h-4 text-cyan-400" />
              <span>DỊCH VỤ CHỦ LỰC • SP-ITC &amp; ITC CORP</span>
            </div>

            <h1 className="text-3xl sm:text-5xl font-black text-white tracking-tight">
              {service.titleVi}
            </h1>
            <p className="text-sm sm:text-base text-slate-300 max-w-3xl leading-relaxed">
              {service.excerptVi}
            </p>
          </div>
        </section>

        {/* Content & Specs Grid */}
        <section className="max-w-7xl mx-auto px-4 sm:px-8 py-14">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
            {/* Main Content Area */}
            <div className="lg:col-span-2 space-y-8">
              <div className="relative aspect-video w-full rounded-3xl overflow-hidden shadow-xl border border-slate-200 bg-white">
                <Image
                  src={service.thumbnailUrl || "/images/itc/cang.jpg"}
                  alt={service.titleVi}
                  fill
                  className="object-cover"
                />
              </div>

              {/* Service Overview Article */}
              <div className="bg-white rounded-3xl p-8 border border-slate-200 shadow-sm space-y-6">
                <h2 className="text-2xl font-black text-slate-900 border-b border-slate-100 pb-4">
                  Tổng quan Dịch vụ &amp; Quy trình Khai thác
                </h2>

                <div className="text-sm text-slate-700 leading-relaxed whitespace-pre-line space-y-4">
                  {service.contentVi}
                </div>

                <div className="p-5 rounded-2xl bg-cyan-50 border border-cyan-100 text-xs sm:text-sm text-cyan-900 leading-relaxed flex items-start gap-3">
                  <Sparkles className="w-5 h-5 text-cyan-600 shrink-0 mt-0.5" />
                  <div>
                    <strong>Cam kết dịch vụ từ Cảng SP-ITC:</strong> Đảm bảo năng suất giải phóng tàu nhanh chóng, dịch vụ giao nhận cổng thông suốt 24/7 kể cả ngày nghỉ/lễ, và ứng dụng tối đa công nghệ số hóa không dùng giấy tờ (Paperless e-Port).
                  </div>
                </div>
              </div>

              {/* Technical Specifications Table */}
              <div className="bg-white rounded-3xl p-8 border border-slate-200 shadow-sm space-y-6">
                <h2 className="text-2xl font-black text-slate-900 border-b border-slate-100 pb-4 flex items-center justify-between">
                  <span>Thông số Kỹ thuật &amp; Năng lực Khai thác</span>
                  <span className="text-xs font-semibold text-slate-400">UN/LOCODE: {companyInfo?.portCode || "VNSPITC"}</span>
                </h2>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {specs.map((item, idx) => (
                    <div
                      key={idx}
                      className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex flex-col justify-between"
                    >
                      <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                        {item.label}
                      </span>
                      <span className="text-base font-black text-slate-900 mt-2 text-cyan-800">
                        {item.val}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Sidebar: Request Tariff & Other Services */}
            <div className="space-y-6">
              {/* Call to action card */}
              <div className="bg-gradient-to-br from-slate-900 to-slate-950 text-white p-6 sm:p-8 rounded-3xl border border-slate-800 shadow-xl space-y-6">
                <div className="w-12 h-12 rounded-2xl bg-cyan-500/20 text-cyan-400 flex items-center justify-center">
                  <PhoneCall className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-xl font-black text-white">Yêu cầu Báo giá &amp; Tư vấn</h3>
                  <p className="text-xs text-slate-400 mt-2 leading-relaxed">
                    Liên hệ ngay với Phòng Thương vụ Cảng SP-ITC để nhận biểu cước xếp dỡ, lưu kho hoặc hợp đồng vận tải ưu đãi nhất.
                  </p>
                </div>

                <div className="space-y-3 pt-2">
                  <a
                    href={`tel:${(companyInfo?.hotline || "0944685050").replace(/[^0-9+]/g, "")}`}
                    className="w-full py-3 px-4 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-lg transition-all"
                  >
                    <PhoneCall className="w-4 h-4" />
                    <span>Hotline: {companyInfo?.hotline || "(+84) 944 685 050"}</span>
                  </a>

                  <Link
                    href="/#feedback"
                    className="w-full py-3 px-4 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs flex items-center justify-center gap-2 border border-white/20 transition-all"
                  >
                    <span>Gửi yêu cầu trực tuyến</span>
                    <ChevronRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>

              {/* Other Services Menu */}
              <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-4">
                <h4 className="text-sm font-black text-slate-900 uppercase tracking-wider border-b border-slate-100 pb-3">
                  Các Dịch vụ Chủ lực Khác
                </h4>
                <div className="space-y-2">
                  {allServices.map((s) => {
                    const isCurrent = s.slug === service.slug;
                    return (
                      <Link
                        key={s.id}
                        href={`/services/${s.slug}`}
                        className={`p-3 rounded-xl flex items-center justify-between text-xs font-bold transition-all ${
                          isCurrent
                            ? "bg-cyan-50 text-cyan-800 border border-cyan-200"
                            : "text-slate-700 hover:bg-slate-50 hover:text-cyan-600"
                        }`}
                      >
                        <span className="truncate pr-2">{s.titleVi}</span>
                        <ChevronRight className="w-3.5 h-3.5 shrink-0" />
                      </Link>
                    );
                  })}
                </div>
              </div>
            </div>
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
