import { Link2, Scan, LineChart, PartyPopper } from "lucide-react";

const steps = [
  {
    number: "01",
    icon: Link2,
    title: "Connect Your Accounts",
    description: "Securely link your bank accounts—it only takes 2 minutes with our encrypted connection.",
  },
  {
    number: "02",
    icon: Scan,
    title: "Track Automatically",
    description: "Every transaction is automatically imported and intelligently categorized for you.",
  },
  {
    number: "03",
    icon: LineChart,
    title: "Get Insights",
    description: "See where your money goes with beautiful charts and personalized recommendations.",
  },
  {
    number: "04",
    icon: PartyPopper,
    title: "Achieve Goals",
    description: "Set budgets, hit milestones, and celebrate your financial wins along the way.",
  },
];

const HowItWorksSection = () => {
  return (
    <section id="how-it-works" className="py-20 lg:py-32 bg-secondary/30">
      <div className="container mx-auto px-4 lg:px-8">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <span className="inline-block text-primary font-semibold text-sm uppercase tracking-wider mb-4">
            How It Works
          </span>
          <h2 className="text-3xl lg:text-5xl font-bold text-foreground mb-6">
            Start Saving in
            <span className="text-gradient-primary"> 4 Simple Steps</span>
          </h2>
          <p className="text-lg text-muted-foreground">
            Getting started with Cashbit is quick and easy. Here's how it works.
          </p>
        </div>

        {/* Steps */}
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
          {steps.map((step, index) => (
            <div key={step.number} className="relative">
              {/* Connector line */}
              {index < steps.length - 1 && (
                <div className="hidden lg:block absolute top-12 left-1/2 w-full h-0.5 bg-border" />
              )}
              
              <div className="relative bg-card rounded-2xl p-6 border border-border/50 shadow-soft hover:shadow-card transition-all duration-300 text-center">
                {/* Step number */}
                <span className="absolute -top-4 left-1/2 -translate-x-1/2 bg-gradient-primary text-primary-foreground text-sm font-bold px-4 py-1 rounded-full">
                  {step.number}
                </span>
                
                <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto mt-4 mb-5">
                  <step.icon className="w-8 h-8 text-primary" />
                </div>
                
                <h3 className="text-lg font-bold text-foreground mb-3">
                  {step.title}
                </h3>
                <p className="text-muted-foreground text-sm leading-relaxed">
                  {step.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default HowItWorksSection;
