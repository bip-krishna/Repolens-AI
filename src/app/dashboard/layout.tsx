import { SiteFooter, SiteHeader } from "@/components/SiteChrome";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="workspace">
      <SiteHeader workspace />
      <main id="main" className="frame workspace-content">{children}</main>
      <SiteFooter />
    </div>
  );
}
