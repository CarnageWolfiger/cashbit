import { Button } from "@/components/ui/button";
import { ArrowRight, Check } from "lucide-react";
import { useSignUpModal } from "@/contexts/SignUpModalContext";

const benefits = [
  "100% Free forever",
  "No credit card required",
  "Instant access",
];

const CTASection = () => {
  const { openModal } = useSignUpModal();

  return (
    <section className="py-20 lg:py-32 bg-background relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute inset-0">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-primary/5 rounded-full blur-3xl" />
      </div>

      <div className="container mx-auto px-4 lg:px-8 relative">
        <div className="bg-gradient-primary rounded-3xl p-8 lg:p-16 text-center shadow-elevated">
          <h2 className="text-3xl lg:text-5xl font-bold text-primary-foreground mb-6">
            Ready to Take Control of Your Finances?
          </h2>
          <p className="text-lg lg:text-xl text-primary-foreground/80 max-w-2xl mx-auto mb-8">
            Join 50,000+ users who are already saving smarter with Cashbit. Start for free today.
          </p>

          {/* Benefits */}
          <div className="flex flex-wrap items-center justify-center gap-6 mb-10">
            {benefits.map((benefit) => (
              <div key={benefit} className="flex items-center gap-2 text-primary-foreground">
                <div className="w-5 h-5 bg-primary-foreground/20 rounded-full flex items-center justify-center">
                  <Check className="w-3 h-3" />
                </div>
                <span className="font-medium">{benefit}</span>
              </div>
            ))}
          </div>

          {/* CTA Button */}
          <Button
            variant="accent"
            size="xl"
            className="group"
            onClick={openModal}
          >
            Start for Free
            <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
          </Button>
        </div>
      </div>
    </section>
  );
};

export default CTASection;
