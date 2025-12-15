import { Button } from "@/components/ui/button";
import { ArrowRight, Sparkles, TrendingUp, Shield } from "lucide-react";
import { useSignUpModal } from "@/contexts/SignUpModalContext";

const HeroSection = () => {
  const { openModal } = useSignUpModal();

  return (
    <section className="relative min-h-screen bg-gradient-hero overflow-hidden pt-20 lg:pt-24">
      {/* Background decorations */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-1/4 -left-32 w-96 h-96 bg-primary/10 rounded-full blur-3xl animate-pulse-glow" />
        <div className="absolute bottom-1/4 -right-32 w-80 h-80 bg-accent/10 rounded-full blur-3xl animate-pulse-glow" style={{ animationDelay: '1.5s' }} />
      </div>

      <div className="container mx-auto px-4 lg:px-8 relative">
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center min-h-[calc(100vh-5rem)]">
          {/* Left Content */}
          <div className="text-center lg:text-left pt-8 lg:pt-0">
            {/* Badge */}
            <div className="inline-flex items-center gap-2 bg-primary/10 border border-primary/20 rounded-full px-4 py-2 mb-6 animate-fade-in" style={{ animationDelay: '0.1s' }}>
              <Sparkles className="w-4 h-4 text-primary" />
              <span className="text-sm font-medium text-primary">Smart Expense Tracking</span>
            </div>

            {/* Headline */}
            <h1 className="text-4xl sm:text-5xl lg:text-6xl xl:text-7xl font-bold text-foreground leading-tight mb-6 opacity-0 animate-fade-in" style={{ animationDelay: '0.2s' }}>
              Track Every
              <span className="text-gradient-primary block">Penny Smartly</span>
            </h1>

            {/* Subheadline */}
            <p className="text-lg lg:text-xl text-muted-foreground max-w-xl mx-auto lg:mx-0 mb-8 opacity-0 animate-fade-in" style={{ animationDelay: '0.3s' }}>
              Take control of your finances with Cashbit. Smart insights, effortless tracking, and beautiful reports that make budgeting a breeze.
            </p>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start opacity-0 animate-fade-in" style={{ animationDelay: '0.4s' }}>
              <Button variant="hero" size="lg" className="group" onClick={openModal}>
                Start for Free
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </Button>
              <Button variant="hero-secondary" size="lg">
                Watch Demo
              </Button>
            </div>

            {/* Trust badges */}
            <div className="flex flex-wrap items-center gap-6 justify-center lg:justify-start mt-10 opacity-0 animate-fade-in" style={{ animationDelay: '0.5s' }}>
              <div className="flex items-center gap-2 text-muted-foreground">
                <Shield className="w-5 h-5 text-primary" />
                <span className="text-sm font-medium">Bank-level security</span>
              </div>
              <div className="flex items-center gap-2 text-muted-foreground">
                <TrendingUp className="w-5 h-5 text-primary" />
                <span className="text-sm font-medium">50k+ happy users</span>
              </div>
            </div>
          </div>

          {/* Right Content - App Preview */}
          <div className="relative opacity-0 animate-fade-in-right" style={{ animationDelay: '0.4s' }}>
            {/* Main card */}
            <div className="relative bg-card rounded-3xl shadow-elevated p-6 lg:p-8 border border-border/50 animate-float">
              {/* Balance header */}
              <div className="mb-8">
                <p className="text-muted-foreground text-sm mb-1">Total Balance</p>
                <h2 className="text-4xl lg:text-5xl font-bold text-foreground">$12,458.50</h2>
                <div className="flex items-center gap-2 mt-2">
                  <span className="inline-flex items-center gap-1 bg-primary/10 text-primary text-sm font-medium px-2 py-1 rounded-full">
                    <TrendingUp className="w-3 h-3" />
                    +12.5%
                  </span>
                  <span className="text-muted-foreground text-sm">vs last month</span>
                </div>
              </div>

              {/* Expense categories */}
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 bg-secondary/50 rounded-2xl">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-accent/20 rounded-xl flex items-center justify-center">
                      <span className="text-xl">🛒</span>
                    </div>
                    <div>
                      <p className="font-semibold text-foreground">Shopping</p>
                      <p className="text-sm text-muted-foreground">32 transactions</p>
                    </div>
                  </div>
                  <p className="font-bold text-foreground">-$842.00</p>
                </div>

                <div className="flex items-center justify-between p-4 bg-secondary/50 rounded-2xl">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-primary/20 rounded-xl flex items-center justify-center">
                      <span className="text-xl">🍕</span>
                    </div>
                    <div>
                      <p className="font-semibold text-foreground">Food & Dining</p>
                      <p className="text-sm text-muted-foreground">48 transactions</p>
                    </div>
                  </div>
                  <p className="font-bold text-foreground">-$624.50</p>
                </div>

                <div className="flex items-center justify-between p-4 bg-secondary/50 rounded-2xl">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-accent/20 rounded-xl flex items-center justify-center">
                      <span className="text-xl">🚗</span>
                    </div>
                    <div>
                      <p className="font-semibold text-foreground">Transportation</p>
                      <p className="text-sm text-muted-foreground">15 transactions</p>
                    </div>
                  </div>
                  <p className="font-bold text-foreground">-$215.00</p>
                </div>
              </div>
            </div>

            {/* Floating notification card */}
            <div className="absolute -left-8 top-1/2 -translate-y-1/2 bg-card rounded-2xl shadow-card p-4 border border-border/50 animate-float-delayed hidden lg:block">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-primary/20 rounded-xl flex items-center justify-center">
                  <Sparkles className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <p className="font-medium text-foreground text-sm">Budget Alert</p>
                  <p className="text-xs text-muted-foreground">80% of food budget used</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
