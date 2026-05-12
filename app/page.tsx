import { SiteHeader } from "@/components/SiteHeader";
import { FeatureCards } from "@/components/home/FeatureCards";
import { Hero } from "@/components/home/Hero";
import { TargetUsers } from "@/components/home/TargetUsers";

export default function HomePage() {
  return (
    <>
      <SiteHeader />
      <main>
        <Hero />
        <FeatureCards />
        <TargetUsers />
      </main>
    </>
  );
}
