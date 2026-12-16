import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, CheckCircle2, Info, Layers } from 'lucide-react';
import type { ProductCategory } from '../data/catalog';
import { PRODUCT_CATEGORIES } from '../data/catalog';
import { BatteryHardwareVisual } from './BatteryHardwareVisual';

interface ProductDetailViewProps {
  category: ProductCategory;
  onBackToCatalog: () => void;
  onSelectCategory: (category: ProductCategory) => void;
  onEnquireProduct: (categoryName: string) => void;
}

export function ProductDetailView({
  category,
  onBackToCatalog,
  onSelectCategory,
  onEnquireProduct,
}: ProductDetailViewProps) {
  const [selectedModelIndex, setSelectedModelIndex] = useState(0);

  const activeModel = category.sampleModels[selectedModelIndex] ?? category.sampleModels[0];
  const relatedCategories = PRODUCT_CATEGORIES.filter(
    (c) => c.slug !== category.slug && c.segment === category.segment
  ).slice(0, 3);

  return (
    <motion.section
      key={category.slug}
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.26, ease: [0.16, 1, 0.3, 1] }}
      className="bg-white dark:bg-[#0E1218] min-h-screen py-10 sm:py-14 transition-colors duration-200"
    >
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
        {/* Breadcrumb & Back */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-[#E8EDF2] dark:border-white/10">
          <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs sm:text-sm text-[#5B6470] dark:text-[#94A3B8]">
            <button
              type="button"
              onClick={onBackToCatalog}
              className="hover:text-[#171C24] dark:hover:text-white font-medium cursor-pointer transition-colors"
            >
              Products
            </button>
            <span aria-hidden="true">/</span>
            <span>{category.segment}</span>
            <span aria-hidden="true">/</span>
            <span className="text-[#171C24] dark:text-white font-semibold">{category.name}</span>
          </nav>

          <motion.button
            type="button"
            whileTap={{ scale: 0.96 }}
            onClick={onBackToCatalog}
            className="inline-flex items-center gap-2 px-3.5 py-2 min-h-[40px] rounded-lg border border-[#E8EDF2] dark:border-white/15 hover:border-[#171C24]/30 dark:hover:border-white/30 text-sm font-medium text-[#171C24] dark:text-white transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to All Categories</span>
          </motion.button>
        </div>

        {/* Main 2-Column Product Overview */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 pt-10 items-start">
          {/* Left Sticky Gallery */}
          <div className="lg:col-span-5 lg:sticky lg:top-24">
            <div className="rounded-xl overflow-hidden border border-[#E8EDF2] dark:border-white/10 bg-[#F5F7FA] dark:bg-[#1B222D] shadow-sm">
              <BatteryHardwareVisual
                variant={category.visualVariant}
                imagePath={category.imagePath}
                alt={`${category.name} studio unit`}
                className="aspect-[4/3] w-full"
              />
            </div>

            <div className="mt-4 p-4 rounded-xl bg-[#F8FAFC] dark:bg-[#151B24] border border-[#E8EDF2] dark:border-white/10 flex items-start gap-3">
              <Info className="w-4 h-4 text-[#B51224] shrink-0 mt-0.5" />
              <p className="text-xs leading-relaxed text-[#5B6470] dark:text-[#94A3B8]">
                <strong className="text-[#171C24] dark:text-white font-semibold">Sample Specification Notice:</strong> Model numbers, capacities, and physical dimensions shown below are clearly marked sample data for evaluation until verified laboratory datasheets are published.
              </p>
            </div>
          </div>

          {/* Right Technical Details & Enquiry Module */}
          <div className="lg:col-span-7 space-y-8">
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-[#5B6470] dark:text-[#94A3B8] mb-2">
                <span>{category.segment}</span>
                <span aria-hidden="true">·</span>
                <span>{category.chemistrySummary}</span>
              </div>
              <h1 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-[#171C24] dark:text-white text-balance">
                {category.name}
              </h1>
              <p className="mt-4 text-base leading-relaxed text-[#5B6470] dark:text-[#94A3B8] max-w-[68ch]">
                {category.overview}
              </p>
            </div>

            {/* Sample Model Selector Tabs with Shared Animated Indicator */}
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-4">
                <h2 className="font-display text-sm font-bold text-[#171C24] dark:text-white tracking-tight">
                  Representative Sample Models
                </h2>
                <span className="text-xs text-[#5B6470] dark:text-[#94A3B8]">Select model to inspect specs</span>
              </div>

              <div className="flex flex-wrap gap-2">
                {category.sampleModels.map((model, idx) => {
                  const isActive = idx === selectedModelIndex;
                  return (
                    <motion.button
                      key={model.sku}
                      type="button"
                      whileTap={{ scale: 0.96 }}
                      onClick={() => setSelectedModelIndex(idx)}
                      className={`relative px-4 py-2.5 min-h-[40px] rounded-lg text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 border ${
                        isActive
                          ? 'text-white border-transparent'
                          : 'bg-white dark:bg-[#151B24] text-[#171C24] dark:text-[#E8EDF2] border-[#E8EDF2] dark:border-white/10 hover:bg-[#F5F7FA] dark:hover:bg-[#1C2430]'
                      }`}
                    >
                      {isActive && (
                        <motion.span
                          layoutId={`model-tab-${category.slug}`}
                          transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                          className="absolute inset-0 bg-[#171C24] dark:bg-[#B51224] rounded-lg"
                        />
                      )}
                      <span className="relative z-10">{model.modelName}</span>
                    </motion.button>
                  );
                })}
              </div>

              {/* Technical Spec Table (Animated Switch + Tabular Numerals) */}
              {activeModel && (
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeModel.sku}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                    className="rounded-xl border border-[#E8EDF2] dark:border-white/10 overflow-hidden bg-white dark:bg-[#151B24] shadow-xs"
                  >
                    <div className="px-5 py-4 bg-[#F8FAFC] dark:bg-[#1C2430] border-b border-[#E8EDF2] dark:border-white/10 flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <p className="font-display font-bold text-base text-[#171C24] dark:text-white">{activeModel.modelName}</p>
                        <p className="text-xs font-mono-tabular text-[#5B6470] dark:text-[#94A3B8] mt-0.5">SKU: {activeModel.sku}</p>
                      </div>
                      <motion.button
                        type="button"
                        whileTap={{ scale: 0.96 }}
                        onClick={() => onEnquireProduct(category.name)}
                        className="px-5 py-2.5 min-h-[40px] rounded-lg bg-[#B51224] hover:bg-[#960D1C] text-white text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
                      >
                        Enquire About This Product
                      </motion.button>
                    </div>

                    <dl className="divide-y divide-[#E8EDF2] dark:divide-white/10 text-sm">
                      <div className="grid grid-cols-1 sm:grid-cols-3 px-5 py-3.5 gap-1">
                        <dt className="text-[#5B6470] dark:text-[#94A3B8] font-medium">Nominal Voltage</dt>
                        <dd className="sm:col-span-2 font-mono-tabular font-medium text-[#171C24] dark:text-white">{activeModel.voltage}</dd>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-3 px-5 py-3.5 gap-1">
                        <dt className="text-[#5B6470] dark:text-[#94A3B8] font-medium">Sample Capacity Rating</dt>
                        <dd className="sm:col-span-2 font-mono-tabular font-medium text-[#171C24] dark:text-white">{activeModel.capacitySample}</dd>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-3 px-5 py-3.5 gap-1">
                        <dt className="text-[#5B6470] dark:text-[#94A3B8] font-medium">Electrochemistry</dt>
                        <dd className="sm:col-span-2 font-medium text-[#171C24] dark:text-white">{activeModel.chemistry}</dd>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-3 px-5 py-3.5 gap-1">
                        <dt className="text-[#5B6470] dark:text-[#94A3B8] font-medium">Sample Dimensions (L×W×H)</dt>
                        <dd className="sm:col-span-2 font-mono-tabular font-medium text-[#171C24] dark:text-white">{activeModel.dimensionsSample}</dd>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-3 px-5 py-3.5 gap-1">
                        <dt className="text-[#5B6470] dark:text-[#94A3B8] font-medium">Terminal Configuration</dt>
                        <dd className="sm:col-span-2 font-medium text-[#171C24] dark:text-white">{activeModel.terminalLayout}</dd>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-3 px-5 py-3.5 gap-1">
                        <dt className="text-[#5B6470] dark:text-[#94A3B8] font-medium">Illustrative Warranty</dt>
                        <dd className="sm:col-span-2 font-mono-tabular font-medium text-[#171C24] dark:text-white">{activeModel.warrantySample}</dd>
                      </div>
                    </dl>

                    <div className="px-5 py-3.5 bg-[#F8FAFC] dark:bg-[#1C2430] border-t border-[#E8EDF2] dark:border-white/10 flex flex-wrap gap-x-6 gap-y-2 text-xs text-[#5B6470] dark:text-[#94A3B8]">
                      {activeModel.highlights.map((h) => (
                        <span key={h} className="inline-flex items-center gap-1.5">
                          <CheckCircle2 className="w-3.5 h-3.5 text-[#B51224]" />
                          <span>{h}</span>
                        </span>
                      ))}
                    </div>
                  </motion.div>
                </AnimatePresence>
              )}
            </div>

            {/* Applications & Technical Engineering Features */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-2">
              <div className="p-6 rounded-xl border border-[#E8EDF2] dark:border-white/10 bg-white dark:bg-[#151B24]">
                <h3 className="font-display text-base font-bold text-[#171C24] dark:text-white mb-4 flex items-center gap-2">
                  <Layers className="w-4 h-4 text-[#B51224]" />
                  <span>Target Applications</span>
                </h3>
                <ul className="space-y-2.5 text-sm text-[#5B6470] dark:text-[#94A3B8]">
                  {category.applications.map((app) => (
                    <li key={app} className="flex items-start gap-2.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#B51224] mt-2 shrink-0" />
                      <span>{app}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="p-6 rounded-xl border border-[#E8EDF2] dark:border-white/10 bg-white dark:bg-[#151B24]">
                <h3 className="font-display text-base font-bold text-[#171C24] dark:text-white mb-4">
                  Engineering &amp; Design Features
                </h3>
                <ul className="space-y-2.5 text-sm text-[#5B6470] dark:text-[#94A3B8]">
                  {category.technicalFeatures.map((feat) => (
                    <li key={feat} className="flex items-start gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-[#B51224] mt-0.5 shrink-0" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Primary Enquiry CTA Box */}
            <div className="p-6 sm:p-8 rounded-xl bg-[#171C24] text-white border border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
              <div>
                <h3 className="font-display text-lg font-bold">Need volume pricing or OEM specification sheets?</h3>
                <p className="text-sm text-[#E8EDF2]/80 mt-1">
                  Submit a requirement for {category.name} and our commercial engineering desk will follow up.
                </p>
              </div>
              <motion.button
                type="button"
                whileHover={{ y: -1 }}
                whileTap={{ scale: 0.96 }}
                onClick={() => onEnquireProduct(category.name)}
                className="inline-flex items-center justify-center gap-2 px-6 py-3 min-h-[44px] rounded-lg bg-[#B51224] hover:bg-[#960D1C] text-white text-sm font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer"
              >
                <span>Request Quote</span>
                <ArrowRight className="w-4 h-4" />
              </motion.button>
            </div>
          </div>
        </div>

        {/* Related Categories in Segment */}
        {relatedCategories.length > 0 && (
          <div className="mt-16 pt-12 border-t border-[#E8EDF2] dark:border-white/10">
            <h2 className="font-display text-xl font-bold text-[#171C24] dark:text-white mb-6">
              Related {category.segment} Solutions
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {relatedCategories.map((rel) => (
                <motion.div
                  key={rel.slug}
                  whileHover={{ y: -3 }}
                  whileTap={{ scale: 0.99 }}
                  className="group rounded-xl border border-[#E8EDF2] dark:border-white/10 bg-white dark:bg-[#151B24] overflow-hidden hover:border-[#B51224]/45 hover:shadow-lg transition-all duration-200 flex flex-col"
                >
                  <BatteryHardwareVisual
                    variant={rel.visualVariant}
                    imagePath={rel.imagePath}
                    alt={rel.name}
                    className="aspect-[4/3] w-full"
                  />
                  <div className="p-5 flex-1 flex flex-col justify-between">
                    <div>
                      <p className="text-xs font-medium text-[#5B6470] dark:text-[#94A3B8]">
                        {rel.segment} <span aria-hidden="true">·</span> {rel.chemistrySummary}
                      </p>
                      <h3 className="font-display text-lg font-bold text-[#171C24] dark:text-white mt-1">{rel.name}</h3>
                      <p className="text-sm text-[#5B6470] dark:text-[#94A3B8] mt-2 line-clamp-2">{rel.shortDescription}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedModelIndex(0);
                        onSelectCategory(rel);
                      }}
                      className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-[#B51224] hover:text-[#960D1C] cursor-pointer"
                    >
                      <span>View Products</span>
                      <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
                    </button>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        )}
      </div>
    </motion.section>
  );
}
