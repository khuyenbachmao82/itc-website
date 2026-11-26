import { cookies } from "next/headers";
import { cacheLife, cacheTag } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/auth";

export const PREVIEW_COOKIE_NAME = "itc_preview_mode";

export async function isPreviewActive(): Promise<boolean> {
  const cookieStore = await cookies();
  const hasPreviewCookie = cookieStore.get(PREVIEW_COOKIE_NAME)?.value === "1";
  if (!hasPreviewCookie) return false;
  const session = await getAdminSession();
  return session !== null;
}

export async function getCachedLiveSiteData() {
  "use cache";
  cacheTag("site-data");
  cacheLife("hours");

  const [banners, services, setting, departmentContacts, portals, vessels] =
    await Promise.all([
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

  let companyInfo: Record<string, string> | null = null;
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

  return {
    banners,
    services,
    companyInfo,
    departmentContacts,
    portals,
    vessels: serializedVessels,
    draftSections: [] as string[],
  };
}

export async function getSiteData(isPreview: boolean) {
  if (!isPreview) {
    return getCachedLiveSiteData();
  }

  const [bannersRaw, servicesRaw, setting, departmentContactsRaw, portalsRaw, vessels, drafts] =
    await Promise.all([
      prisma.banner.findMany({ orderBy: { orderNumber: "asc" } }),
      prisma.service.findMany({ orderBy: { orderNumber: "asc" } }),
      prisma.setting.findUnique({ where: { key: "company_info" } }),
      prisma.departmentContact.findMany({ orderBy: { orderNumber: "asc" } }),
      prisma.portal.findMany({ orderBy: { orderNumber: "asc" } }),
      prisma.vesselSchedule.findMany({
        orderBy: { eta: "asc" },
        take: 8,
      }),
      prisma.contentDraft.findMany(),
    ]);

  let companyInfo: Record<string, string> | null = null;
  if (setting?.value) {
    try {
      companyInfo = JSON.parse(setting.value);
    } catch {
      companyInfo = null;
    }
  }

  let banners = bannersRaw.filter((b) => b.isActive);
  let services = servicesRaw.filter((s) => s.isFeatured);
  let departmentContacts = departmentContactsRaw;
  let portals = portalsRaw.filter((p) => p.isActive);
  const draftSections: string[] = [];

  for (const d of drafts) {
    draftSections.push(d.section);
    try {
      const parsed = JSON.parse(d.payload);
      if (d.section === "company_info" && parsed) {
        companyInfo = { ...(companyInfo || {}), ...parsed };
      } else if (d.section === "banners" && Array.isArray(parsed)) {
        banners = parsed.filter((b) => b.isActive);
      } else if (d.section === "services" && Array.isArray(parsed)) {
        services = parsed.filter((s) => s.isFeatured);
      } else if (d.section === "contacts" && Array.isArray(parsed)) {
        departmentContacts = parsed;
      } else if (d.section === "portals" && Array.isArray(parsed)) {
        portals = parsed.filter((p) => p.isActive);
      }
    } catch (err) {
      console.warn(`[DraftLoader] Failed to parse draft ${d.section}:`, err);
    }
  }

  const serializedVessels = vessels.map((v) => ({
    ...v,
    eta: v.eta.toISOString(),
    etd: v.etd.toISOString(),
    closingTime: v.closingTime ? v.closingTime.toISOString() : null,
  }));

  return {
    banners,
    services,
    companyInfo,
    departmentContacts,
    portals,
    vessels: serializedVessels,
    draftSections,
  };
}
