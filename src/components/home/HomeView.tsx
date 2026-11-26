"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import FeedbackForm from "@/components/home/FeedbackForm";
import NewsSection from "@/components/home/NewsSection";
import QuickTrackingBar, { PortalData, VesselScheduleData } from "@/components/home/QuickTrackingBar";
import AiChatWidget from "@/components/shared/AiChatWidget";
import { dictionaries, Lang } from "@/lib/dictionaries";
import {
  Ship,
  Anchor,
  Layers,
  Warehouse,
  ExternalLink,
  ChevronRight,
  ShieldCheck,
  Compass,
  Clock,
  PhoneCall,
  CheckCircle,
  Building2,
  Cpu,
  Users,
  X,
  Maximize2,
  ChevronLeft,
  Sparkles,
  Globe,
  Award,
} from "lucide-react";

export interface BannerData {
  id: string;
  titleVi: string;
  titleEn: string;
  subTitleVi: string | null;
  subTitleEn: string | null;
  imageUrl: string;
  linkUrl: string | null;
  isActive: boolean;
  orderNumber: number;
}

export interface ServiceData {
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
}

export interface CompanyInfoData {
  portNameVi?: string;
  portNameEn?: string;
  portCode?: string;
  hotline?: string;
  phone?: string;
  email?: string;
  addressVi?: string;
  addressEn?: string;
  ePortUrl?: string;
  smarthubUrl?: string;
}

export interface DepartmentContactData {
  id: string;
  company: string;
  departmentVi: string;
  departmentEn: string;
  phone: string;
  email: string;
  location?: string | null;
}

const DEFAULT_SERVICES: ServiceData[] = [
  {
    id: "def-1",
    slug: "port-terminal-services",
    titleVi: "Khai thác Cảng Container",
    titleEn: "Container Terminal Handling",
    excerptVi: "Dịch vụ xếp dỡ tàu container biển, bãi container CY hiện đại, bến phao và giám sát hải quan tự động 24/7.",
    excerptEn: "Stevedoring, Container Yard storage, mooring buoys, and 24/7 express automated customs clearance.",
    contentVi: "Cảng Container Quốc tế SP-ITC tiếp nhận tàu container biển trọng tải lên đến 50.000 DWT. Hệ thống bãi CY gần 48ha trang bị cẩu giàn bờ STS, cẩu bãi e-RTG và xe nâng container chuyên dụng, kết nối tự động qua phần mềm quản lý cảng TOS.",
    contentEn: "SP-ITC International Container Terminal accommodates container vessels up to 50,000 DWT with STS gantry cranes and automated terminal operating systems.",
    icon: "Ship",
    thumbnailUrl: "/images/itc/cang.jpg",
    isFeatured: true,
  },
  {
    id: "def-2",
    slug: "sea-transportation",
    titleVi: "Vận tải Biển Hàng rời",
    titleEn: "Bulk Sea Transportation",
    excerptVi: "Sở hữu và khai thác đội tàu vận tải biển chuyên chở clinker, than đá, thạch cao nội địa và quốc tế lên đến 50.000 DWT.",
    excerptEn: "Operating bulk carriers transporting cement clinker, coal, gypsum domestic and internationally up to 50,000 DWT.",
    contentVi: "ITC Corp tự hào sở hữu đội tàu vận tải biển hàng rời đa dạng năng tải từ 20.000 đến 50.000 DWT chuyên tuyến Đông Nam Á và nội địa, phục vụ đắc lực cho các tập đoàn công nghiệp nặng.",
    contentEn: "ITC Corp operates a specialized bulk carrier fleet carrying industrial bulk cargoes across Southeast Asia and domestic waters.",
    icon: "Anchor",
    thumbnailUrl: "/images/itc/Doi-tau.jpg",
    isFeatured: true,
  },
  {
    id: "def-3",
    slug: "barge-inland-waterway",
    titleVi: "Vận tải Thủy & Sà Lan",
    titleEn: "Inland Barge Transit",
    excerptVi: "Đội sà lan công suất lớn luân chuyển container kết nối giữa SP-ITC, Cái Mép, Cát Lái và vùng Đồng Bằng Sông Cửu Long.",
    excerptEn: "High-capacity barge transit fleet linking SP-ITC with Cai Mep, Cat Lai, and the Mekong Delta.",
    contentVi: "Mạng lưới sà lan công suất từ 72 đến 250 TEU hoạt động liên tục 24/7 giải tỏa hàng container nhanh chóng giữa cụm cảng nước sâu Cái Mép, TP.HCM và các tỉnh Tây Nam Bộ.",
    contentEn: "Barge fleet capacity from 72 to 250 TEUs operating 24/7 connecting SP-ITC with deep-water hubs and the Mekong Delta.",
    icon: "Layers",
    thumbnailUrl: "/images/itc/salan1.jpg",
    isFeatured: true,
  },
  {
    id: "def-4",
    slug: "warehouse-cfs-logistics",
    titleVi: "Kho CFS & Kho Ngoại Quan",
    titleEn: "CFS & Bonded Warehouse",
    excerptVi: "Hạ tầng kho tiêu chuẩn quốc tế, đóng rút hàng container, lưu trữ hàng xuất nhập khẩu và phân phối logistics.",
    excerptEn: "International standard warehousing, container stuffing/stripping, cargo storage, and distribution.",
    contentVi: "Hệ thống kho CFS và kho ngoại quan diện tích lớn đặt ngay trong khuôn viên cảng, có camera giám sát nhiệt độ, hệ thống PCCC tự động và cán bộ hải quan giám sát chuyên trách.",
    contentEn: "High-standard CFS and bonded warehouses with modern security, climate monitoring, and automated customs inspection.",
    icon: "Warehouse",
    thumbnailUrl: "/images/itc/kho-bai-1.jpg",
    isFeatured: true,
  },
];

const SHIPPING_LINES = [
  { name: "MAERSK LINE", code: "MSK", country: "Đan Mạch" },
  { name: "ONE (Ocean Network Express)", code: "ONE", country: "Nhật Bản" },
  { name: "COSCO SHIPPING", code: "COS", country: "Trung Quốc" },
  { name: "CMA CGM GROUP", code: "CMA", country: "Pháp" },
  { name: "EVERGREEN LINE", code: "EMC", country: "Đài Loan" },
  { name: "SITC CONTAINER LINES", code: "SITC", country: "Hồng Kông" },
  { name: "YANG MING MARINE", code: "YML", country: "Đài Loan" },
  { name: "WAN HAI LINES", code: "WHL", country: "Đài Loan" },
  { name: "SAMUDERA SHIPPING", code: "SSL", country: "Singapore" },
  { name: "DONGJIN SHIPPING", code: "DJS", country: "Hàn Quốc" },
];

const CAPABILITY_HIGHLIGHTS = [
  {
    titleVi: "Chiều dài Cầu bến",
    titleEn: "Total Berth Length",
    val: "1.000m+",
    descVi: "Cầu cảng liên tục tiếp nhận cùng lúc nhiều tàu biển quốc tế",
    descEn: "Continuous berth accommodating multiple international vessels",
  },
  {
    titleVi: "Mớn nước trước bến",
    titleEn: "Draft Alongside",
    val: "-12.5m",
    descVi: "Luồng hàng hải Đồng Nai thông thoáng, không hạn chế tĩnh không cầu",
    descEn: "Clear nautical channel without bridge air-draft limitations",
  },
  {
    titleVi: "Quy mô Bãi Container",
    titleEn: "Container Yard Area",
    val: "48 Hecta",
    descVi: "Bãi CY quy hoạch chuẩn quốc tế với hệ thống phần mềm quản lý TOS",
    descEn: "International standard CY yard integrated with automated TOS",
  },
  {
    titleVi: "Cần cẩu Bờ Liebherr",
    titleEn: "Liebherr STS Cranes",
    val: "STS & e-RTG",
    descVi: "Tầm với 14 hàng container và cẩu bãi e-RTG Kalmar chạy điện bảo vệ môi trường",
    descEn: "14-row outreach STS cranes and eco-friendly electric RTGs",
  },
];

export default function HomeView({
  initialBanners,
  initialServices,
  companyInfo,
  departmentContacts,
  initialPortals = [],
  initialVessels = [],
}: {
  initialBanners: BannerData[];
  initialServices: ServiceData[];
  companyInfo: CompanyInfoData | null;
  departmentContacts: DepartmentContactData[];
  initialPortals?: PortalData[];
  initialVessels?: VesselScheduleData[];
}) {
  const [lang, setLang] = useState<Lang>("vi");
  const [selectedService, setSelectedService] = useState<ServiceData | null>(null);
  const [lightboxImage, setLightboxImage] = useState<{ src: string; title: string } | null>(null);
  const [currentBannerIdx, setCurrentBannerIdx] = useState(0);

  const t = dictionaries[lang];
  const activeBanners = initialBanners.filter((b) => b.isActive);
  const currentBanner = activeBanners.length > 0 ? activeBanners[currentBannerIdx] : null;

  const displayServices = initialServices.length > 0 ? initialServices : DEFAULT_SERVICES;

  const nextBanner = () => {
    if (activeBanners.length > 1) {
      setCurrentBannerIdx((prev) => (prev + 1) % activeBanners.length);
    }
  };

  const prevBanner = () => {
    if (activeBanners.length > 1) {
      setCurrentBannerIdx((prev) => (prev - 1 + activeBanners.length) % activeBanners.length);
    }
  };

  const getServiceIcon = (iconName?: string) => {
    switch (iconName) {
      case "Anchor":
        return <Anchor className="w-5 h-5" />;
      case "Layers":
        return <Layers className="w-5 h-5" />;
      case "Warehouse":
        return <Warehouse className="w-5 h-5" />;
      default:
        return <Ship className="w-5 h-5" />;
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 selection:bg-cyan-500 selection:text-white">
      <Header
        lang={lang}
        setLang={setLang}
        companyInfo={companyInfo || undefined}
      />

      <main className="flex-grow">
        {/* HERO SECTION - DYNAMIC FROM CMS */}
        <section id="home" className="relative min-h-[580px] lg:min-h-[660px] flex items-center bg-slate-950 text-white overflow-hidden">
          <div className="absolute inset-0 z-0 opacity-40">
            <Image
              src={currentBanner?.imageUrl || "/images/itc/cang.jpg"}
              alt="SP-ITC Terminal Banner"
              fill
              className="object-cover object-center scale-105 transition-transform duration-1000"
              priority
            />
          </div>
          <div className="absolute inset-0 z-0 bg-gradient-to-r from-slate-950 via-slate-950/80 to-transparent"></div>
          <div className="absolute inset-0 z-0 bg-gradient-to-t from-slate-950 via-transparent to-transparent"></div>

          <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-8 py-20 w-full">
            <div className="max-w-2xl space-y-6">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-cyan-900/60 border border-cyan-500/30 text-cyan-300 text-xs font-semibold backdrop-blur-md">
                <ShieldCheck className="w-4 h-4 text-cyan-400" />
                <span>UN/LOCODE: {companyInfo?.portCode || "VNSPITC"} • VÙNG NƯỚC CẢNG BIỂN TP.HCM</span>
              </div>

              <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black tracking-tight leading-tight sm:leading-none text-white uppercase drop-shadow-sm">
                {currentBanner
                  ? lang === "vi"
                    ? currentBanner.titleVi
                    : currentBanner.titleEn
                  : t.hero.title}
              </h1>

              <p className="text-base sm:text-lg text-slate-300 font-normal leading-relaxed">
                {currentBanner
                  ? lang === "vi"
                    ? currentBanner.subTitleVi || t.hero.subtitle
                    : currentBanner.subTitleEn || currentBanner.subTitleVi || t.hero.subtitle
                  : t.hero.subtitle}
              </p>

              <div className="pt-4 flex flex-wrap items-center gap-4">
                <a
                  href={currentBanner?.linkUrl || "#services"}
                  className="px-6 py-3.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-bold text-sm shadow-lg shadow-cyan-950/50 transition-all flex items-center gap-2 cursor-pointer"
                >
                  <span>{t.hero.exploreServices}</span>
                  <ChevronRight className="w-4 h-4" />
                </a>

                <a
                  href={companyInfo?.ePortUrl || "http://tracking.sp-itc.com.vn/"}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-6 py-3.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-sm border border-white/20 backdrop-blur-md transition-all flex items-center gap-2"
                >
                  <span>{t.hero.trackingBtn}</span>
                  <ExternalLink className="w-4 h-4 text-cyan-300" />
                </a>
              </div>
            </div>

            {/* Banner controls if multiple */}
            {activeBanners.length > 1 && (
              <div className="absolute bottom-6 right-8 flex items-center gap-2">
                <button
                  onClick={prevBanner}
                  className="p-2 rounded-lg bg-black/40 hover:bg-black/70 text-white border border-white/20 cursor-pointer"
                  aria-label="Previous Banner"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <span className="text-xs text-slate-300 px-1 font-mono">
                  {currentBannerIdx + 1} / {activeBanners.length}
                </span>
                <button
                  onClick={nextBanner}
                  className="p-2 rounded-lg bg-black/40 hover:bg-black/70 text-white border border-white/20 cursor-pointer"
                  aria-label="Next Banner"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        </section>

        {/* QUICK TRACKING & PORTALS INTEGRATION BAR */}
        <div id="tracking" className="relative z-30">
          <QuickTrackingBar
            portals={initialPortals}
            vessels={initialVessels}
            lang={lang}
          />
        </div>

        {/* KEY STATS BAR */}
        <section className="bg-slate-900 border-y border-slate-800 text-white mt-12 sm:mt-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-8 py-6">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center divide-x divide-slate-800/80">
              <div className="px-2">
                <div className="text-2xl sm:text-3xl font-extrabold text-cyan-400">{t.stats.berthLengthVal}</div>
                <div className="text-xs text-slate-400 mt-1 uppercase tracking-wider">{t.stats.berthLength}</div>
              </div>
              <div className="px-2">
                <div className="text-2xl sm:text-3xl font-extrabold text-cyan-400">{t.stats.draftVal}</div>
                <div className="text-xs text-slate-400 mt-1 uppercase tracking-wider">{t.stats.draft}</div>
              </div>
              <div className="px-2">
                <div className="text-2xl sm:text-3xl font-extrabold text-cyan-400">{t.stats.capacityVal}</div>
                <div className="text-xs text-slate-400 mt-1 uppercase tracking-wider">{t.stats.capacity}</div>
              </div>
              <div className="px-2">
                <div className="text-2xl sm:text-3xl font-extrabold text-cyan-400">{t.stats.vesselCapacityVal}</div>
                <div className="text-xs text-slate-400 mt-1 uppercase tracking-wider">{t.stats.vesselCapacity}</div>
              </div>
            </div>
          </div>
        </section>

        {/* CORE SERVICES SECTION - DYNAMIC FROM DATABASE */}
        <section id="services" className="py-20 max-w-7xl mx-auto px-4 sm:px-8">
          <div className="text-center max-w-3xl mx-auto mb-14">
            <h2 className="text-xs font-bold uppercase tracking-widest text-cyan-600 mb-2">
              ITC CORP &amp; SP-ITC
            </h2>
            <h3 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
              {t.services.heading}
            </h3>
            <p className="text-slate-600 mt-3 text-sm sm:text-base leading-relaxed">
              {t.services.subheading}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {displayServices.map((svc) => (
              <div
                key={svc.id}
                onClick={() => setSelectedService(svc)}
                className="group bg-white rounded-3xl overflow-hidden shadow-sm hover:shadow-xl border border-slate-200 transition-all duration-300 flex flex-col justify-between cursor-pointer"
              >
                <div>
                  <div className="relative h-48 w-full overflow-hidden bg-slate-100">
                    <Image
                      src={svc.thumbnailUrl || "/images/itc/cang.jpg"}
                      alt={lang === "vi" ? svc.titleVi : svc.titleEn}
                      fill
                      className="object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute top-3 left-3 bg-cyan-600 text-white p-2.5 rounded-xl shadow-md">
                      {getServiceIcon(svc.icon)}
                    </div>
                  </div>
                  <div className="p-6">
                    <h4 className="font-bold text-lg text-slate-900 group-hover:text-cyan-600 transition-colors">
                      {lang === "vi" ? svc.titleVi : svc.titleEn}
                    </h4>
                    <p className="text-xs text-slate-600 mt-2.5 leading-relaxed">
                      {lang === "vi" ? svc.excerptVi : svc.excerptEn}
                    </p>
                  </div>
                </div>

                <div className="px-6 pb-6 pt-2 border-t border-slate-100 flex items-center justify-between text-xs font-bold">
                  <span className="text-cyan-600 group-hover:text-cyan-700 flex items-center gap-1">
                    <span>{t.services.viewDetails}</span>
                    <ChevronRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
                  </span>

                  <Link
                    href={`/services/${svc.slug}`}
                    onClick={(e) => e.stopPropagation()}
                    className="text-[11px] text-slate-400 hover:text-cyan-600 underline font-semibold"
                  >
                    {lang === "vi" ? "Trang riêng" : "View page"}
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* MARITIME CAPABILITIES BENTO GRID */}
        <section className="py-16 bg-slate-900 text-white border-y border-slate-800">
          <div className="max-w-7xl mx-auto px-4 sm:px-8">
            <div className="text-center max-w-2xl mx-auto mb-12">
              <h2 className="text-xs font-bold uppercase tracking-widest text-cyan-400 mb-2">
                {lang === "vi" ? "NĂNG LỰC CẢNG CONTAINER QUỐC TẾ" : "PORT OPERATING CAPABILITIES"}
              </h2>
              <h3 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
                {lang === "vi" ? "Hạ tầng Kỹ thuật & Thiết bị Đạt Chuẩn Hàng Hải" : "World-Class Maritime Infrastructure"}
              </h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {CAPABILITY_HIGHLIGHTS.map((cap, i) => (
                <div
                  key={i}
                  className="p-6 rounded-3xl bg-slate-800/80 border border-slate-700/80 shadow-md flex flex-col justify-between space-y-4 hover:border-cyan-400 transition-all"
                >
                  <div>
                    <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                      {lang === "vi" ? cap.titleVi : cap.titleEn}
                    </span>
                    <div className="text-3xl font-black text-cyan-400 mt-2 font-mono">
                      {cap.val}
                    </div>
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    {lang === "vi" ? cap.descVi : cap.descEn}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* EXTERNAL PORTALS & CONNECTIVITY SECTION */}
        <section id="portals" className="py-16 bg-slate-100 border-b border-slate-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-8">
            <div className="max-w-3xl mb-10">
              <h3 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                {t.quickLinks.heading}
              </h3>
              <p className="text-slate-600 text-sm mt-1">
                {t.quickLinks.subheading}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              <a
                href={companyInfo?.ePortUrl || "http://tracking.sp-itc.com.vn/"}
                target="_blank"
                rel="noopener noreferrer"
                className="bg-white p-6 rounded-2xl border border-slate-200 hover:border-cyan-500 hover:shadow-md transition-all group flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between text-cyan-600 mb-3">
                    <Compass className="w-6 h-6" />
                    <ExternalLink className="w-4 h-4 text-slate-400 group-hover:text-cyan-600" />
                  </div>
                  <h4 className="font-bold text-slate-900 text-base group-hover:text-cyan-600">
                    {t.quickLinks.trackCont}
                  </h4>
                  <p className="text-xs text-slate-500 mt-2 leading-relaxed">
                    {t.quickLinks.trackDesc}
                  </p>
                </div>
                <div className="mt-4 text-xs font-bold text-cyan-600 flex items-center gap-1">
                  <span>{lang === "vi" ? "Truy cập hệ thống" : "Access e-Port"}</span>
                  <span>→</span>
                </div>
              </a>

              <a
                href={companyInfo?.smarthubUrl || "https://vsl.vn/"}
                target="_blank"
                rel="noopener noreferrer"
                className="bg-white p-6 rounded-2xl border border-slate-200 hover:border-cyan-500 hover:shadow-md transition-all group flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between text-emerald-600 mb-3">
                    <Clock className="w-6 h-6" />
                    <ExternalLink className="w-4 h-4 text-slate-400 group-hover:text-emerald-600" />
                  </div>
                  <h4 className="font-bold text-slate-900 text-base group-hover:text-emerald-600">
                    {t.quickLinks.smarthub}
                  </h4>
                  <p className="text-xs text-slate-500 mt-2 leading-relaxed">
                    {t.quickLinks.smarthubDesc}
                  </p>
                </div>
                <div className="mt-4 text-xs font-bold text-emerald-600 flex items-center gap-1">
                  <span>{lang === "vi" ? "Truy cập SmartHub" : "Access SmartHub"}</span>
                  <span>→</span>
                </div>
              </a>

              <a
                href="https://tongcuc.customs.gov.vn/"
                target="_blank"
                rel="noopener noreferrer"
                className="bg-white p-6 rounded-2xl border border-slate-200 hover:border-cyan-500 hover:shadow-md transition-all group flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between text-amber-600 mb-3">
                    <ShieldCheck className="w-6 h-6" />
                    <ExternalLink className="w-4 h-4 text-slate-400 group-hover:text-amber-600" />
                  </div>
                  <h4 className="font-bold text-slate-900 text-base group-hover:text-amber-600">
                    {t.quickLinks.customs}
                  </h4>
                  <p className="text-xs text-slate-500 mt-2 leading-relaxed">
                    {t.quickLinks.customsDesc}
                  </p>
                </div>
                <div className="mt-4 text-xs font-bold text-amber-600 flex items-center gap-1">
                  <span>{lang === "vi" ? "Cổng hải quan" : "Customs Portal"}</span>
                  <span>→</span>
                </div>
              </a>

              <div className="bg-slate-900 text-white p-6 rounded-2xl border border-slate-800 flex flex-col justify-between">
                <div>
                  <div className="text-cyan-400 mb-3">
                    <PhoneCall className="w-6 h-6" />
                  </div>
                  <h4 className="font-bold text-white text-base">
                    {lang === "vi" ? "Hỗ trợ Kỹ thuật & Khai thác" : "Operations Hotline 24/7"}
                  </h4>
                  <p className="text-xs text-slate-400 mt-2 leading-relaxed">
                    {lang === "vi"
                      ? "Đội ngũ điều hành cầu bến và thương vụ thường trực 24/7 giải quyết mọi vướng mắc hiện trường."
                      : "24/7 on-site operations and terminal dispatcher assistance."}
                  </p>
                </div>
                <a
                  href={`tel:${(companyInfo?.hotline || "0944685050").replace(/[^0-9+]/g, "")}`}
                  className="mt-4 text-base font-extrabold text-cyan-400 hover:text-cyan-300 transition-colors"
                >
                  {companyInfo?.hotline || "(+84) 944 685 050"}
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* SHIPPING LINES & GLOBAL PARTNERS CARRIER SECTION */}
        <section className="py-16 bg-white border-b border-slate-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-8">
            <div className="text-center max-w-2xl mx-auto mb-10">
              <h2 className="text-xs font-bold uppercase tracking-widest text-cyan-600 mb-1.5">
                {lang === "vi" ? "MẠNG LƯỚI HÀNG HẢI TOÀN CẦU" : "GLOBAL MARITIME NETWORK"}
              </h2>
              <h3 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                {lang === "vi" ? "Các Hãng Tàu Biển Quốc Tế Cập Cảng SP-ITC" : "International Shipping Lines at SP-ITC"}
              </h3>
              <p className="text-xs text-slate-500 mt-2">
                {lang === "vi"
                  ? "SP-ITC tự hào là đối tác tiếp nhận và làm hàng định kỳ cho các liên minh hãng tàu biển hàng đầu thế giới."
                  : "SP-ITC is a trusted terminal for global container carriers and shipping alliances."}
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
              {SHIPPING_LINES.map((partner) => (
                <div
                  key={partner.name}
                  className="p-5 rounded-2xl bg-slate-50 border border-slate-200/80 hover:border-cyan-400 hover:shadow-md transition-all flex flex-col items-center justify-center text-center group cursor-default"
                >
                  <div className="w-10 h-10 rounded-xl bg-white shadow-xs border border-slate-200 flex items-center justify-center text-cyan-700 font-black text-xs group-hover:bg-cyan-600 group-hover:text-white transition-colors">
                    {partner.code}
                  </div>
                  <div className="font-bold text-slate-900 text-xs mt-2.5 tracking-wider">
                    {partner.name}
                  </div>
                  <div className="text-[10px] text-slate-400 mt-0.5">{partner.country}</div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ABOUT & MASTER PLAN SECTION WITH LIGHTBOX */}
        <section id="about" className="py-20 max-w-7xl mx-auto px-4 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center mb-16">
            <div className="space-y-6">
              <h2 className="text-xs font-bold uppercase tracking-widest text-cyan-600">
                {lang === "vi" ? "VỊ TRÍ CHIẾN LƯỢC & QUY MÔ CẢNG" : "STRATEGIC LOCATION & FACILITIES"}
              </h2>
              <h3 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight leading-tight">
                {lang === "vi"
                  ? "Cảng container hiện đại ngay tại trung tâm kết nối TP. Thủ Đức"
                  : "State-of-the-art container terminal in Thu Duc City, HCMC"}
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                {lang === "vi"
                  ? "Cảng SP-ITC tọa lạc tại vị trí đắc địa trên sông Đồng Nai, cách cảng Cát Lái chỉ 4km về phía thượng lưu. Với tổng diện tích gần 48 hecta, hệ thống cầu cảng tiếp nhận tàu lớn, và trang bị hệ thống cẩu STS hiện đại nhất khu vực."
                  : "Strategically located along the Dong Nai River, 4 km upstream of Cat Lai. Spanning nearly 48 hectares with deep-water berths, SP-ITC is equipped with cutting-edge STS gantry cranes and automated terminal operating systems."}
              </p>

              <div className="space-y-3 pt-2 text-sm text-slate-700">
                <div className="flex items-center gap-3">
                  <CheckCircle className="w-5 h-5 text-cyan-600 shrink-0" />
                  <span>{lang === "vi" ? "Kết nối trực tiếp đường Vành đai 3 và cao tốc TP.HCM - Long Thành - Dầu Giây" : "Direct access to Ring Road 3 and HCMC - Long Thanh - Dau Giay Expressway"}</span>
                </div>
                <div className="flex items-center gap-3">
                  <CheckCircle className="w-5 h-5 text-cyan-600 shrink-0" />
                  <span>{lang === "vi" ? "Luồng tàu thông thoáng, không hạn chế tĩnh không cầu" : "Clear nautical channel without bridge air-draft limitations"}</span>
                </div>
                <div className="flex items-center gap-3">
                  <CheckCircle className="w-5 h-5 text-cyan-600 shrink-0" />
                  <span>{lang === "vi" ? "Thủ tục điện tử e-Port và bấm seal tự động nhanh chóng" : "Paperless e-Port procedures and high-speed automated gate lanes"}</span>
                </div>
              </div>
            </div>

            <div
              onClick={() =>
                setLightboxImage({
                  src: "/images/itc/Master-plan.jpg",
                  title: lang === "vi" ? "Sơ đồ Quy hoạch Tổng thể Cảng SP-ITC" : "SP-ITC Master Plan",
                })
              }
              className="relative rounded-2xl overflow-hidden shadow-xl border border-slate-200 aspect-video bg-white group cursor-pointer"
            >
              <Image
                src="/images/itc/Master-plan.jpg"
                alt="Quy hoạch tổng thể Cảng SP-ITC"
                fill
                className="object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-slate-950/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                <span className="px-4 py-2 rounded-xl bg-slate-900/80 text-white text-xs font-bold flex items-center gap-2 backdrop-blur-sm">
                  <Maximize2 className="w-4 h-4" />
                  <span>{lang === "vi" ? "Bấm để phóng to" : "Click to expand"}</span>
                </span>
              </div>
            </div>
          </div>

          {/* Cards with Lightbox */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pt-8 border-t border-slate-200">
            {/* Card 1: Tổ chức & Ban lãnh đạo */}
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between">
              <div>
                <div className="w-10 h-10 bg-cyan-50 rounded-xl flex items-center justify-center text-cyan-600 mb-4">
                  <Users className="w-5 h-5" />
                </div>
                <h4 className="font-bold text-slate-900 text-lg">
                  {lang === "vi" ? "Sơ đồ Tổ chức Doanh nghiệp" : "Organization Structure"}
                </h4>
                <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                  {lang === "vi"
                    ? "Cơ cấu tổ chức quản trị chuyên nghiệp kết hợp giữa Ban Giám đốc và các khối vận hành: Cảng biển, Vận tải thủy bộ, Logistics và Tài chính."
                    : "Corporate governance structure combining Board of Directors and specialized operational units: Port, Marine Fleet, Logistics, and Finance."}
                </p>
                <div
                  onClick={() =>
                    setLightboxImage({
                      src: "/images/itc/organization-chart.png",
                      title: lang === "vi" ? "Sơ đồ Tổ chức Doanh nghiệp ITC Corp" : "Organization Structure",
                    })
                  }
                  className="relative h-44 w-full mt-4 rounded-lg overflow-hidden border border-slate-100 bg-slate-50 group cursor-pointer"
                >
                  <Image
                    src="/images/itc/organization-chart.png"
                    alt="Sơ đồ tổ chức ITC"
                    fill
                    className="object-contain p-2 group-hover:scale-105 transition-transform"
                  />
                  <div className="absolute inset-0 bg-slate-950/10 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <Maximize2 className="w-5 h-5 text-slate-800" />
                  </div>
                </div>
              </div>
            </div>

            {/* Card 2: Bảng thông số kỹ thuật hạ tầng */}
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between">
              <div>
                <div className="w-10 h-10 bg-cyan-50 rounded-xl flex items-center justify-center text-cyan-600 mb-4">
                  <Building2 className="w-5 h-5" />
                </div>
                <h4 className="font-bold text-slate-900 text-lg">
                  {lang === "vi" ? "Quy mô & Cơ sở Vật chất" : "Facilities & Specifications"}
                </h4>
                <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                  {lang === "vi"
                    ? "Hệ thống cẩu giàn bờ STS, cẩu bãi e-RTG, xe nâng container, trạm cấp điện container lạnh và bến phao tiếp nhận tàu trọng tải lớn."
                    : "STS gantry cranes, e-RTG yard cranes, reach stackers, reefer plug stations, and deep-water mooring buoys."}
                </p>
                <div
                  onClick={() =>
                    setLightboxImage({
                      src: "/images/itc/facility-table.png",
                      title: lang === "vi" ? "Bảng Quy mô & Cơ sở Vật chất Cảng SP-ITC" : "Facilities & Specifications",
                    })
                  }
                  className="relative h-44 w-full mt-4 rounded-lg overflow-hidden border border-slate-100 bg-slate-50 group cursor-pointer"
                >
                  <Image
                    src="/images/itc/facility-table.png"
                    alt="Bảng cơ sở vật chất ITC"
                    fill
                    className="object-contain p-2 group-hover:scale-105 transition-transform"
                  />
                  <div className="absolute inset-0 bg-slate-950/10 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <Maximize2 className="w-5 h-5 text-slate-800" />
                  </div>
                </div>
              </div>
            </div>

            {/* Card 3: Hệ thống phần mềm công nghệ quản lý cảng */}
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between">
              <div>
                <div className="w-10 h-10 bg-cyan-50 rounded-xl flex items-center justify-center text-cyan-600 mb-4">
                  <Cpu className="w-5 h-5" />
                </div>
                <h4 className="font-bold text-slate-900 text-lg">
                  {lang === "vi" ? "Hệ thống Phần mềm TOS" : "Software & Digital Systems"}
                </h4>
                <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                  {lang === "vi"
                    ? "Áp dụng hệ thống phần mềm quản lý cảng TOS (Terminal Operating System) chuẩn quốc tế, kết nối EDI với các hãng tàu toàn cầu."
                    : "International standard Terminal Operating System (TOS) integrated with global carrier EDI data interchange."}
                </p>
                <div
                  onClick={() =>
                    setLightboxImage({
                      src: "/images/itc/software-system.png",
                      title: lang === "vi" ? "Hệ thống Phần mềm Quản lý Cảng TOS" : "Terminal Operating System (TOS)",
                    })
                  }
                  className="relative h-44 w-full mt-4 rounded-lg overflow-hidden border border-slate-100 bg-slate-50 group cursor-pointer"
                >
                  <Image
                    src="/images/itc/software-system.png"
                    alt="Hệ thống phần mềm quản lý cảng"
                    fill
                    className="object-contain p-2 group-hover:scale-105 transition-transform"
                  />
                  <div className="absolute inset-0 bg-slate-950/10 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <Maximize2 className="w-5 h-5 text-slate-800" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* NEWS & ANNOUNCEMENTS SECTION */}
        <NewsSection lang={lang} />

        {/* FEEDBACK & INQUIRY SECTION (DATABASE POWERED) */}
        <section id="feedback" className="py-20 bg-slate-900 text-white">
          <div className="max-w-4xl mx-auto px-4 sm:px-8">
            <FeedbackForm lang={lang} />
          </div>
        </section>
      </main>

      <Footer
        lang={lang}
        companyInfo={companyInfo || undefined}
        contacts={departmentContacts}
      />
      <AiChatWidget lang={lang} />

      {/* SERVICE DETAIL MODAL */}
      {selectedService && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setSelectedService(null)}
        >
          <div
            className="bg-white rounded-3xl max-w-2xl w-full max-h-[85vh] overflow-y-auto shadow-2xl border border-slate-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sticky top-0 bg-white/95 backdrop-blur border-b border-slate-100 px-6 py-4 flex items-center justify-between">
              <span className="text-xs font-bold uppercase text-cyan-600">
                {lang === "vi" ? "Chi tiết Dịch vụ Cảng SP-ITC" : "SP-ITC Service Details"}
              </span>
              <button
                onClick={() => setSelectedService(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-800 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div className="relative h-56 w-full rounded-2xl overflow-hidden bg-slate-100">
                <Image
                  src={selectedService.thumbnailUrl || "/images/itc/cang.jpg"}
                  alt={lang === "vi" ? selectedService.titleVi : selectedService.titleEn}
                  fill
                  className="object-cover"
                />
              </div>

              <h3 className="text-2xl font-black text-slate-900">
                {lang === "vi" ? selectedService.titleVi : selectedService.titleEn}
              </h3>

              <div className="text-sm font-semibold text-cyan-800 bg-cyan-50 p-3.5 rounded-xl border border-cyan-100">
                {lang === "vi" ? selectedService.excerptVi : selectedService.excerptEn}
              </div>

              <div className="text-sm text-slate-700 leading-relaxed whitespace-pre-line space-y-2">
                {lang === "vi" ? selectedService.contentVi : selectedService.contentEn}
              </div>

              <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
                <Link
                  href={`/services/${selectedService.slug}`}
                  className="px-5 py-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-700 text-white font-bold text-xs flex items-center gap-2"
                >
                  <span>{lang === "vi" ? "Xem trang chi tiết đầy đủ" : "View Full Dedicated Page"}</span>
                  <ChevronRight className="w-4 h-4" />
                </Link>
                <button
                  onClick={() => setSelectedService(null)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 text-xs font-bold cursor-pointer"
                >
                  {lang === "vi" ? "Đóng" : "Close"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* LIGHTBOX MODAL FOR DIAGRAMS */}
      {lightboxImage && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-md flex items-center justify-center p-4"
          onClick={() => setLightboxImage(null)}
        >
          <div
            className="max-w-5xl w-full bg-slate-900 rounded-3xl border border-slate-800 overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between text-white">
              <span className="font-bold text-sm tracking-wide">{lightboxImage.title}</span>
              <button
                onClick={() => setLightboxImage(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="relative w-full h-[65vh] bg-white p-4">
              <Image
                src={lightboxImage.src}
                alt={lightboxImage.title}
                fill
                className="object-contain"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
