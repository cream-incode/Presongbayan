import { createFileRoute } from "@tanstack/react-router";
import Hero from "@/components/home/Hero";
import ReliabilitySection from "@/components/home/ReliabilitySection";
import FeaturesSection from "@/components/home/FeaturesSection";
import HowItWorks from "@/components/home/HowItWorks";
import ComparePreview from "@/components/home/ComparePreview";
import PlanningPreview from "@/components/home/PlanningPreview";
import MealPreview from "@/components/home/MealPreview";
import VendorSection from "@/components/home/VendorSection";
import FinalCta from "@/components/home/FinalCta";

export const Route = createFileRoute("/_site/")({
  head: () => ({
    meta: [
      { title: "PresyongBayan — Make Every Peso Count" },
      {
        name: "description",
        content:
          "Compare local Philippine market prices, check how reliable each price is, and plan your shopping and meals with confidence.",
      },
    ],
  }),
  component: HomePage,
});

function HomePage() {
  return (
    <>
      <Hero />
      <ReliabilitySection />
      <FeaturesSection />
      <HowItWorks />
      <ComparePreview />
      <PlanningPreview />
      <MealPreview />
      <VendorSection />
      <FinalCta />
    </>
  );
}