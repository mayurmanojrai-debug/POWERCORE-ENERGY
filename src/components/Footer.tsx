import { Globe, Linkedin, Mail, MapPin, Moon, Phone, Share2, Sun } from 'lucide-react';
import { PRODUCT_CATEGORIES } from '../data/catalog';
import type { ProductCategory } from '../data/catalog';
import { BrandMark } from './BrandMark';
import type { ThemeMode } from './HomeSections';

interface FooterProps {
  theme: ThemeMode;
  onToggleTheme: (mode: ThemeMode) => void;
  onNavigateSection: (sectionId: string) => void;
  onSelectProduct: (category: ProductCategory) => void;
  onOpenLegal: (doc: 'privacy' | 'terms') => void;
  onOpenPortal: () => void;
}

const QUICK_LINKS = [
  { label: 'Home', id: 'home' },
  { label: 'About Us', id: 'about' },
  { label: 'Products', id: 'products' },
  { label: 'Manufacturing', id: 'manufacturing' },
  { label: 'Technology', id: 'technology' },
  { label: 'Industries', id: 'industries' },
  { label: 'Become a Dealer', id: 'become-a-dealer' },
  { label: 'Contact Us', id: 'contact' },
];

export function Footer({
  theme,
  onToggleTheme,
  onNavigateSection,
  onSelectProduct,
  onOpenLegal,
  onOpenPortal,
}: FooterProps) {
  return (
    <footer className="bg-[#171C24] text-[#E8EDF2] border-t border-white/10">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-8">
          {/* Brand & Contact Column */}
          <div className="lg:col-span-4 space-y-5">
            <div>
              <BrandMark variant="dark" />
              <p className="text-xs font-medium text-[#E8EDF2]/70 mt-2">
                Powering Every Possibility.
              </p>
            </div>

            <p className="text-sm text-[#E8EDF2]/75 leading-relaxed max-w-sm">
              Battery manufacturing, distribution, and engineered energy storage across automotive, mobility, residential backup, and industrial sectors.
            </p>

            <div className="space-y-2.5 text-sm text-[#E8EDF2]/80">
              <p className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#B51224] shrink-0 mt-1" />
                <span>Plot 42, Industrial Energy Park, Sector IV (Address Placeholder)</span>
              </p>
              <p className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-[#B51224] shrink-0" />
                <a href="mailto:enquiries@powercore-energy.example" className="hover:text-white transition-colors">
                  enquiries@powercore-energy.example
                </a>
              </p>
              <p className="flex items-center gap-2.5 font-mono-tabular">
                <Phone className="w-4 h-4 text-[#B51224] shrink-0" />
                <a href="tel:+18005550194" className="hover:text-white transition-colors">
                  +1 (800) 555-0194
                </a>
              </p>
            </div>

            {/* Social Media Links */}
            <div className="flex items-center gap-3 pt-2">
              <a
                href="#contact"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigateSection('contact');
                }}
                aria-label="POWERCORE ENERGY LinkedIn"
                className="w-9 h-9 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center text-[#E8EDF2]/80 hover:text-white hover:border-[#B51224] active:scale-95 transition-all"
              >
                <Linkedin className="w-4 h-4" />
              </a>
              <a
                href="#contact"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigateSection('contact');
                }}
                aria-label="POWERCORE ENERGY Global Portal"
                className="w-9 h-9 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center text-[#E8EDF2]/80 hover:text-white hover:border-[#B51224] active:scale-95 transition-all"
              >
                <Globe className="w-4 h-4" />
              </a>
              <a
                href="#become-a-dealer"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigateSection('become-a-dealer');
                }}
                aria-label="POWERCORE ENERGY Partner Channels"
                className="w-9 h-9 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center text-[#E8EDF2]/80 hover:text-white hover:border-[#B51224] active:scale-95 transition-all"
              >
                <Share2 className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Quick Navigation */}
          <div className="lg:col-span-3">
            <h3 className="font-display text-sm font-bold text-white mb-4">Quick Navigation</h3>
            <ul className="space-y-2.5 text-sm text-[#E8EDF2]/75">
              {QUICK_LINKS.map((item) => (
                <li key={item.id}>
                  <a
                    href={`#${item.id}`}
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigateSection(item.id);
                    }}
                    className="hover:text-white transition-colors"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Product Categories Links */}
          <div className="lg:col-span-5">
            <h3 className="font-display text-sm font-bold text-white mb-4">Product Categories</h3>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2.5 text-sm text-[#E8EDF2]/75">
              {PRODUCT_CATEGORIES.map((cat) => (
                <li key={cat.slug}>
                  <button
                    type="button"
                    onClick={() => onSelectProduct(cat)}
                    className="text-left hover:text-white transition-colors cursor-pointer"
                  >
                    {cat.name}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Bottom Copyright, Theme Toggle & Legal Bar */}
        <div className="mt-12 pt-8 border-t border-white/10 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 text-xs text-[#E8EDF2]/65">
          <p>
            © {new Date().getFullYear()} POWERCORE ENERGY. Sample corporate data &amp; illustrative specifications shown pending final release.
          </p>

          <div className="flex flex-wrap items-center gap-5">
            <button
              type="button"
              onClick={() => onToggleTheme(theme === 'light' ? 'dark' : 'light')}
              className="inline-flex items-center gap-1.5 text-[#E8EDF2]/80 hover:text-white transition-colors cursor-pointer"
            >
              {theme === 'light' ? <Moon className="w-3.5 h-3.5" /> : <Sun className="w-3.5 h-3.5" />}
              <span>{theme === 'light' ? 'Switch to Dark Theme' : 'Switch to Light Theme'}</span>
            </button>
            <button
              type="button"
              onClick={() => onOpenLegal('privacy')}
              className="hover:text-white transition-colors cursor-pointer"
            >
              Privacy Policy
            </button>
            <button
              type="button"
              onClick={() => onOpenLegal('terms')}
              className="hover:text-white transition-colors cursor-pointer"
            >
              Terms and Conditions
            </button>
            <button
              type="button"
              onClick={onOpenPortal}
              className="hover:text-white transition-colors cursor-pointer"
            >
              Enquiry Records Portal
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
