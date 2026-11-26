import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import ContentManager from "@/components/admin/ContentManager";

export const instant = false;

export default async function AdminContentPage() {
  const session = await getAdminSession();
  if (!session) {
    redirect("/admin/login");
  }

  const [servicesRaw, bannersRaw, setting, aiKnowledge, posts, departmentContactsRaw, portalsRaw, drafts] =
    await Promise.all([
      prisma.service.findMany({ orderBy: { orderNumber: "asc" } }),
      prisma.banner.findMany({ orderBy: { orderNumber: "asc" } }),
      prisma.setting.findUnique({ where: { key: "company_info" } }),
      prisma.aiKnowledge.findMany({ orderBy: { createdAt: "desc" } }),
      prisma.post.findMany({
        orderBy: { publishedAt: "desc" },
        select: { id: true, titleVi: true, type: true, isPublished: true, aiAllowed: true },
      }),
      prisma.departmentContact.findMany({ orderBy: { orderNumber: "asc" } }),
      prisma.portal.findMany({ orderBy: { orderNumber: "asc" } }),
      prisma.contentDraft.findMany(),
    ]);

  let companyInfo = {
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
  };

  if (setting?.value) {
    try {
      companyInfo = { ...companyInfo, ...JSON.parse(setting.value) };
    } catch {
      // keep default
    }
  }

  let services = servicesRaw;
  let banners = bannersRaw;
  let departmentContacts = departmentContactsRaw;
  let portals = portalsRaw;
  const draftSections: string[] = [];

  for (const d of drafts) {
    draftSections.push(d.section);
    try {
      const parsed = JSON.parse(d.payload);
      if (d.section === "company_info" && parsed) {
        companyInfo = { ...companyInfo, ...parsed };
      } else if (d.section === "banners" && Array.isArray(parsed)) {
        banners = parsed;
      } else if (d.section === "services" && Array.isArray(parsed)) {
        services = parsed;
      } else if (d.section === "contacts" && Array.isArray(parsed)) {
        departmentContacts = parsed;
      } else if (d.section === "portals" && Array.isArray(parsed)) {
        portals = parsed;
      }
    } catch {
      // ignore invalid draft JSON
    }
  }

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      <ContentManager
        initialCompanyInfo={companyInfo}
        initialServices={services}
        initialBanners={banners}
        initialDepartmentContacts={departmentContacts}
        initialAiKnowledge={aiKnowledge}
        initialPosts={posts}
        initialPortals={portals}
        initialDraftSections={draftSections}
      />
    </main>
  );
}
