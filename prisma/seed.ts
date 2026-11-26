import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding database with ITC Corp & SP-ITC initial data...");

  // 1. Settings
  const settings = [
    {
      key: "company_info",
      value: JSON.stringify({
        companyNameVi: "Công ty Cổ phần Vận tải và Thương mại Quốc tế (ITC Corp)",
        companyNameEn: "International Transportation & Trading Joint Stock Company (ITC Corp)",
        portNameVi: "Cảng Container Quốc tế SP-ITC",
        portNameEn: "SP-ITC International Container Terminal",
        portCode: "VNSPITC",
        hotline: "(+84) 944 685 050",
        phone: "(+84 28) 3731 5066",
        email: "cs@itccorp.com.vn",
        addressVi: "Đường 990 (Đặng Thanh Hiếu), P. Phú Hữu, TP. Thủ Đức, TP. Hồ Chí Minh",
        addressEn: "990 St. (Dang Thanh Hieu), Phu Huu Ward, Thu Duc City, HCMC, Vietnam",
        ePortUrl: "http://tracking.sp-itc.com.vn/",
        smarthubUrl: "https://vsl.vn/",
      }),
    },
  ];

  for (const s of settings) {
    await prisma.setting.upsert({
      where: { key: s.key },
      update: { value: s.value },
      create: s,
    });
  }

  // 2. Banners
  const banners = [
    {
      titleVi: "Cảng Container Quốc tế SP-ITC",
      titleEn: "SP-ITC International Container Terminal",
      subTitleVi: "Cửa ngõ kết nối giao thương hàng hải hàng đầu khu vực TP.HCM",
      subTitleEn: "Premier gateway for maritime logistics & container transport in Southern Vietnam",
      imageUrl: "/images/itc/cang.jpg",
      linkUrl: "/services",
      orderNumber: 1,
    },
    {
      titleVi: "Năng lực Vận tải biển & Đội tàu Hùng hậu",
      titleEn: "Comprehensive Fleet & Sea Freight Solutions",
      subTitleVi: "Giải pháp vận chuyển hàng rời, clinker, than, thạch cao nội địa & quốc tế",
      subTitleEn: "Bulk cargo, clinker, coal, and gypsum transport with heavy tonnage vessels",
      imageUrl: "/images/itc/Doi-tau.jpg",
      linkUrl: "/services",
      orderNumber: 2,
    },
    {
      titleVi: "Đội sà lan & Vận tải Thủy nội địa",
      titleEn: "Inland Waterway & Barge Connectivity",
      subTitleVi: "Kết nối thông suốt giữa các ICD, Cát Lái, Cái Mép và Đồng Bằng Sông Cửu Long",
      subTitleEn: "Seamless transit between ICDs, Cat Lai, Cai Mep and the Mekong Delta",
      imageUrl: "/images/itc/salan1.jpg",
      linkUrl: "/services",
      orderNumber: 3,
    },
  ];

  for (const b of banners) {
    await prisma.banner.create({ data: b });
  }

  // 3. Core Services
  const services = [
    {
      slug: "port-terminal-services",
      titleVi: "Dịch vụ Khai thác Cảng Container",
      titleEn: "Container Terminal Operations",
      excerptVi: "Xếp dỡ tàu container biển, dịch vụ bãi container (CY), bến phao và giao nhận nhanh chóng 24/7.",
      excerptEn: "Stevedoring, Container Yard (CY) storage, mooring buoys, and 24/7 express gate operations.",
      contentVi: "Cảng SP-ITC với chiều dài cầu bến chính hiện đại, mớn nước sâu và hệ thống cẩu giàn bờ STS thế hệ mới, đáp ứng tải trọng tiếp nhận các tàu biển container trọng tải lớn. Chúng tôi cung cấp dịch vụ xếp dỡ tàu, sà lan, bãi container CY chuyên nghiệp, kiểm hóa và thủ tục hải quan điện tử nhanh chóng.",
      contentEn: "SP-ITC terminal features modern berths, deep draft, and STS gantry cranes to accommodate high-tonnage container vessels. We provide stevedoring, CY storage, reefer monitoring, and automated customs clearance.",
      icon: "Ship",
      thumbnailUrl: "/images/itc/cang.jpg",
      orderNumber: 1,
    },
    {
      slug: "sea-transportation",
      titleVi: "Vận tải Biển Quốc tế & Nội địa",
      titleEn: "Domestic & International Shipping",
      excerptVi: "Đội tàu vận tải hàng rời chuyên dụng phục vụ các mặt hàng công nghiệp nặng: than, xi măng, thạch cao, quặng sắt.",
      excerptEn: "Specialized bulk carrier fleet servicing heavy industrial commodities: coal, cement, gypsum, and ores.",
      contentVi: "ITC tự hào sở hữu đội tàu vận tải biển tải trọng từ 20.000 đến trên 50.000 DWT, hoạt động trên các tuyến hàng hải nội địa Bắc - Nam và khu vực Đông Nam Á, Đông Bắc Á.",
      contentEn: "ITC operates modern bulk carriers ranging from 20,000 to over 50,000 DWT, serving domestic North-South maritime routes as well as Southeast and Northeast Asian ports.",
      icon: "Anchor",
      thumbnailUrl: "/images/itc/Doi-tau.jpg",
      orderNumber: 2,
    },
    {
      slug: "barge-inland-waterway",
      titleVi: "Vận tải Thủy Nội địa & Đội Sà Lan",
      titleEn: "Inland Waterway & Barge Transit",
      excerptVi: "Mạng lưới sà lan công suất lớn kết nối Cảng SP-ITC với cụm cảng nước sâu Cái Mép và ĐBSCL.",
      excerptEn: "High-capacity barge network connecting SP-ITC with Cai Mep deep-water terminals and the Mekong Delta.",
      contentVi: "Giải pháp vận chuyển bằng đường thủy nội địa giúp tiết kiệm chi phí nhiên liệu, giảm áp lực hạ tầng đường bộ và thân thiện với môi trường, đảm bảo thời gian luân chuyển container chính xác theo lịch trình tàu mẹ.",
      contentEn: "Inland waterway transport offers cost-effectiveness, green logistics, and punctual container transshipment aligned with mother vessel sailing schedules.",
      icon: "Layers",
      thumbnailUrl: "/images/itc/salan1.jpg",
      orderNumber: 3,
    },
    {
      slug: "warehouse-cfs-logistics",
      titleVi: "Kho CFS & Giải pháp Kho vận Logistics",
      titleEn: "CFS Warehousing & Integrated Logistics",
      excerptVi: "Hệ thống kho CFS, kho ngoại quan tiêu chuẩn cao, dịch vụ đóng ghép hàng, lưu bãi và phân phối hàng hóa.",
      excerptEn: "High-standard CFS and bonded warehouses, cargo consolidation/de-consolidation, and distribution.",
      contentVi: "Cung cấp diện tích kho bãi rộng rãi, trang bị hệ thống phòng cháy chữa cháy tự động, camera an ninh 24/7 và phần mềm quản lý kho WMS hiện đại.",
      contentEn: "Spacious warehousing infrastructure with certified fire protection, 24/7 CCTV, and cutting-edge WMS software.",
      icon: "Warehouse",
      thumbnailUrl: "/images/itc/kho-bai-1.jpg",
      orderNumber: 4,
    },
  ];

  for (const s of services) {
    await prisma.service.create({ data: s });
  }

  // 4. Department Contacts (Danh bạ phòng ban)
  const contacts = [
    {
      company: "SP_ITC",
      departmentVi: "Trung tâm Chăm sóc Khách hàng (24/7)",
      departmentEn: "Customer Care Center (24/7)",
      phone: "(+84) 944 685 050",
      email: "cs@itccorp.com.vn",
      location: "Cổng kiểm soát Cảng SP-ITC",
      orderNumber: 1,
    },
    {
      company: "SP_ITC",
      departmentVi: "Phòng Thương vụ & Khai thác Cảng",
      departmentEn: "Commercial & Port Operations Dept.",
      phone: "(+84 28) 3731 5066 - Ext: 102",
      email: "commercial@itccorp.com.vn",
      location: "Tòa nhà Điều hành Cảng",
      orderNumber: 2,
    },
    {
      company: "SP_ITC",
      departmentVi: "Phòng Kế hoạch & Điều hành Cầu bến",
      departmentEn: "Berth Planning & Operations",
      phone: "(+84 28) 3731 5066 - Ext: 105",
      email: "planner@itccorp.com.vn",
      location: "Tòa nhà Điều hành Cảng",
      orderNumber: 3,
    },
    {
      company: "ITC_CORP",
      departmentVi: "Phòng Vận tải Biển & Cho thuê Tàu",
      departmentEn: "Shipping & Chartering Dept.",
      phone: "(+84 28) 3822 5588",
      email: "shipping@itccorp.com.vn",
      location: "Văn phòng Trụ sở ITC Corp",
      orderNumber: 4,
    },
  ];

  for (const c of contacts) {
    await prisma.departmentContact.create({ data: c });
  }

  console.log("Seeding completed successfully!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
