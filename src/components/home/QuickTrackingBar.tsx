"use client";

import { useState } from "react";
import {
  Search,
  Ship,
  Box,
  Globe,
  ExternalLink,
  ShieldCheck,
  Clock,
  MapPin,
  Calendar,
  Layers,
  ArrowRight,
  CheckCircle2,
  AlertCircle,
  FileText,
  CreditCard,
  Monitor,
} from "lucide-react";

export interface PortalData {
  id: string;
  nameVi: string;
  nameEn: string;
  descriptionVi?: string | null;
  descriptionEn?: string | null;
  url: string;
  icon: string;
  category: string;
  isFeatured: boolean;
}

export interface VesselScheduleData {
  id: string;
  vesselName: string;
  voyageIn: string;
  voyageOut: string;
  carrier: string;
  berth: string;
  eta: string;
  etd: string;
  closingTime?: string | null;
  status: string;
}

interface TrackingData {
  containerNo: string;
  blNo?: string;
  carrier: { code: string; name: string };
  sizeType: string;
  statusTextVi: string;
  statusTextEn: string;
  yardLocation: { block: string; bay: string; row: string; tier: string; area: string };
  customs: { cleared: boolean; statusTextVi: string; statusTextEn: string; declarationNo?: string };
  details: {
    sealNo: string;
    grossWeight: string;
    vesselName: string;
    voyage: string;
    daysRemaining: number;
    freeStorageUntil: string;
  };
  actions: { ePortUrl: string };
}

export default function QuickTrackingBar({
  portals = [],
  vessels = [],
  lang = "vi",
}: {
  portals?: PortalData[];
  vessels?: VesselScheduleData[];
  lang?: string;
}) {
  const [activeTab, setActiveTab] = useState<"tracking" | "vessels" | "portals">("tracking");
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [trackingResult, setTrackingResult] = useState<TrackingData | null>(null);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;

    setLoading(true);
    setError("");
    setTrackingResult(null);

    try {
      const res = await fetch(`/api/integration/tracking?query=${encodeURIComponent(query.trim())}`);
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || (lang === "vi" ? "Không tìm thấy dữ liệu container." : "Container data not found."));
      }
      setTrackingResult(json.data);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : (lang === "vi" ? "Lỗi tra cứu hệ thống." : "Tracking query failed."));
    } finally {
      setLoading(false);
    }
  };

  const getPortalIcon = (iconName: string) => {
    switch (iconName) {
      case "Ship":
        return <Ship className="w-5 h-5 text-cyan-600" />;
      case "FileText":
        return <FileText className="w-5 h-5 text-emerald-600" />;
      case "CreditCard":
        return <CreditCard className="w-5 h-5 text-amber-600" />;
      case "ShieldCheck":
        return <ShieldCheck className="w-5 h-5 text-blue-600" />;
      case "Monitor":
      default:
        return <Monitor className="w-5 h-5 text-indigo-600" />;
    }
  };

  const getVesselStatusBadge = (status: string) => {
    if (status === "BERTHED") {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800">
          <span className="w-2 h-2 rounded-full bg-emerald-600 animate-pulse" />
          {lang === "vi" ? "Đang làm hàng tại cầu bến" : "Berthed & Working"}
        </span>
      );
    }
    if (status === "ARRIVING") {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-cyan-100 text-cyan-800">
          <Clock className="w-3.5 h-3.5" />
          {lang === "vi" ? "Sắp cập cầu" : "Arriving Soon"}
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-slate-100 text-slate-700">
        <Calendar className="w-3.5 h-3.5" />
        {lang === "vi" ? "Theo kế hoạch" : "Scheduled"}
      </span>
    );
  };

  return (
    <div className="relative z-20 -mt-10 sm:-mt-14 max-w-7xl mx-auto px-4 sm:px-6">
      <div className="bg-white rounded-3xl shadow-xl shadow-slate-900/10 border border-slate-200/80 overflow-hidden">
        {/* Top Tab Bar */}
        <div className="flex border-b border-slate-100 bg-slate-50/70 p-2 overflow-x-auto">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setActiveTab("tracking")}
              className={`px-4 sm:px-6 py-2.5 rounded-2xl text-xs sm:text-sm font-bold flex items-center gap-2.5 transition-all cursor-pointer ${
                activeTab === "tracking"
                  ? "bg-slate-900 text-white shadow-md shadow-slate-900/20"
                  : "text-slate-600 hover:text-slate-900 hover:bg-slate-200/50"
              }`}
            >
              <Box className="w-4 h-4 text-cyan-400" />
              <span>{lang === "vi" ? "Tra cứu Container & Vận đơn (B/L)" : "Track Container & B/L"}</span>
            </button>

            <button
              onClick={() => setActiveTab("vessels")}
              className={`px-4 sm:px-6 py-2.5 rounded-2xl text-xs sm:text-sm font-bold flex items-center gap-2.5 transition-all cursor-pointer ${
                activeTab === "vessels"
                  ? "bg-slate-900 text-white shadow-md shadow-slate-900/20"
                  : "text-slate-600 hover:text-slate-900 hover:bg-slate-200/50"
              }`}
            >
              <Ship className="w-4 h-4 text-amber-400" />
              <span>{lang === "vi" ? "Lịch Tàu Cập Cảng" : "Vessel Schedule"}</span>
              {vessels.length > 0 && (
                <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-amber-500/20 text-amber-600">
                  {vessels.length}
                </span>
              )}
            </button>

            <button
              onClick={() => setActiveTab("portals")}
              className={`px-4 sm:px-6 py-2.5 rounded-2xl text-xs sm:text-sm font-bold flex items-center gap-2.5 transition-all cursor-pointer ${
                activeTab === "portals"
                  ? "bg-slate-900 text-white shadow-md shadow-slate-900/20"
                  : "text-slate-600 hover:text-slate-900 hover:bg-slate-200/50"
              }`}
            >
              <Globe className="w-4 h-4 text-emerald-400" />
              <span>{lang === "vi" ? "Cổng Dịch Vụ Cảng" : "Port Services Gateways"}</span>
            </button>
          </div>
        </div>

        {/* Tab 1: Tracking Search & Results */}
        {activeTab === "tracking" && (
          <div className="p-6 sm:p-8 space-y-6">
            <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <Search className="w-5 h-5 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={
                    lang === "vi"
                      ? "Nhập số Container (VD: MSKU1234567, ONEU9876543) hoặc số Vận đơn (B/L)..."
                      : "Enter Container No (e.g. MSKU1234567) or Bill of Lading (B/L)..."
                  }
                  className="w-full pl-12 pr-4 py-3.5 rounded-2xl bg-slate-50 border border-slate-300 text-slate-900 text-sm font-medium focus:outline-none focus:border-cyan-600 focus:bg-white transition-all uppercase placeholder:normal-case"
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="px-8 py-3.5 rounded-2xl bg-cyan-600 hover:bg-cyan-700 text-white font-bold text-sm shadow-md shadow-cyan-600/20 flex items-center justify-center gap-2 cursor-pointer transition-all disabled:opacity-60"
              >
                {loading ? (
                  <span>{lang === "vi" ? "Đang tra cứu..." : "Searching..."}</span>
                ) : (
                  <>
                    <span>{lang === "vi" ? "Tra cứu ngay" : "Track Now"}</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>

            {error && (
              <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs sm:text-sm font-medium flex items-center gap-2.5">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {trackingResult && (
              <div className="p-5 sm:p-6 rounded-2xl bg-gradient-to-br from-slate-50 to-blue-50/40 border border-slate-200 space-y-5 animate-in fade-in duration-300">
                <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-200/80">
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-xl bg-cyan-600 text-white flex items-center justify-center font-bold text-sm shadow-sm">
                      <Box className="w-6 h-6" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xl sm:text-2xl font-black text-slate-900 tracking-wide">
                          {trackingResult.containerNo}
                        </span>
                        <span className="px-2.5 py-0.5 rounded-md text-xs font-bold bg-cyan-100 text-cyan-800">
                          {trackingResult.sizeType}
                        </span>
                      </div>
                      <div className="text-xs text-slate-500 mt-0.5">
                        {lang === "vi" ? "Hãng tàu khai thác:" : "Shipping Line:"}{" "}
                        <strong className="text-slate-800">{trackingResult.carrier.name}</strong>
                      </div>
                    </div>
                  </div>

                  <a
                    href={trackingResult.actions.ePortUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs sm:text-sm font-bold flex items-center gap-2 shadow-sm transition-all"
                  >
                    <span>{lang === "vi" ? "Mở lệnh e-Port" : "Open in e-Port"}</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  <div className="p-3.5 rounded-xl bg-white border border-slate-200/80 shadow-xs">
                    <div className="text-[11px] font-bold text-slate-500 uppercase">
                      {lang === "vi" ? "Trạng thái bãi CY" : "Yard Status"}
                    </div>
                    <div className="text-sm font-black text-emerald-700 mt-1 flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>{lang === "vi" ? trackingResult.statusTextVi : trackingResult.statusTextEn}</span>
                    </div>
                  </div>

                  <div className="p-3.5 rounded-xl bg-white border border-slate-200/80 shadow-xs">
                    <div className="text-[11px] font-bold text-slate-500 uppercase">
                      {lang === "vi" ? "Vị trí bãi cảng" : "Yard Position"}
                    </div>
                    <div className="text-sm font-black text-slate-900 mt-1 flex items-center gap-1.5">
                      <MapPin className="w-4 h-4 text-cyan-600 shrink-0" />
                      <span>
                        {trackingResult.yardLocation.block} - {trackingResult.yardLocation.bay}
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-500">
                      {trackingResult.yardLocation.row}, {trackingResult.yardLocation.tier}
                    </div>
                  </div>

                  <div className="p-3.5 rounded-xl bg-white border border-slate-200/80 shadow-xs">
                    <div className="text-[11px] font-bold text-slate-500 uppercase">
                      {lang === "vi" ? "Hải quan điện tử" : "Customs Clearance"}
                    </div>
                    <div className="text-sm font-black text-blue-700 mt-1 flex items-center gap-1.5">
                      <ShieldCheck className="w-4 h-4 text-blue-600 shrink-0" />
                      <span>{lang === "vi" ? trackingResult.customs.statusTextVi : trackingResult.customs.statusTextEn}</span>
                    </div>
                    {trackingResult.customs.declarationNo && (
                      <div className="text-[11px] text-slate-500 truncate">
                        TK: {trackingResult.customs.declarationNo}
                      </div>
                    )}
                  </div>

                  <div className="p-3.5 rounded-xl bg-white border border-slate-200/80 shadow-xs">
                    <div className="text-[11px] font-bold text-slate-500 uppercase">
                      {lang === "vi" ? "Hạn miễn lưu bãi (Demo)" : "Free-Time Expiry"}
                    </div>
                    <div className="text-sm font-black text-amber-700 mt-1 flex items-center gap-1.5">
                      <Clock className="w-4 h-4 text-amber-600 shrink-0" />
                      <span>
                        {lang === "vi"
                          ? `Còn ${trackingResult.details.daysRemaining} ngày`
                          : `${trackingResult.details.daysRemaining} days left`}
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-500">
                      {new Date(trackingResult.details.freeStorageUntil).toLocaleDateString("vi-VN")}
                    </div>
                  </div>
                </div>

                <div className="text-xs text-slate-500 flex flex-wrap items-center gap-x-6 gap-y-2 pt-2 border-t border-slate-200/60">
                  <span>
                    <strong>Số Seal:</strong> {trackingResult.details.sealNo}
                  </span>
                  <span>
                    <strong>Trọng lượng Gross:</strong> {trackingResult.details.grossWeight}
                  </span>
                  <span>
                    <strong>Tàu / Chuyến:</strong> {trackingResult.details.vesselName} ({trackingResult.details.voyage})
                  </span>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Tab 2: Vessel Schedule */}
        {activeTab === "vessels" && (
          <div className="p-6 sm:p-8 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-4 pb-2">
              <div>
                <h3 className="text-base sm:text-lg font-bold text-slate-900">
                  {lang === "vi" ? "Kế hoạch Tàu Container Cập Cảng SP-ITC" : "Vessel Calling Schedules at SP-ITC"}
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  {lang === "vi"
                    ? "Cập nhật thời gian thực kế hoạch cầu bến và giờ cắt máng (Closing Time)."
                    : "Real-time updates on berth allocation and cargo closing times."}
                </p>
              </div>
            </div>

            <div className="overflow-x-auto rounded-2xl border border-slate-200">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead className="bg-slate-50 border-b border-slate-200 text-xs font-bold uppercase text-slate-500">
                  <tr>
                    <th className="px-4 py-3.5">{lang === "vi" ? "Tên Tàu & Chuyến" : "Vessel & Voyage"}</th>
                    <th className="px-4 py-3.5">{lang === "vi" ? "Hãng Tàu" : "Carrier"}</th>
                    <th className="px-4 py-3.5">{lang === "vi" ? "Cầu Bến" : "Berth"}</th>
                    <th className="px-4 py-3.5">{lang === "vi" ? "Dự kiến đến (ETA)" : "ETA"}</th>
                    <th className="px-4 py-3.5">{lang === "vi" ? "Dự kiến đi (ETD)" : "ETD"}</th>
                    <th className="px-4 py-3.5">{lang === "vi" ? "Giờ cắt máng" : "Closing Time"}</th>
                    <th className="px-4 py-3.5 text-right">{lang === "vi" ? "Trạng thái" : "Status"}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 bg-white">
                  {vessels.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="px-4 py-8 text-center text-slate-500 text-xs">
                        {lang === "vi" ? "Hiện tại chưa có lịch tàu." : "No vessel schedule available."}
                      </td>
                    </tr>
                  ) : (
                    vessels.map((v) => (
                      <tr key={v.id} className="hover:bg-slate-50/80 transition-colors">
                        <td className="px-4 py-3.5">
                          <div className="font-bold text-slate-900">{v.vesselName}</div>
                          <div className="text-[11px] text-slate-500">
                            {v.voyageIn} / {v.voyageOut}
                          </div>
                        </td>
                        <td className="px-4 py-3.5 font-semibold text-slate-800">{v.carrier}</td>
                        <td className="px-4 py-3.5 text-slate-700">{v.berth}</td>
                        <td className="px-4 py-3.5 text-slate-700 font-medium">
                          {new Date(v.eta).toLocaleString("vi-VN", {
                            hour: "2-digit",
                            minute: "2-digit",
                            day: "2-digit",
                            month: "2-digit",
                          })}
                        </td>
                        <td className="px-4 py-3.5 text-slate-700 font-medium">
                          {new Date(v.etd).toLocaleString("vi-VN", {
                            hour: "2-digit",
                            minute: "2-digit",
                            day: "2-digit",
                            month: "2-digit",
                          })}
                        </td>
                        <td className="px-4 py-3.5 font-bold text-rose-600">
                          {v.closingTime
                            ? new Date(v.closingTime).toLocaleString("vi-VN", {
                                hour: "2-digit",
                                minute: "2-digit",
                                day: "2-digit",
                                month: "2-digit",
                              })
                            : "-"}
                        </td>
                        <td className="px-4 py-3.5 text-right">{getVesselStatusBadge(v.status)}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Tab 3: Dynamic Portals Gateway */}
        {activeTab === "portals" && (
          <div className="p-6 sm:p-8 space-y-4">
            <div>
              <h3 className="text-base sm:text-lg font-bold text-slate-900">
                {lang === "vi" ? "Cổng Kết Nối Hệ Thống Điện Tử Cảng SP-ITC" : "SP-ITC Digital Systems & Portals"}
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                {lang === "vi"
                  ? "Truy cập trực tiếp các hệ sinh thái phần mềm e-Port, SmartHub, Hải quan và Hóa đơn điện tử."
                  : "Direct 1-click access to e-Port, SmartHub, Customs and e-Invoice gateways."}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 pt-2">
              {portals.map((p) => (
                <a
                  key={p.id}
                  href={p.url}
                  target="_blank"
                  rel="noreferrer"
                  className="group p-5 rounded-2xl border border-slate-200 bg-white hover:border-cyan-500 hover:shadow-md transition-all flex flex-col justify-between"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="w-10 h-10 rounded-xl bg-slate-100 group-hover:bg-cyan-50 flex items-center justify-center transition-colors">
                        {getPortalIcon(p.icon)}
                      </div>
                      <ExternalLink className="w-4 h-4 text-slate-400 group-hover:text-cyan-600 transition-colors" />
                    </div>
                    <div>
                      <h4 className="font-bold text-slate-900 text-sm group-hover:text-cyan-600 transition-colors">
                        {lang === "vi" ? p.nameVi : p.nameEn}
                      </h4>
                      <p className="text-xs text-slate-500 mt-1 line-clamp-2">
                        {lang === "vi" ? p.descriptionVi : p.descriptionEn || p.descriptionVi}
                      </p>
                    </div>
                  </div>
                  <div className="pt-3 border-t border-slate-100 mt-4 flex items-center justify-between text-xs font-bold text-cyan-700">
                    <span>{lang === "vi" ? "Truy cập cổng ngay" : "Access Portal"}</span>
                    <ArrowRight className="w-3.5 h-3.5 transform group-hover:translate-x-1 transition-transform" />
                  </div>
                </a>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
