import HomeView from "@/components/home/HomeView";
import PreviewBanner from "@/components/shared/PreviewBanner";
import { getSiteData, isPreviewActive } from "@/lib/draftLoader";

export const instant = false;

export default async function HomePage() {
  const isPreview = await isPreviewActive();
  const {
    banners,
    services,
    companyInfo,
    departmentContacts,
    portals,
    vessels,
    draftSections,
  } = await getSiteData(isPreview);

  return (
    <>
      {isPreview && <PreviewBanner draftSections={draftSections} />}
      <HomeView
        initialBanners={banners}
        initialServices={services}
        companyInfo={companyInfo}
        departmentContacts={departmentContacts}
        initialPortals={portals}
        initialVessels={vessels}
      />
    </>
  );
}
