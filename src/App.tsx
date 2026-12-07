import { PilahYukProvider } from "./context/PilahYukContext";
import { classifyImage } from "./domain/pilahYuk";
import { ClassifierSection } from "./components/ClassifierSection";
import { GameSection } from "./components/GameSection";
import {
  FactsSection,
  FaqSection,
  HeroSection,
  HowItWorksSection,
  SiteFooter,
  SiteHeader,
  TipsSection,
  WasteTypesSection,
} from "./components/PageSections";
import { ResultDialog } from "./components/ResultDialog";

export { classifyImage };

export default function App() {
  return (
    <PilahYukProvider>
      <div className="overflow-x-hidden bg-[#faf8f0] font-sans text-[#394126] selection:bg-[#d5dfb8]">
        <SiteHeader />
        <main>
          <HeroSection />
          <HowItWorksSection />
          <ClassifierSection />
          <GameSection />
          <WasteTypesSection />
          <FactsSection />
          <TipsSection />
          <FaqSection />
        </main>
        <SiteFooter />
        <ResultDialog />
      </div>
    </PilahYukProvider>
  );
}
