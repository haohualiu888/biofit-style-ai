import { SiteHeader } from "@/components/SiteHeader";
import { ReportView } from "@/components/report/ReportView";

export default function ReportPage() {
  return (
    <>
      <SiteHeader />
      <main className="bg-slate-50">
        <div className="mx-auto max-w-6xl px-4 py-8 md:py-12">
          <ReportView />
        </div>
      </main>
    </>
  );
}
