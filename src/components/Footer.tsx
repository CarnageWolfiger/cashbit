import { Wallet } from "lucide-react";

const Footer = () => {
  return (
    <footer className="bg-foreground py-12 lg:py-16">
      <div className="container mx-auto px-4 lg:px-8">
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-12">
          {/* Brand */}
          <div className="lg:col-span-1">
            <a href="/" className="flex items-center gap-2 mb-4">
              <div className="w-10 h-10 bg-gradient-primary rounded-xl flex items-center justify-center">
                <Wallet className="w-5 h-5 text-primary-foreground" />
              </div>
              <span className="text-xl font-bold text-background">Cashbit</span>
            </a>
            <p className="text-background/60 text-sm leading-relaxed">
              Smart expense tracking for modern life. Take control of your finances with AI-powered insights.
            </p>
          </div>

          {/* Product */}
          <div>
            <h4 className="text-background font-semibold mb-4">Product</h4>
            <ul className="space-y-3">
              <li><a href="#features" className="text-background/60 hover:text-background transition-colors text-sm">Features</a></li>
              <li><a href="#pricing" className="text-background/60 hover:text-background transition-colors text-sm">Pricing</a></li>
              <li><a href="#" className="text-background/60 hover:text-background transition-colors text-sm">Security</a></li>
              <li><a href="#" className="text-background/60 hover:text-background transition-colors text-sm">Integrations</a></li>
            </ul>
          </div>

          {/* Company */}
          <div>
            <h4 className="text-background font-semibold mb-4">Company</h4>
            <ul className="space-y-3">
              <li><a href="#" className="text-background/60 hover:text-background transition-colors text-sm">About Us</a></li>
              <li><a href="#" className="text-background/60 hover:text-background transition-colors text-sm">Blog</a></li>
              <li><a href="#" className="text-background/60 hover:text-background transition-colors text-sm">Careers</a></li>
              <li><a href="#" className="text-background/60 hover:text-background transition-colors text-sm">Contact</a></li>
            </ul>
          </div>

          {/* Legal */}
          <div>
            <h4 className="text-background font-semibold mb-4">Legal</h4>
            <ul className="space-y-3">
              <li><a href="#" className="text-background/60 hover:text-background transition-colors text-sm">Privacy Policy</a></li>
              <li><a href="#" className="text-background/60 hover:text-background transition-colors text-sm">Terms of Service</a></li>
              <li><a href="#" className="text-background/60 hover:text-background transition-colors text-sm">Cookie Policy</a></li>
            </ul>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="border-t border-background/10 mt-12 pt-8 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-background/40 text-sm">
            © 2024 Cashbit. All rights reserved.
          </p>
          <div className="flex items-center gap-6">
            <a href="#" className="text-background/60 hover:text-background transition-colors text-sm">Twitter</a>
            <a href="#" className="text-background/60 hover:text-background transition-colors text-sm">LinkedIn</a>
            <a href="#" className="text-background/60 hover:text-background transition-colors text-sm">Instagram</a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
