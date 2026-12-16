import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  BatteryCharging,
  Building2,
  Car,
  CheckCircle2,
  Compass,
  Cpu,
  Factory,
  Headphones,
  Home,
  Leaf,
  Moon,
  Radio,
  Search,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Sun,
  Truck,
  Wrench,
  Zap,
} from 'lucide-react';
import {
  HERO_IMAGE,
  INDUSTRIES_WE_SERVE,
  MANUFACTURING_RD_IMAGE,
  MANUFACTURING_STAGES,
  PRODUCT_CATEGORIES,
  TECHNOLOGY_DOMAINS,
  WHY_CHOOSE_US,
} from '../data/catalog';
import type { DiscoverySegment, ProductCategory } from '../data/catalog';
import { BatteryHardwareVisual } from './BatteryHardwareVisual';

export type ThemeMode = 'light' | 'dark';

interface HomeSectionsProps {
  theme: ThemeMode;
  onToggleTheme: (mode: ThemeMode) => void;
  onSelectProduct: (category: ProductCategory) => void;
  onNavigateSection: (sectionId: string) => void;
}

const SEGMENTS: DiscoverySegment[] = ['All', 'Mobility', 'Backup & Home', 'Industrial & Energy'];

const WHY_ICONS = [Factory, ShieldCheck, Zap, Headphones];
const INDUSTRY_ICONS = [Car, BatteryCharging, Home, Building2, Wrench, Sun, Radio, Truck];
const TECH_ICONS = [Sparkles, Cpu, ShieldCheck, BatteryCharging, ShieldAlert, Leaf];

interface FinderPreset {
  id: string;
  label: string;
  subtitle: string;
  recommendedSlugs: string[];
  highlightNote: string;
}

const FINDER_PRESETS: FinderPreset[] = [
  {
    id: 'vehicle',
    label: 'Personal & Fleet Mobility',
    subtitle: 'Cars, SUVs, motorcycles & commercial rickshaws',
    recommendedSlugs: ['automotive-batteries', 'two-wheeler-batteries', 'three-wheeler-batteries'],
    highlightNote: 'High cold-cranking ignition & vibration-locked starter plates.',
  },
  {
    id: 'home-backup',
    label: 'Home & Office Backup',
    subtitle: 'Inverters, UPS racks & smart compact LFP',
    recommendedSlugs: ['inverter-batteries', 'ups-batteries', 'lithium-ion-batteries'],
    highlightNote: 'Long deep-cycle backup runtime and zero-lag UPS transfer.',
  },
  {
    id: 'solar-ev',
    label: 'Solar & Electric Traction',
    subtitle: 'Off-grid PV storage & EV mobility packs',
    recommendedSlugs: ['solar-batteries', 'ev-battery-packs', 'lithium-ion-batteries'],
    highlightNote: 'True C10 solar cycling and IP67-target CAN-bus traction modules.',
  },
  {
    id: 'industrial',
    label: 'Plant, Telecom & Genset',
    subtitle: 'Substations, forklifts & standby diesel sets',
    recommendedSlugs: ['industrial-batteries', 'genset-batteries', 'ups-batteries'],
    highlightNote: '2V modular stationary banks and 1,000A+ diesel cranking surge.',
  },
];

const HERO_HEADLINE = 'POWERING THE FUTURE. ENERGIZING EVERY POSSIBILITY.';
const HERO_TYPED_TAGLINES = [
  'Automotive & Commercial Fleet Ignition',
  'Tall Tubular Home Inverter Backup',
  'Smart LiFePO4 & Active BMS Packs',
  'C10 Solar & Industrial Stationary Power',
];

export function HomeSections({
  theme,
  onToggleTheme,
  onSelectProduct,
  onNavigateSection,
}: HomeSectionsProps) {
  const [activeSegment, setActiveSegment] = useState<DiscoverySegment>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedIndustry, setSelectedIndustry] = useState<string | null>(null);
  const [activeTechId, setActiveTechId] = useState(TECHNOLOGY_DOMAINS[0].id);
  const [activeFinderId, setActiveFinderId] = useState<string>(FINDER_PRESETS[0].id);
  const [spotlightIdx, setSpotlightIdx] = useState(0);

  // Typewriter reveal for primary hero headline + cycling typed application phrase
  const [headlineChars, setHeadlineChars] = useState(() => {
    if (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return HERO_HEADLINE.length;
    }
    return 0;
  });
  const [phraseIdx, setPhraseIdx] = useState(0);
  const [phraseChars, setPhraseChars] = useState(0);
  const [isDeletingPhrase, setIsDeletingPhrase] = useState(false);

  useEffect(() => {
    if (headlineChars >= HERO_HEADLINE.length) return;
    const timer = window.setTimeout(() => {
      setHeadlineChars((c) => Math.min(HERO_HEADLINE.length, c + 1));
    }, 22);
    return () => window.clearTimeout(timer);
  }, [headlineChars]);

  useEffect(() => {
    if (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setPhraseChars(HERO_TYPED_TAGLINES[0].length);
      return;
    }
    const currentPhrase = HERO_TYPED_TAGLINES[phraseIdx];
    const delay = !isDeletingPhrase && phraseChars === currentPhrase.length
      ? 1800
      : isDeletingPhrase
        ? 24
        : 42;

    const timer = window.setTimeout(() => {
      if (!isDeletingPhrase) {
        if (phraseChars < currentPhrase.length) {
          setPhraseChars((c) => c + 1);
        } else {
          setIsDeletingPhrase(true);
        }
      } else {
        if (phraseChars > 0) {
          setPhraseChars((c) => c - 1);
        } else {
          setIsDeletingPhrase(false);
          setPhraseIdx((idx) => (idx + 1) % HERO_TYPED_TAGLINES.length);
        }
      }
    }, delay);

    return () => window.clearTimeout(timer);
  }, [phraseIdx, phraseChars, isDeletingPhrase]);

  const spotlightItems = useMemo(
    () =>
      ['automotive-batteries', 'inverter-batteries', 'lithium-ion-batteries', 'ev-battery-packs']
        .map((slug) => PRODUCT_CATEGORIES.find((c) => c.slug === slug))
        .filter((c): c is ProductCategory => Boolean(c)),
    []
  );
  const activeSpotlight = spotlightItems[spotlightIdx] ?? spotlightItems[0];

  const activeFinder = FINDER_PRESETS.find((p) => p.id === activeFinderId) ?? FINDER_PRESETS[0];
  const finderMatches = useMemo(
    () =>
      activeFinder.recommendedSlugs
        .map((slug) => PRODUCT_CATEGORIES.find((c) => c.slug === slug))
        .filter((c): c is ProductCategory => Boolean(c)),
    [activeFinder]
  );

  const filteredCategories = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return PRODUCT_CATEGORIES.filter((cat) => {
      const matchesSegment = activeSegment === 'All' || cat.segment === activeSegment;
      const matchesQuery =
        !q ||
        cat.name.toLowerCase().includes(q) ||
        cat.shortDescription.toLowerCase().includes(q) ||
        cat.chemistrySummary.toLowerCase().includes(q);
      const matchesIndustry =
        !selectedIndustry ||
        INDUSTRIES_WE_SERVE.find((i) => i.name === selectedIndustry)?.recommendedCategories.includes(cat.name);
      return matchesSegment && matchesQuery && matchesIndustry;
    });
  }, [activeSegment, searchQuery, selectedIndustry]);

  const activeTech = TECHNOLOGY_DOMAINS.find((t) => t.id === activeTechId) ?? TECHNOLOGY_DOMAINS[0];

  const handleIndustryClick = (sectorName: string) => {
    setSelectedIndustry(sectorName);
    setActiveSegment('All');
    setSearchQuery('');
    onNavigateSection('products');
  };

  return (
    <>
      {/* 1. HOMEPAGE HERO SECTION */}
      <section id="home" className="relative bg-[#171C24] text-white overflow-hidden">
        <div className="absolute inset-0">
          <img
            src={HERO_IMAGE}
            alt="POWERCORE ENERGY automated industrial battery assembly facility"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover object-center opacity-55 scale-[1.01]"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#171C24] via-[#171C24]/88 to-[#171C24]/45" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#171C24] via-transparent to-[#171C24]/40" />
          <div className="absolute inset-0 bg-industrial-grid opacity-60 pointer-events-none" />
        </div>

        <div className="relative max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-16 sm:pt-20 sm:pb-24 lg:pt-24 lg:pb-24">
          {/* Top Utility Strip inside Hero: Tagline + Interactive Surface Theme Switcher */}
          <div className="flex flex-wrap items-center justify-between gap-4 mb-10 sm:mb-12">
            <p className="text-xs sm:text-sm font-semibold tracking-wider text-[#E8EDF2]/85">
              POWERCORE ENERGY <span aria-hidden="true" className="mx-2 text-[#B51224]">·</span> Powering Every Possibility.
            </p>

            {/* Theme Selector (Light Studio vs Dark Industrial) */}
            <div
              role="group"
              aria-label="Interface color theme"
              className="inline-flex items-center p-1 rounded-xl bg-white/10 backdrop-blur-md border border-white/15"
            >
              <button
                type="button"
                onClick={() => onToggleTheme('light')}
                aria-pressed={theme === 'light'}
                className={`relative inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  theme === 'light' ? 'text-[#171C24]' : 'text-[#E8EDF2]/80 hover:text-white'
                }`}
              >
                {theme === 'light' && (
                  <motion.span
                    layoutId="theme-pill"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className="absolute inset-0 bg-white rounded-lg"
                  />
                )}
                <Sun className="w-3.5 h-3.5 relative z-10" />
                <span className="relative z-10">Light Studio</span>
              </button>

              <button
                type="button"
                onClick={() => onToggleTheme('dark')}
                aria-pressed={theme === 'dark'}
                className={`relative inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  theme === 'dark' ? 'text-white' : 'text-[#E8EDF2]/80 hover:text-white'
                }`}
              >
                {theme === 'dark' && (
                  <motion.span
                    layoutId="theme-pill"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className="absolute inset-0 bg-[#B51224] rounded-lg"
                  />
                )}
                <Moon className="w-3.5 h-3.5 relative z-10" />
                <span className="relative z-10">Dark Industrial</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-7 flex flex-col justify-center"
            >
              <h1
                aria-label={HERO_HEADLINE}
                className="font-display text-3xl sm:text-5xl lg:text-[52px] font-extrabold tracking-tight leading-[1.08] text-white text-balance min-h-[3.3em] sm:min-h-[2.3em]"
              >
                <span>{HERO_HEADLINE.slice(0, headlineChars)}</span>
                {headlineChars < HERO_HEADLINE.length && (
                  <span
                    aria-hidden="true"
                    className="inline-block w-[3px] h-[0.88em] bg-[#B51224] ml-1 align-middle animate-pulse"
                  />
                )}
              </h1>

              <div className="mt-4 flex items-center gap-2 text-sm sm:text-base font-mono-tabular text-[#E8EDF2] min-h-[26px]">
                <span className="text-[#B51224] font-bold" aria-hidden="true">&gt;</span>
                <span>{HERO_TYPED_TAGLINES[phraseIdx].slice(0, phraseChars)}</span>
                <span
                  aria-hidden="true"
                  className="inline-block w-[2px] h-[1.1em] bg-[#B51224] animate-pulse"
                />
              </div>

              <p className="mt-5 text-base sm:text-lg text-[#E8EDF2]/85 leading-relaxed max-w-2xl">
                Advanced battery solutions engineered for mobility, industry, homes and a sustainable tomorrow.
              </p>

              <div className="mt-9 flex flex-wrap items-center gap-4">
                <motion.button
                  type="button"
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.96 }}
                  onClick={() => onNavigateSection('products')}
                  className="group inline-flex items-center justify-center gap-2 px-6 py-3.5 min-h-[46px] rounded-lg bg-[#B51224] hover:bg-[#960D1C] text-white text-sm font-semibold whitespace-nowrap shrink-0 transition-colors shadow-lg shadow-[#B51224]/25 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                >
                  <span>Explore Our Products</span>
                  <ArrowRight className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-1" />
                </motion.button>

                <motion.button
                  type="button"
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.96 }}
                  onClick={() => onNavigateSection('become-a-dealer')}
                  className="inline-flex items-center justify-center px-6 py-3.5 min-h-[46px] rounded-lg border border-white/25 bg-white/5 hover:bg-white/15 text-white text-sm font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                >
                  Become a Partner
                </motion.button>
              </div>
            </motion.div>

            {/* Right Interactive Hardware Spotlight */}
            {activeSpotlight && (
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
                className="lg:col-span-5 rounded-2xl bg-[#1F2631]/85 backdrop-blur-md border border-white/15 overflow-hidden flex flex-col shadow-2xl"
              >
                <div className="relative aspect-[4/3] bg-[#E8EDF2] overflow-hidden">
                  <AnimatePresence mode="wait">
                    <motion.img
                      key={activeSpotlight.slug}
                      src={activeSpotlight.imagePath}
                      alt={activeSpotlight.name}
                      referrerPolicy="no-referrer"
                      initial={{ opacity: 0, scale: 1.03 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.25 }}
                      className="w-full h-full object-cover"
                    />
                  </AnimatePresence>
                </div>

                <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-[11px] font-medium text-[#E8EDF2]/70">
                        {activeSpotlight.segment} <span aria-hidden="true">·</span> {activeSpotlight.chemistrySummary}
                      </p>
                      <h2 className="font-display text-lg font-bold text-white mt-0.5">
                        {activeSpotlight.name}
                      </h2>
                    </div>
                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.94 }}
                      onClick={() => onSelectProduct(activeSpotlight)}
                      className="px-3.5 py-2 rounded-lg bg-[#B51224] hover:bg-[#960D1C] text-white text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      Inspect Specs
                    </motion.button>
                  </div>

                  <div className="grid grid-cols-4 gap-1.5 pt-3 border-t border-white/10">
                    {spotlightItems.map((item, idx) => {
                      const active = idx === spotlightIdx;
                      return (
                        <button
                          key={item.slug}
                          type="button"
                          onClick={() => setSpotlightIdx(idx)}
                          className={`px-2 py-1.5 rounded-md text-[11px] font-semibold truncate transition-colors cursor-pointer ${
                            active
                              ? 'bg-white text-[#171C24]'
                              : 'bg-white/5 text-[#E8EDF2]/75 hover:bg-white/15'
                          }`}
                        >
                          {item.name.replace(' Batteries', '').replace(' Battery Packs', '')}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </motion.div>
            )}
          </div>

          {/* Architectural Proof Strip */}
          <div className="mt-16 pt-8 border-t border-white/15 grid grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
            <div>
              <p className="font-mono-tabular text-2xl sm:text-3xl font-bold text-white">10</p>
              <p className="text-xs sm:text-sm text-[#E8EDF2]/75 mt-1">Specialized battery categories</p>
            </div>
            <div>
              <p className="font-mono-tabular text-2xl sm:text-3xl font-bold text-white">LFP + VRLA</p>
              <p className="text-xs sm:text-sm text-[#E8EDF2]/75 mt-1">Multi-chemistry engineering</p>
            </div>
            <div>
              <p className="font-mono-tabular text-2xl sm:text-3xl font-bold text-white">8 Sectors</p>
              <p className="text-xs sm:text-sm text-[#E8EDF2]/75 mt-1">Mobility, backup, and industrial</p>
            </div>
            <div>
              <p className="font-mono-tabular text-2xl sm:text-3xl font-bold text-white">Direct B2B</p>
              <p className="text-xs sm:text-sm text-[#E8EDF2]/75 mt-1">Dealer and OEM partnership desk</p>
            </div>
          </div>
        </div>
      </section>

      {/* EXIDE CARE INSPIRED INTERACTIVE BATTERY FINDER BAR */}
      <section className="relative bg-white dark:bg-[#0E1218] border-b border-[#E8EDF2] dark:border-white/10 py-10 sm:py-12 transition-colors duration-200">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="rounded-2xl border border-[#E8EDF2] dark:border-white/10 bg-[#F8FAFC] dark:bg-[#151B24] p-6 sm:p-8 shadow-sm">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-6 border-b border-[#E8EDF2] dark:border-white/10">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#B51224] text-white flex items-center justify-center shrink-0">
                  <Compass className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="font-display text-lg sm:text-xl font-extrabold text-[#171C24] dark:text-white">
                    Find Your Battery Solution
                  </h2>
                  <p className="text-xs sm:text-sm text-[#5B6470] dark:text-[#94A3B8]">
                    Select your operating application below to inspect recommended POWERCORE categories.
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                {FINDER_PRESETS.map((preset) => {
                  const isActive = preset.id === activeFinder.id;
                  return (
                    <motion.button
                      key={preset.id}
                      type="button"
                      whileTap={{ scale: 0.96 }}
                      onClick={() => setActiveFinderId(preset.id)}
                      className={`relative px-4 py-2 min-h-[40px] rounded-lg text-xs sm:text-sm font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                        isActive
                          ? 'text-white'
                          : 'bg-white dark:bg-[#1C2430] text-[#171C24] dark:text-[#E8EDF2] border border-[#E8EDF2] dark:border-white/10 hover:border-[#171C24]/30 dark:hover:border-white/25'
                      }`}
                    >
                      {isActive && (
                        <motion.span
                          layoutId="finder-active-bg"
                          transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                          className="absolute inset-0 bg-[#171C24] dark:bg-[#B51224] rounded-lg"
                        />
                      )}
                      <span className="relative z-10">{preset.label}</span>
                    </motion.button>
                  );
                })}
              </div>
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={activeFinder.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                className="pt-6"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 mb-4 text-xs sm:text-sm">
                  <span className="font-medium text-[#171C24] dark:text-white">
                    {activeFinder.subtitle}
                  </span>
                  <span className="text-[#5B6470] dark:text-[#94A3B8]">
                    {activeFinder.highlightNote}
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {finderMatches.map((cat) => (
                    <motion.button
                      key={cat.slug}
                      type="button"
                      whileHover={{ y: -2 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => onSelectProduct(cat)}
                      className="group text-left p-4 rounded-xl bg-white dark:bg-[#1C2430] border border-[#E8EDF2] dark:border-white/10 hover:border-[#B51224]/50 dark:hover:border-[#B51224]/70 transition-all cursor-pointer flex items-center justify-between gap-4 shadow-xs hover:shadow-md"
                    >
                      <div className="min-w-0">
                        <p className="text-[11px] font-medium text-[#5B6470] dark:text-[#94A3B8] truncate">
                          {cat.chemistrySummary}
                        </p>
                        <p className="font-display text-base font-bold text-[#171C24] dark:text-white mt-0.5 truncate">
                          {cat.name}
                        </p>
                        <p className="text-xs font-mono-tabular text-[#B51224] mt-1">
                          {cat.sampleModels[0]?.capacitySample}
                        </p>
                      </div>
                      <span className="w-9 h-9 rounded-lg bg-[#F4F6F9] dark:bg-white/5 group-hover:bg-[#B51224] text-[#171C24] dark:text-white group-hover:text-white flex items-center justify-center shrink-0 transition-colors">
                        <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
                      </span>
                    </motion.button>
                  ))}
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </section>

      {/* 2. ABOUT US SECTION */}
      <section id="about" className="py-16 sm:py-20 bg-white dark:bg-[#0E1218] border-b border-[#E8EDF2] dark:border-white/10 transition-colors duration-200">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start"
          >
            <div className="lg:col-span-5">
              <p className="text-xs font-semibold tracking-wider text-[#B51224] mb-2">About Us</p>
              <h2 className="font-display text-2xl sm:text-4xl font-extrabold tracking-tight text-[#171C24] dark:text-white text-balance">
                Built on discipline, industrial reliability, and transparent engineering.
              </h2>
            </div>

            <div className="lg:col-span-7 space-y-5 text-base leading-relaxed text-[#5B6470] dark:text-[#94A3B8]">
              <p>
                <strong className="text-[#171C24] dark:text-white font-semibold">POWERCORE ENERGY</strong> is an emerging battery manufacturing, marketing, and energy storage enterprise dedicated to dependable power across automotive mobility, residential backup, renewable integration, and industrial infrastructure.
              </p>
              <p>
                We combine practical electrochemical durability with modern pack diagnostics and responsible lifecycle engineering. Rather than overpromising unverified capacities, we publish clear operational readiness disclosures and sample specification previews as we scale regional dealer distribution.
              </p>

              <div className="pt-4 grid grid-cols-1 sm:grid-cols-3 gap-6 border-t border-[#E8EDF2] dark:border-white/10">
                <div>
                  <h3 className="font-display text-sm font-bold text-[#171C24] dark:text-white">Reliable Supply</h3>
                  <p className="text-xs text-[#5B6470] dark:text-[#94A3B8] mt-1">Consistent pack assembly and serialized quality tracking.</p>
                </div>
                <div>
                  <h3 className="font-display text-sm font-bold text-[#171C24] dark:text-white">Multi-Chemistry</h3>
                  <p className="text-xs text-[#5B6470] dark:text-[#94A3B8] mt-1">Tubular, AGM VRLA, and LiFePO4 platforms under one roof.</p>
                </div>
                <div>
                  <h3 className="font-display text-sm font-bold text-[#171C24] dark:text-white">Responsible Design</h3>
                  <p className="text-xs text-[#5B6470] dark:text-[#94A3B8] mt-1">Serviceable architectures supporting circular material recovery.</p>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* 3. PRODUCT CATEGORIES (Exide Care-inspired Discovery Experience) */}
      <section id="products" className="py-16 sm:py-24 bg-[#F8FAFC] dark:bg-[#11161E] bg-light-grid dark:bg-industrial-grid transition-colors duration-200">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold tracking-wider text-[#B51224] mb-2">Product Portfolio</p>
              <h2 className="font-display text-2xl sm:text-4xl font-extrabold tracking-tight text-[#171C24] dark:text-white text-balance">
                Engineered battery systems for every application.
              </h2>
              <p className="mt-3 text-sm sm:text-base text-[#5B6470] dark:text-[#94A3B8]">
                Browse all 10 specialized product categories. Click any card to inspect illustrative sample specifications, target applications, and enquiry options.
              </p>
            </div>

            {/* Search Input */}
            <div className="relative w-full lg:w-80 shrink-0">
              <Search className="w-4 h-4 text-[#5B6470] dark:text-[#94A3B8] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search category or chemistry..."
                aria-label="Search battery categories"
                className="w-full pl-10 pr-4 py-2.5 min-h-[42px] rounded-xl bg-white dark:bg-[#171C24] border border-[#E8EDF2] dark:border-white/10 text-sm text-[#171C24] dark:text-white placeholder:text-[#5B6470]/70 dark:placeholder:text-[#94A3B8]/60 focus:outline-none focus:border-[#B51224] transition-colors"
              />
            </div>
          </div>

          {/* Interactive Segment Tabs with Shared Framer Motion Indicator */}
          <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
            <div
              className="inline-flex flex-wrap items-center gap-1 p-1.5 bg-[#E8EDF2]/90 dark:bg-[#1C2430] rounded-xl border border-[#E8EDF2] dark:border-white/10"
              role="tablist"
              aria-label="Filter by segment"
            >
              {SEGMENTS.map((seg) => {
                const active = activeSegment === seg;
                return (
                  <motion.button
                    key={seg}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    whileTap={{ scale: 0.96 }}
                    onClick={() => {
                      setActiveSegment(seg);
                      setSelectedIndustry(null);
                    }}
                    className={`relative px-4 py-2 min-h-[38px] rounded-lg text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                      active
                        ? 'text-[#171C24] dark:text-white'
                        : 'text-[#5B6470] dark:text-[#94A3B8] hover:text-[#171C24] dark:hover:text-white'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="catalog-segment-pill"
                        transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                        className="absolute inset-0 bg-white dark:bg-[#B51224] rounded-lg shadow-sm"
                      />
                    )}
                    <span className="relative z-10">{seg}</span>
                  </motion.button>
                );
              })}
            </div>

            {selectedIndustry && (
              <div className="flex items-center gap-3 text-xs text-[#171C24] dark:text-white">
                <span>
                  Filtered for sector: <strong className="font-semibold">{selectedIndustry}</strong>
                </span>
                <button
                  type="button"
                  onClick={() => setSelectedIndustry(null)}
                  className="text-[#B51224] font-semibold hover:underline cursor-pointer"
                >
                  Clear filter
                </button>
              </div>
            )}
          </div>

          {/* 10 Product Category Cards Grid */}
          {filteredCategories.length === 0 ? (
            <div className="rounded-xl border border-[#E8EDF2] dark:border-white/10 bg-white dark:bg-[#171C24] p-12 text-center">
              <p className="font-display text-lg font-bold text-[#171C24] dark:text-white">
                No matching battery categories found
              </p>
              <p className="text-sm text-[#5B6470] dark:text-[#94A3B8] mt-1">
                Try clearing your search filter or switching segments.
              </p>
              <button
                type="button"
                onClick={() => {
                  setActiveSegment('All');
                  setSearchQuery('');
                  setSelectedIndustry(null);
                }}
                className="mt-4 px-4 py-2 rounded-lg bg-[#171C24] dark:bg-[#B51224] text-white text-sm font-semibold cursor-pointer active:scale-95 transition-transform"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <motion.div layout className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-7">
              <AnimatePresence mode="popLayout">
                {filteredCategories.map((cat) => (
                  <motion.article
                    key={cat.slug}
                    layout
                    initial={{ opacity: 0, scale: 0.97 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.96 }}
                    transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                    whileHover={{ y: -4 }}
                    className="group relative rounded-xl bg-white dark:bg-[#171C24] border border-[#E8EDF2] dark:border-white/10 hover:border-[#B51224]/45 dark:hover:border-[#B51224]/60 overflow-hidden flex flex-col shadow-xs hover:shadow-xl transition-shadow duration-200"
                  >
                    {/* Top crimson hairline reveal on hover */}
                    <div className="h-[3px] w-full bg-transparent group-hover:bg-[#B51224] transition-colors duration-200" />

                    <div
                      onClick={() => onSelectProduct(cat)}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          onSelectProduct(cat);
                        }
                      }}
                      aria-label={`View ${cat.name} details`}
                      className="cursor-pointer"
                    >
                      <BatteryHardwareVisual
                        variant={cat.visualVariant}
                        imagePath={cat.imagePath}
                        alt={cat.name}
                        className="aspect-[4/3] w-full border-b border-[#E8EDF2] dark:border-white/10"
                      />
                    </div>

                    <div className="p-6 flex-1 flex flex-col justify-between">
                      <div>
                        <p className="text-xs font-medium text-[#5B6470] dark:text-[#94A3B8]">
                          {cat.segment} <span aria-hidden="true">·</span> {cat.chemistrySummary}
                        </p>
                        <h3 className="font-display text-xl font-bold text-[#171C24] dark:text-white mt-1.5 group-hover:text-[#B51224] dark:group-hover:text-white transition-colors">
                          {cat.name}
                        </h3>
                        <p className="mt-2.5 text-sm leading-relaxed text-[#5B6470] dark:text-[#94A3B8]">
                          {cat.shortDescription}
                        </p>
                      </div>

                      <div className="mt-6 pt-4 border-t border-[#E8EDF2] dark:border-white/10 flex items-center justify-between gap-4">
                        <span className="text-xs font-mono-tabular text-[#5B6470] dark:text-[#94A3B8]">
                          {cat.sampleModels[0]?.voltage} <span aria-hidden="true">·</span> {cat.sampleModels.length} models
                        </span>
                        <motion.button
                          type="button"
                          whileTap={{ scale: 0.94 }}
                          onClick={() => onSelectProduct(cat)}
                          className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[38px] rounded-lg bg-[#B51224] hover:bg-[#960D1C] text-white text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer shadow-xs"
                        >
                          <span>View Products</span>
                          <ArrowRight className="w-3.5 h-3.5 transition-transform duration-150 group-hover:translate-x-0.5" />
                        </motion.button>
                      </div>
                    </div>
                  </motion.article>
                ))}
              </AnimatePresence>
            </motion.div>
          )}
        </div>
      </section>

      {/* 4. WHY CHOOSE US SECTION */}
      <section className="py-16 sm:py-20 bg-white dark:bg-[#0E1218] border-y border-[#E8EDF2] dark:border-white/10 transition-colors duration-200">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-12">
            <p className="text-xs font-semibold tracking-wider text-[#B51224] mb-2">Why Choose Us</p>
            <h2 className="font-display text-2xl sm:text-4xl font-extrabold tracking-tight text-[#171C24] dark:text-white text-balance">
              Engineered standards from assembly bay to field deployment.
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {WHY_CHOOSE_US.map((item, idx) => {
              const Icon = WHY_ICONS[idx % WHY_ICONS.length];
              return (
                <motion.div
                  key={item.title}
                  initial={{ opacity: 0, y: 14 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.3, delay: idx * 0.05, ease: [0.16, 1, 0.3, 1] }}
                  whileHover={{ y: -3 }}
                  className="group p-6 rounded-xl bg-[#F8FAFC] dark:bg-[#171C24] border border-[#E8EDF2] dark:border-white/10 hover:bg-white dark:hover:bg-[#1C2430] hover:border-[#B51224]/40 hover:shadow-lg transition-all duration-200"
                >
                  <div className="flex items-center justify-between mb-5">
                    <div className="w-11 h-11 rounded-lg bg-[#171C24] dark:bg-[#B51224] group-hover:bg-[#B51224] text-white flex items-center justify-center transition-colors">
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className="font-mono-tabular text-xs font-semibold text-[#5B6470] dark:text-[#94A3B8]">
                      {item.index}
                    </span>
                  </div>
                  <h3 className="font-display text-lg font-bold text-[#171C24] dark:text-white">{item.title}</h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-[#5B6470] dark:text-[#94A3B8]">
                    {item.description}
                  </p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 5. MANUFACTURING SECTION (Alternating Layouts + Operational vs Proposed Transparency) */}
      <section id="manufacturing" className="py-16 sm:py-24 bg-[#171C24] text-white relative overflow-hidden">
        <div className="absolute inset-0 bg-industrial-grid opacity-40 pointer-events-none" />
        <div className="relative max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mb-14">
            <p className="text-xs font-semibold tracking-wider text-[#B51224] mb-2">Manufacturing &amp; Quality</p>
            <h2 className="font-display text-2xl sm:text-4xl font-extrabold tracking-tight text-white text-balance">
              Transparent production architecture, built for disciplined scale.
            </h2>
            <p className="mt-4 text-sm sm:text-base text-[#E8EDF2]/80 leading-relaxed">
              To maintain complete transparency with OEMs, distributors, and institutional buyers, we clearly distinguish currently operational capabilities from our proposed Phase II expansion roadmap.
            </p>
          </div>

          {/* Alternating Image-Text Feature Block 1 */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch mb-14">
            <div className="lg:col-span-6 rounded-xl overflow-hidden border border-white/10 min-h-[280px] group">
              <img
                src={HERO_IMAGE}
                alt="POWERCORE ENERGY modular battery assembly bay"
                referrerPolicy="no-referrer"
                loading="lazy"
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
              />
            </div>
            <div className="lg:col-span-6 flex flex-col justify-center space-y-5">
              <div className="text-xs font-medium text-[#E8EDF2]/70">
                <span>Operational Today</span> <span aria-hidden="true">·</span> <span>Assembly, QA &amp; Dispatch</span>
              </div>
              <h3 className="font-display text-2xl font-bold text-white">
                Operational Pilot Assembly &amp; Packaging Infrastructure
              </h3>
              <p className="text-sm sm:text-base leading-relaxed text-[#E8EDF2]/80">
                Our active operational wing executes precision pack assembly, BMS harness integration, incoming cell voltage/resistance matching, and UN-compliant regional dispatch for commercial and distributor orders.
              </p>
              <ul className="space-y-2.5 text-sm text-[#E8EDF2]/85">
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-[#B51224] mt-0.5 shrink-0" />
                  <span>Serialized QR unit traceability from cell binning through dispatch pallet.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-[#B51224] mt-0.5 shrink-0" />
                  <span>Dedicated multi-hour load bench and impedance verification before release.</span>
                </li>
              </ul>
            </div>
          </div>

          {/* Alternating Image-Text Feature Block 2 */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch mb-16">
            <div className="lg:col-span-6 lg:order-2 rounded-xl overflow-hidden border border-white/10 min-h-[280px] group">
              <img
                src={MANUFACTURING_RD_IMAGE}
                alt="POWERCORE ENERGY quality testing and R&D laboratory"
                referrerPolicy="no-referrer"
                loading="lazy"
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
              />
            </div>
            <div className="lg:col-span-6 lg:order-1 flex flex-col justify-center space-y-5">
              <div className="text-xs font-medium text-[#E8EDF2]/70">
                <span>Proposed Phase II</span> <span aria-hidden="true">·</span> <span>Automated Expansion &amp; R&amp;D Lab</span>
              </div>
              <h3 className="font-display text-2xl font-bold text-white">
                Proposed Automated Production &amp; Electrochemistry Lab
              </h3>
              <p className="text-sm sm:text-base leading-relaxed text-[#E8EDF2]/80">
                Planned Phase II capital deployment introduces automated high-throughput laser welding, continuous grid pasting lines, and an expanded in-house environmental thermal-cycling R&amp;D laboratory.
              </p>
              <ul className="space-y-2.5 text-sm text-[#E8EDF2]/85">
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-[#E8EDF2]/60 mt-0.5 shrink-0" />
                  <span>Proposed environmental chambers (-20°C to +65°C) for accelerated lifecycle testing.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-[#E8EDF2]/60 mt-0.5 shrink-0" />
                  <span>Proposed automated robotic busbar welding and optical weld inspection.</span>
                </li>
              </ul>
            </div>
          </div>

          {/* 5-Stage Production & Readiness Matrix */}
          <div className="rounded-xl border border-white/10 bg-[#1F2631] overflow-hidden">
            <div className="px-6 py-4 border-b border-white/10 flex flex-wrap items-center justify-between gap-4">
              <h3 className="font-display text-base font-bold text-white">
                5-Stage Manufacturing &amp; Readiness Breakdown
              </h3>
              <span className="text-xs text-[#E8EDF2]/70">
                Honest facility disclosure: Operational vs. Proposed Phase II
              </span>
            </div>
            <div className="divide-y divide-white/10">
              {MANUFACTURING_STAGES.map((stage) => (
                <div
                  key={stage.step}
                  className="p-6 grid grid-cols-1 lg:grid-cols-12 gap-4 items-start hover:bg-white/[0.03] transition-colors"
                >
                  <div className="lg:col-span-3 flex items-center gap-3">
                    <span className="font-mono-tabular text-xs font-semibold text-[#B51224]">
                      {stage.step}
                    </span>
                    <h4 className="font-display text-base font-bold text-white">{stage.title}</h4>
                  </div>
                  <div className="lg:col-span-2 text-xs font-semibold">
                    <span
                      className={
                        stage.status === 'Operational' ? 'text-emerald-400' : 'text-amber-300'
                      }
                    >
                      {stage.status}
                    </span>
                  </div>
                  <div className="lg:col-span-7">
                    <p className="text-sm font-medium text-white">{stage.summary}</p>
                    <p className="text-xs sm:text-sm text-[#E8EDF2]/75 mt-1 leading-relaxed">
                      {stage.details}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 6. TECHNOLOGY AND INNOVATION SECTION */}
      <section id="technology" className="py-16 sm:py-24 bg-white dark:bg-[#0E1218] transition-colors duration-200">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-12">
            <p className="text-xs font-semibold tracking-wider text-[#B51224] mb-2">Technology &amp; Innovation</p>
            <h2 className="font-display text-2xl sm:text-4xl font-extrabold tracking-tight text-[#171C24] dark:text-white text-balance">
              Core engineering disciplines behind every battery pack.
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            {/* Interactive 6-Domain Selector */}
            <div className="lg:col-span-5 flex flex-col gap-2.5">
              {TECHNOLOGY_DOMAINS.map((domain, idx) => {
                const Icon = TECH_ICONS[idx % TECH_ICONS.length];
                const isSelected = domain.id === activeTech.id;
                return (
                  <motion.button
                    key={domain.id}
                    type="button"
                    whileTap={{ scale: 0.985 }}
                    onClick={() => setActiveTechId(domain.id)}
                    className={`relative w-full text-left p-4 rounded-xl border transition-all duration-150 flex items-center gap-4 cursor-pointer overflow-hidden ${
                      isSelected
                        ? 'bg-[#171C24] dark:bg-[#1C2430] text-white border-[#171C24] dark:border-[#B51224]'
                        : 'bg-[#F8FAFC] dark:bg-[#151B24] text-[#171C24] dark:text-white border-[#E8EDF2] dark:border-white/10 hover:bg-white dark:hover:bg-[#1A212C]'
                    }`}
                  >
                    <div
                      className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 transition-colors ${
                        isSelected
                          ? 'bg-[#B51224] text-white'
                          : 'bg-white dark:bg-[#1F2734] border border-[#E8EDF2] dark:border-white/10 text-[#171C24] dark:text-white'
                      }`}
                    >
                      <Icon className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <p className="font-display text-sm sm:text-base font-bold">{domain.title}</p>
                      <p
                        className={`text-xs mt-0.5 ${
                          isSelected ? 'text-[#E8EDF2]/75' : 'text-[#5B6470] dark:text-[#94A3B8]'
                        }`}
                      >
                        {domain.subtitle}
                      </p>
                    </div>
                  </motion.button>
                );
              })}
            </div>

            {/* Active Domain Technical Breakdown with Smooth Animated Transition */}
            <div className="lg:col-span-7 rounded-xl border border-[#E8EDF2] dark:border-white/10 bg-[#F8FAFC] dark:bg-[#151B24] p-8 sm:p-10 flex flex-col justify-between overflow-hidden">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeTech.id}
                  initial={{ opacity: 0, x: 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -10 }}
                  transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                >
                  <p className="text-xs font-semibold tracking-wider text-[#B51224] mb-2">
                    Architecture Overview
                  </p>
                  <h3 className="font-display text-2xl sm:text-3xl font-extrabold text-[#171C24] dark:text-white">
                    {activeTech.title}
                  </h3>
                  <p className="mt-4 text-base leading-relaxed text-[#5B6470] dark:text-[#94A3B8]">
                    {activeTech.description}
                  </p>

                  <div className="mt-8 pt-6 border-t border-[#E8EDF2] dark:border-white/10">
                    <h4 className="font-display text-sm font-bold text-[#171C24] dark:text-white mb-4">
                      Key Engineering Focus Areas
                    </h4>
                    <ul className="space-y-3">
                      {activeTech.engineeringSpecs.map((spec) => (
                        <li key={spec} className="flex items-start gap-3 text-sm text-[#171C24] dark:text-[#E8EDF2]">
                          <CheckCircle2 className="w-4 h-4 text-[#B51224] mt-0.5 shrink-0" />
                          <span>{spec}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </motion.div>
              </AnimatePresence>

              <div className="mt-10 pt-6 border-t border-[#E8EDF2] dark:border-white/10 flex flex-wrap items-center justify-between gap-4">
                <span className="text-xs text-[#5B6470] dark:text-[#94A3B8]">
                  Looking for custom BMS or pack integration?
                </span>
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.96 }}
                  onClick={() => onNavigateSection('contact')}
                  className="inline-flex items-center gap-2 text-sm font-semibold text-[#B51224] hover:text-[#960D1C] cursor-pointer"
                >
                  <span>Speak with Engineering</span>
                  <ArrowRight className="w-4 h-4" />
                </motion.button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 7. INDUSTRIES WE SERVE SECTION */}
      <section id="industries" className="py-16 sm:py-20 bg-[#E8EDF2]/45 dark:bg-[#11161E] border-y border-[#E8EDF2] dark:border-white/10 transition-colors duration-200">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold tracking-wider text-[#B51224] mb-2">Industries We Serve</p>
              <h2 className="font-display text-2xl sm:text-4xl font-extrabold tracking-tight text-[#171C24] dark:text-white text-balance">
                Power architecture tailored for eight core sectors.
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-[#5B6470] dark:text-[#94A3B8]">
              Select any sector to filter recommended battery categories.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {INDUSTRIES_WE_SERVE.map((sector, idx) => {
              const Icon = INDUSTRY_ICONS[idx % INDUSTRY_ICONS.length];
              return (
                <motion.button
                  key={sector.name}
                  type="button"
                  whileHover={{ y: -3 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => handleIndustryClick(sector.name)}
                  className="group text-left p-6 rounded-xl bg-white dark:bg-[#171C24] border border-[#E8EDF2] dark:border-white/10 hover:border-[#B51224]/45 hover:shadow-lg transition-all duration-200 cursor-pointer flex flex-col justify-between"
                >
                  <div>
                    <div className="w-10 h-10 rounded-lg bg-[#F4F6F9] dark:bg-[#1F2734] text-[#171C24] dark:text-white group-hover:bg-[#B51224] group-hover:text-white flex items-center justify-center transition-colors mb-4">
                      <Icon className="w-5 h-5" />
                    </div>
                    <h3 className="font-display text-lg font-bold text-[#171C24] dark:text-white">{sector.name}</h3>
                    <p className="mt-2 text-sm text-[#5B6470] dark:text-[#94A3B8] leading-relaxed">{sector.summary}</p>
                  </div>

                  <p className="mt-4 pt-3 border-t border-[#E8EDF2] dark:border-white/10 text-xs font-semibold text-[#B51224] inline-flex items-center gap-1.5">
                    <span>{sector.recommendedCategories.join(' · ')}</span>
                    <ArrowRight className="w-3.5 h-3.5 shrink-0 transition-transform group-hover:translate-x-0.5" />
                  </p>
                </motion.button>
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
}
