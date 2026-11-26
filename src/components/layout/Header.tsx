"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Phone, Mail, Globe, Menu, X, ExternalLink, ShieldCheck } from "lucide-react";
import { dictionaries, Lang } from "@/lib/dictionaries";

export interface HeaderCompanyInfo {
  hotline?: string;
  email?: string;
  portCode?: string;
  ePortUrl?: string;
}

export default function Header({
  lang,
  setLang,
  companyInfo,
}: {
  lang: Lang;
  setLang: (l: Lang) => void;
  companyInfo?: HeaderCompanyInfo;
}) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const t = dictionaries[lang];

  const hotlineText = companyInfo?.hotline ? `Hotline: ${companyInfo.hotline}` : t.topbar.hotline;
  const emailText = companyInfo?.email || t.topbar.email;
  const portCodeText = companyInfo?.portCode ? `UN/LOCODE: ${companyInfo.portCode}` : t.topbar.portCode;
  const ePortLink = companyInfo?.ePortUrl || "http://tracking.sp-itc.com.vn/";

  return (
    <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-md shadow-sm border-b border-slate-100">
      {/* Top Bar */}
      <div className="bg-slate-900 text-slate-300 text-xs py-2 px-4 sm:px-8 border-b border-slate-800">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center space-x-6">
            <span className="flex items-center gap-1.5 font-medium text-amber-400">
              <ShieldCheck className="w-3.5 h-3.5" />
              {portCodeText}
            </span>
            <a href={`tel:${companyInfo?.hotline || "0944685050"}`} className="hidden sm:flex items-center gap-1.5 hover:text-cyan-400 transition-colors">
              <Phone className="w-3 h-3 text-cyan-400" />
              {hotlineText}
            </a>
            <a href={`mailto:${emailText}`} className="hidden md:flex items-center gap-1.5 hover:text-cyan-400 transition-colors">
              <Mail className="w-3 h-3 text-cyan-400" />
              {emailText}
            </a>
          </div>

          <div className="flex items-center space-x-4">
            {/* External e-Services Quick Links */}
            <a
              href={ePortLink}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden lg:flex items-center gap-1 text-cyan-400 hover:text-cyan-300 font-semibold"
            >
              <span>{t.nav.eport}</span>
              <ExternalLink className="w-3 h-3" />
            </a>

            {/* Language Switcher */}
            <div className="flex items-center space-x-1.5 bg-slate-800 px-2 py-0.5 rounded-full border border-slate-700">
              <Globe className="w-3 h-3 text-slate-400" />
              <button
                onClick={() => setLang("vi")}
                className={`px-1.5 py-0.5 rounded text-[11px] font-bold cursor-pointer ${
                  lang === "vi" ? "bg-cyan-600 text-white" : "text-slate-400 hover:text-white"
                }`}
              >
                VI
              </button>
              <button
                onClick={() => setLang("en")}
                className={`px-1.5 py-0.5 rounded text-[11px] font-bold cursor-pointer ${
                  lang === "en" ? "bg-cyan-600 text-white" : "text-slate-400 hover:text-white"
                }`}
              >
                EN
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Navbar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-8 py-3.5 flex items-center justify-between">
        {/* Brand Logo */}
        <Link href="/" className="flex items-center gap-3">
          <div className="relative w-36 h-11">
            <Image
              src="/images/itc/logo.png"
              alt="ITC Corp & SP-ITC Logo"
              fill
              className="object-contain"
              priority
            />
          </div>
          <div className="hidden sm:block border-l border-slate-300 pl-3">
            <div className="font-extrabold text-sm text-slate-900 tracking-wider">CẢNG CONTAINER QUỐC TẾ SP-ITC</div>
            <div className="text-[10px] text-slate-500 font-medium">ITC CORP MARITIME &amp; LOGISTICS</div>
          </div>
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center space-x-6 text-sm font-semibold text-slate-700">
          <a href="#home" className="hover:text-cyan-600 transition-colors">
            {t.nav.home}
          </a>
          <a href="#about" className="hover:text-cyan-600 transition-colors">
            {t.nav.about}
          </a>
          <a href="#services" className="hover:text-cyan-600 transition-colors">
            {t.nav.services}
          </a>
          <a href="#portals" className="hover:text-cyan-600 transition-colors">
            {t.nav.facilities}
          </a>
          <a href="#news" className="hover:text-cyan-600 transition-colors">
            {lang === "vi" ? "Tin tức" : "News"}
          </a>
          <a href="#contacts" className="hover:text-cyan-600 transition-colors">
            {t.nav.contact}
          </a>
          <a
            href="#feedback"
            className="bg-cyan-600 hover:bg-cyan-700 text-white px-4 py-2 rounded-lg font-bold shadow-sm transition-all flex items-center gap-1.5"
          >
            <span>{t.nav.feedback}</span>
          </a>
        </nav>

        {/* Mobile menu button */}
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="md:hidden p-2 rounded-lg text-slate-700 hover:bg-slate-100 cursor-pointer"
          aria-label="Toggle Menu"
        >
          {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-slate-200 bg-white px-6 py-4 space-y-3 font-semibold text-slate-800 shadow-xl">
          <a
            href="#home"
            onClick={() => setMobileMenuOpen(false)}
            className="block py-2 hover:text-cyan-600"
          >
            {t.nav.home}
          </a>
          <a
            href="#about"
            onClick={() => setMobileMenuOpen(false)}
            className="block py-2 hover:text-cyan-600"
          >
            {t.nav.about}
          </a>
          <a
            href="#services"
            onClick={() => setMobileMenuOpen(false)}
            className="block py-2 hover:text-cyan-600"
          >
            {t.nav.services}
          </a>
          <a
            href="#portals"
            onClick={() => setMobileMenuOpen(false)}
            className="block py-2 hover:text-cyan-600"
          >
            {t.nav.facilities}
          </a>
          <a
            href="#news"
            onClick={() => setMobileMenuOpen(false)}
            className="block py-2 hover:text-cyan-600"
          >
            {lang === "vi" ? "Tin tức" : "News"}
          </a>
          <a
            href="#contacts"
            onClick={() => setMobileMenuOpen(false)}
            className="block py-2 hover:text-cyan-600"
          >
            {t.nav.contact}
          </a>
          <a
            href={ePortLink}
            target="_blank"
            rel="noopener noreferrer"
            className="block py-2 text-cyan-600 font-bold"
          >
            {t.nav.eport} ↗
          </a>
          <a
            href="#feedback"
            onClick={() => setMobileMenuOpen(false)}
            className="block text-center bg-cyan-600 text-white py-2.5 rounded-lg font-bold mt-2"
          >
            {t.nav.feedback}
          </a>
        </div>
      )}
    </header>
  );
}
