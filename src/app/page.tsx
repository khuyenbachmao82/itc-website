import { prisma } from "@/lib/prisma";
import HomeView from "@/components/home/HomeView";

export const instant = false;

export default async function HomePage() {
  const [banners, services, setting, departmentContacts, portals, vessels] = await Promise.all([
    prisma.banner.findMany({
      where: { isActive: true },
      orderBy: { orderNumber: "asc" },
    }),
    prisma.service.findMany({
      where: { isFeatured: true },
      orderBy: { orderNumber: "asc" },
    }),
    prisma.setting.findUnique({ where: { key: "company_info" } }),
    prisma.departmentContact.findMany({ orderBy: { orderNumber: "asc" } }),
    prisma.portal.findMany({
      where: { isActive: true },
      orderBy: { orderNumber: "asc" },
    }),
    prisma.vesselSchedule.findMany({
      orderBy: { eta: "asc" },
      take: 8,
    }),
  ]);

  let companyInfo = null;
  if (setting?.value) {
    try {
      companyInfo = JSON.parse(setting.value);
    } catch {
      companyInfo = null;
    }
  }

  const serializedVessels = vessels.map((v) => ({
    ...v,
    eta: v.eta.toISOString(),
    etd: v.etd.toISOString(),
    closingTime: v.closingTime ? v.closingTime.toISOString() : null,
  }));

  return (
    <HomeView
      initialBanners={banners}
      initialServices={services}
      companyInfo={companyInfo}
      departmentContacts={departmentContacts}
      initialPortals={portals}
      initialVessels={serializedVessels}
    />
  );
}
