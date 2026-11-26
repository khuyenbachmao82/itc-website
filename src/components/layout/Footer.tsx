import Link from "next/link";
import Image from "next/image";
import { Phone, Mail, MapPin, ShieldCheck, ExternalLink, Building2 } from "lucide-react";
import { dictionaries, Lang } from "@/lib/dictionaries";

export interface FooterCompanyInfo {
  portNameVi?: string;
  portNameEn?: string;
  portCode?: string;
  hotline?: string;
  email?: string;
  phone?: string;
  addressVi?: string;
  addressEn?: string;
  ePortUrl?: string;
  smarthubUrl?: string;
}

export interface DepartmentContactItem {
  id: string;
  company: string;
  departmentVi: string;
  departmentEn: string;
  phone: string;
  email: string;
}

export default function Footer({
  lang,
  companyInfo,
  contacts,
}: {
  lang: Lang;
  companyInfo?: FooterCompanyInfo;
  contacts?: DepartmentContactItem[];
}) {
  const t = dictionaries[lang];

  const address =
    lang === "vi"
      ? companyInfo?.addressVi || t.footer.headquarters
      : companyInfo?.addressEn || companyInfo?.addressVi || t.footer.headquarters;
  const hotline = companyInfo?.hotline || t.footer.hotline;
  const email = companyInfo?.email || "cs@itccorp.com.vn";
  const portCode = companyInfo?.portCode || "VNSPITC";
  const ePortUrl = companyInfo?.ePortUrl || "http://tracking.sp-itc.com.vn/";
  const smarthubUrl = companyInfo?.smarthubUrl || "https://vsl.vn/";

  return (
    <footer id="contacts" className="bg-slate-950 text-slate-300 pt-16 pb-8 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 pb-12 border-b border-slate-800">
          {/* Col 1: About */}
          <div className="space-y-4">
            <div className="relative w-40 h-12 bg-white/10 p-2 rounded-lg">
              <Image
                src="/images/itc/logo.png"
                alt="ITC Corp Logo"
                fill
                className="object-contain"
              />
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              {t.footer.aboutITC}
            </p>
            <div className="pt-2 text-xs font-semibold text-amber-400 flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4" />
              <span>UN/LOCODE: {portCode}</span>
            </div>
          </div>

          {/* Col 2: Quick Links */}
          <div className="space-y-3">
            <h4 className="text-white font-bold text-sm tracking-wider uppercase border-l-2 border-cyan-500 pl-2.5">
              {lang === "vi" ? "Dịch vụ Cốt lõi" : "Core Services"}
            </h4>
            <ul className="text-xs space-y-2 text-slate-400">
              <li>• {lang === "vi" ? "Xếp dỡ Cảng Container SP-ITC" : "SP-ITC Container Handling"}</li>
              <li>• {lang === "vi" ? "Đội tàu Vận tải Biển Hàng rời" : "Bulk Sea Transportation"}</li>
              <li>• {lang === "vi" ? "Tuyến Sà lan ĐBSCL & Cái Mép" : "Inland Waterway & Barge Transit"}</li>
              <li>• {lang === "vi" ? "Kho CFS & Ngoại quan" : "CFS & Bonded Warehousing"}</li>
              <li>• {lang === "vi" ? "Dịch vụ Bến phao ITC" : "ITC Mooring Buoy Services"}</li>
            </ul>
          </div>

          {/* Col 3: Portals & External Systems */}
          <div className="space-y-3">
            <h4 className="text-white font-bold text-sm tracking-wider uppercase border-l-2 border-cyan-500 pl-2.5">
              {lang === "vi" ? "Hệ thống Số Hóa" : "Digital Portals"}
            </h4>
            <ul className="text-xs space-y-2 text-slate-400">
              <li>
                <a
                  href={ePortUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-cyan-400 flex items-center gap-1 transition-colors"
                >
                  <span>{lang === "vi" ? "Tra cứu Container trực tuyến (e-Port)" : "Online Container Tracking"}</span>
                  <ExternalLink className="w-3 h-3 text-cyan-400" />
                </a>
              </li>
              <li>
                <a
                  href={smarthubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-cyan-400 flex items-center gap-1 transition-colors"
                >
                  <span>{lang === "vi" ? "Cổng dịch vụ SmartHub Logistics" : "SmartHub Logistics Portal"}</span>
                  <ExternalLink className="w-3 h-3 text-cyan-400" />
                </a>
              </li>
              <li>
                <a
                  href="https://tongcuc.customs.gov.vn/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-cyan-400 flex items-center gap-1 transition-colors"
                >
                  <span>{lang === "vi" ? "Hải quan Giám sát Tự động" : "Automated Customs Clearance"}</span>
                  <ExternalLink className="w-3 h-3 text-cyan-400" />
                </a>
              </li>
            </ul>
          </div>

          {/* Col 4: Contact */}
          <div className="space-y-3">
            <h4 className="text-white font-bold text-sm tracking-wider uppercase border-l-2 border-cyan-500 pl-2.5">
              {lang === "vi" ? "Thông tin Liên hệ" : "Contact Information"}
            </h4>
            <div className="text-xs text-slate-400 space-y-2.5">
              <div className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
                <span>{address}</span>
              </div>
              <div className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-cyan-400 shrink-0" />
                <a href={`tel:${hotline.replace(/[^0-9+]/g, "")}`} className="font-semibold text-white hover:text-cyan-400 transition-colors">
                  {hotline}
                </a>
              </div>
              <div className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-cyan-400 shrink-0" />
                <a href={`mailto:${email}`} className="hover:text-cyan-400 transition-colors">
                  {email}
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Department Directory strip if available */}
        {contacts && contacts.length > 0 && (
          <div className="py-6 border-b border-slate-800 text-xs">
            <div className="text-cyan-400 font-bold uppercase tracking-wider mb-3 flex items-center gap-1.5">
              <Building2 className="w-4 h-4" />
              <span>{lang === "vi" ? "Đường dây nóng các Phòng ban Chức năng" : "Department Contacts"}</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-slate-400">
              {contacts.map((c) => (
                <div key={c.id} className="p-2.5 rounded-lg bg-slate-900/60 border border-slate-800">
                  <div className="font-bold text-slate-200">
                    {lang === "vi" ? c.departmentVi : c.departmentEn}
                  </div>
                  <div className="text-cyan-400 font-semibold mt-1">SĐT: {c.phone}</div>
                  <div className="text-slate-500 text-[11px] truncate">{c.email}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Copyright */}
        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-2">
          <div>{t.footer.copyright}</div>
          <div className="text-[11px] text-slate-600">SP-ITC Terminal Operating System &amp; Logistics Gateway</div>
        </div>
      </div>
    </footer>
  );
}
