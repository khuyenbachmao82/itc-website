import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Cảng Container Quốc tế SP-ITC | ITC Corp",
  description:
    "Cảng Container Quốc tế SP-ITC (UN/LOCODE: VNSPITC) - Cửa ngõ xuất nhập khẩu hàng container và hàng rời trọng điểm tại TP. Thủ Đức, TP. Hồ Chí Minh.",
  keywords: [
    "SP-ITC",
    "Cảng SP-ITC",
    "ITC Corp",
    "Cảng Container Quốc tế",
    "VNSPITC",
    "e-Port SP-ITC",
    "Logistics TP.HCM",
    "Thủ Đức",
    "Kho CFS",
    "Bến phao",
    "Sà lan Cái Mép",
  ],
  openGraph: {
    title: "Cảng Container Quốc tế SP-ITC | ITC Corp",
    description:
      "Cảng container hiện đại với năng lực xếp dỡ tàu 50.000 DWT, công suất 2.000.000 TEUs, dịch vụ 24/7 kết nối vùng kinh tế trọng điểm phía Nam.",
    siteName: "SP-ITC International Container Terminal",
    locale: "vi_VN",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="vi"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
