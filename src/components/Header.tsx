import { useState } from 'react';
import { motion, useScroll, useSpring } from 'framer-motion';
import { Menu, X } from 'lucide-react';
import { BrandMark } from './BrandMark';

interface HeaderProps {
  onNavigateSection: (sectionId: string) => void;
  onQuoteClick: () => void;
}

const NAV_ITEMS = [
  { label: 'Home', id: 'home' },
  { label: 'About Us', id: 'about' },
  { label: 'Products', id: 'products' },
  { label: 'Manufacturing', id: 'manufacturing' },
  { label: 'Technology', id: 'technology' },
  { label: 'Industries', id: 'industries' },
  { label: 'Become a Dealer', id: 'become-a-dealer' },
  { label: 'Contact Us', id: 'contact' },
];

export function Header({ onNavigateSection, onQuoteClick }: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 240,
    damping: 32,
    restDelta: 0.001,
  });

  const handleLinkClick = (id: string) => {
    setMobileOpen(false);
    onNavigateSection(id);
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-white/95 dark:bg-[#11161E]/95 backdrop-blur-md border-b border-[#E8EDF2] dark:border-white/10 transition-colors duration-200">
      {/* Precision Scroll Progress Indicator */}
      <motion.div
        style={{ scaleX }}
        className="h-[2px] w-full bg-[#B51224] origin-left"
        aria-hidden="true"
      />

      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4 xl:gap-8">
        {/* Zone 1: Single-element Brand Wordmark */}
        <a
          href="#home"
          onClick={(e) => {
            e.preventDefault();
            handleLinkClick('home');
          }}
          className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B51224] rounded-md shrink-0 active:scale-[0.98] transition-transform"
        >
          <BrandMark variant="auto" />
        </a>

        {/* Zone 2: Clean single-line navigation links */}
        <nav aria-label="Primary navigation" className="hidden lg:flex items-center gap-4 xl:gap-5">
          {NAV_ITEMS.map((item) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              onClick={(e) => {
                e.preventDefault();
                handleLinkClick(item.id);
              }}
              className="text-[13px] xl:text-sm font-medium text-[#5B6470] dark:text-[#94A3B8] hover:text-[#171C24] dark:hover:text-white relative py-1 whitespace-nowrap shrink-0 transition-colors duration-150 after:content-[''] after:absolute after:left-0 after:bottom-0 after:w-0 after:h-[2px] after:bg-[#B51224] hover:after:w-full after:transition-all after:duration-200 focus-visible:outline-none focus-visible:text-[#171C24] dark:focus-visible:text-white active:scale-[0.97]"
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: Primary Red CTA + Mobile Toggle */}
        <div className="flex items-center gap-3 shrink-0">
          <motion.button
            type="button"
            whileHover={{ y: -1 }}
            whileTap={{ scale: 0.96 }}
            onClick={() => {
              setMobileOpen(false);
              onQuoteClick();
            }}
            className="hidden sm:inline-flex items-center justify-center px-4 py-2.5 min-h-[40px] rounded-lg bg-[#B51224] hover:bg-[#960D1C] text-white text-xs sm:text-sm font-semibold tracking-tight whitespace-nowrap shrink-0 transition-colors duration-150 shadow-sm hover:shadow cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B51224] focus-visible:ring-offset-2"
          >
            Get a Quote
          </motion.button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className="lg:hidden inline-flex items-center justify-center w-11 h-11 rounded-lg border border-[#E8EDF2] dark:border-white/15 text-[#171C24] dark:text-white hover:bg-[#E8EDF2]/50 dark:hover:bg-white/10 active:scale-95 transition-all cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Responsive Mobile Navigation Drawer */}
      {mobileOpen && (
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
          className="lg:hidden border-t border-[#E8EDF2] dark:border-white/10 bg-white dark:bg-[#11161E] px-4 py-4 shadow-lg"
        >
          <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  handleLinkClick(item.id);
                }}
                className="px-3 py-3 min-h-[44px] flex items-center text-sm font-medium text-[#171C24] dark:text-[#E8EDF2] hover:bg-[#E8EDF2]/60 dark:hover:bg-white/10 active:scale-[0.99] rounded-lg transition-all"
              >
                {item.label}
              </a>
            ))}
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onQuoteClick();
              }}
              className="mt-2 w-full min-h-[44px] rounded-lg bg-[#B51224] hover:bg-[#960D1C] active:scale-[0.98] text-white text-sm font-semibold transition-all cursor-pointer"
            >
              Get a Quote
            </button>
          </nav>
        </motion.div>
      )}
    </header>
  );
}
