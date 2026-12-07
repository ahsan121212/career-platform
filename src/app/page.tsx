import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { HeroSection } from "@/components/home/HeroSection";
import { TrustSection } from "@/components/home/TrustSection";
import { FeaturesSection } from "@/components/home/FeaturesSection";
import { HowItWorksSection } from "@/components/home/HowItWorksSection";
import { PricingSection } from "@/components/home/PricingSection";
import { CtaSection } from "@/components/home/CtaSection";

export default function Home() {
  return (
    <div className="min-h-screen flex flex-col bg-white text-slate-900 selection:bg-blue-100 selection:text-blue-900">
      {/* Section A: Navigation */}
      <Navbar />

      <main className="flex-1">
        {/* Section B: Hero Section */}
        <HeroSection />

        {/* Section C: Trust / Value Proposition Section */}
        <TrustSection />

        {/* Section D: Features Section */}
        <FeaturesSection />

        {/* Section E: How It Works */}
        <HowItWorksSection />

        {/* Section F: Pricing Section */}
        <PricingSection />

        {/* Section G: Final CTA */}
        <CtaSection />
      </main>

      {/* Section H: Footer */}
      <Footer />
    </div>
  );
}
