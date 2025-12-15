import { SignUpModalProvider } from "@/contexts/SignUpModalContext";
import Navbar from "@/components/Navbar";
import HeroSection from "@/components/HeroSection";
import FeaturesSection from "@/components/FeaturesSection";
import HowItWorksSection from "@/components/HowItWorksSection";
import CTASection from "@/components/CTASection";
import Footer from "@/components/Footer";
import SignUpModal from "@/components/SignUpModal";
import SignInModal from "@/components/SignInModal";

const Index = () => {
  return (
    <SignUpModalProvider>
      <div className="min-h-screen">
        <Navbar />
        <main>
          <HeroSection />
          <FeaturesSection />
          <HowItWorksSection />
          <CTASection />
        </main>
        <Footer />
        <SignUpModal />
        <SignInModal />
      </div>
    </SignUpModalProvider>
  );
};

export default Index;
