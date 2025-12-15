import { PieChart, Bell, Zap, CreditCard, Target, BarChart3 } from "lucide-react";

const features = [
  {
    icon: PieChart,
    title: "Visual Insights",
    description: "Beautiful charts and graphs that make understanding your spending patterns effortless.",
    color: "primary",
  },
  {
    icon: Bell,
    title: "Smart Alerts",
    description: "Get notified when you're approaching budget limits or unusual spending is detected.",
    color: "accent",
  },
  {
    icon: Zap,
    title: "Auto-Categorize",
    description: "AI-powered categorization automatically sorts your transactions into the right buckets.",
    color: "primary",
  },
  {
    icon: CreditCard,
    title: "Bank Sync",
    description: "Securely connect your bank accounts and credit cards for automatic expense tracking.",
    color: "accent",
  },
  {
    icon: Target,
    title: "Goal Tracking",
    description: "Set savings goals and track your progress with motivating milestones and rewards.",
    color: "primary",
  },
  {
    icon: BarChart3,
    title: "Monthly Reports",
    description: "Detailed monthly breakdowns help you understand where every dollar goes.",
    color: "accent",
  },
];

const FeaturesSection = () => {
  return (
    <section id="features" className="py-20 lg:py-32 bg-background">
      <div className="container mx-auto px-4 lg:px-8">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <span className="inline-block text-primary font-semibold text-sm uppercase tracking-wider mb-4">
            Features
          </span>
          <h2 className="text-3xl lg:text-5xl font-bold text-foreground mb-6">
            Everything You Need to
            <span className="text-gradient-primary"> Master Your Money</span>
          </h2>
          <p className="text-lg text-muted-foreground">
            Powerful features designed to make expense tracking simple, insightful, and even enjoyable.
          </p>
        </div>

        {/* Features Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
          {features.map((feature, index) => (
            <div
              key={feature.title}
              className="group bg-card rounded-2xl p-6 lg:p-8 border border-border/50 shadow-soft hover:shadow-card transition-all duration-300 hover:-translate-y-1"
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              <div
                className={`w-14 h-14 rounded-2xl flex items-center justify-center mb-6 transition-transform duration-300 group-hover:scale-110 ${
                  feature.color === "primary"
                    ? "bg-primary/10"
                    : "bg-accent/10"
                }`}
              >
                <feature.icon
                  className={`w-7 h-7 ${
                    feature.color === "primary" ? "text-primary" : "text-accent"
                  }`}
                />
              </div>
              <h3 className="text-xl font-bold text-foreground mb-3">
                {feature.title}
              </h3>
              <p className="text-muted-foreground leading-relaxed">
                {feature.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default FeaturesSection;
