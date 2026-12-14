"use client";

import { CategoryShowcase } from "@/components/landing/categories/CategoryShowcase";
import { FooterSection } from "@/components/landing/footer/FooterSection";
import { Hero } from "@/components/landing/hero/Hero";
import { LiveShowcaseGrid } from "@/components/landing/hero/LiveGalleryTiles";
import { McpCliSection } from "@/components/landing/mcp-cli/McpCliSection";
import { Navbar } from "@/components/landing/navbar/Navbar";
import { PricingSection } from "@/components/landing/pricing/PricingSection";
import { PageRailFrame } from "@/components/layout/PageRailFrame";
import { SpotlightModal } from "@/components/ui/SpotlightModal";

export function LandingShell() {
  return (
    <PageRailFrame>
      <Navbar />
      <main className="flex-1">
        <Hero />
        <CategoryShowcase />
        <LiveShowcaseGrid />
        <McpCliSection />
        <PricingSection />
      </main>
      <FooterSection />
      <SpotlightModal />
    </PageRailFrame>
  );
}
