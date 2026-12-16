import { useEffect, useState } from 'react';
import { Header } from './components/Header';
import { HomeSections } from './components/HomeSections';
import type { ThemeMode } from './components/HomeSections';
import { ProductDetailView } from './components/ProductDetailView';
import { FormsSection } from './components/FormsSection';
import { Footer } from './components/Footer';
import { AdminPortalModal, LegalModal } from './components/LegalAndAdminModals';
import { EnergyAssistant } from './components/EnergyAssistant';
import type { ProductCategory } from './data/catalog';

export default function App() {
  const [selectedCategory, setSelectedCategory] = useState<ProductCategory | null>(null);
  const [preselectedEnquiryCategory, setPreselectedEnquiryCategory] = useState<string | undefined>(undefined);
  const [legalDoc, setLegalDoc] = useState<'privacy' | 'terms' | null>(null);
  const [portalOpen, setPortalOpen] = useState(false);
  const [theme, setTheme] = useState<ThemeMode>(() => {
    if (typeof window !== 'undefined') {
      const saved = window.localStorage.getItem('powercore-theme');
      if (saved === 'dark' || saved === 'light') return saved;
    }
    return 'light';
  });

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('dark', theme === 'dark');
    window.localStorage.setItem('powercore-theme', theme);
  }, [theme]);

  const scrollToElement = (id: string) => {
    window.requestAnimationFrame(() => {
      const el = document.getElementById(id);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  };

  const handleNavigateSection = (sectionId: string) => {
    if (selectedCategory) {
      setSelectedCategory(null);
      window.setTimeout(() => scrollToElement(sectionId), 60);
    } else {
      scrollToElement(sectionId);
    }
  };

  const handleSelectProduct = (category: ProductCategory) => {
    setSelectedCategory(category);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleEnquireProduct = (categoryName: string) => {
    setPreselectedEnquiryCategory(categoryName);
    setSelectedCategory(null);
    window.setTimeout(() => scrollToElement('enquiry-form'), 80);
  };

  return (
    <div className="min-h-screen flex flex-col bg-white dark:bg-[#0E1218] text-[#171C24] dark:text-[#F1F5F9] transition-colors duration-200">
      <Header
        onNavigateSection={handleNavigateSection}
        onQuoteClick={() => handleNavigateSection('enquiry-form')}
      />

      <main className="flex-1">
        {selectedCategory ? (
          <ProductDetailView
            category={selectedCategory}
            onBackToCatalog={() => handleNavigateSection('products')}
            onSelectCategory={handleSelectProduct}
            onEnquireProduct={handleEnquireProduct}
          />
        ) : (
          <>
            <HomeSections
              theme={theme}
              onToggleTheme={setTheme}
              onSelectProduct={handleSelectProduct}
              onNavigateSection={handleNavigateSection}
            />
            <FormsSection preselectedProductCategory={preselectedEnquiryCategory} />
          </>
        )}
      </main>

      <Footer
        theme={theme}
        onToggleTheme={setTheme}
        onNavigateSection={handleNavigateSection}
        onSelectProduct={handleSelectProduct}
        onOpenLegal={(doc) => setLegalDoc(doc)}
        onOpenPortal={() => setPortalOpen(true)}
      />

      <EnergyAssistant
        currentCategoryName={selectedCategory?.name}
        onSelectProduct={handleSelectProduct}
        onNavigateSection={handleNavigateSection}
      />

      <LegalModal documentType={legalDoc} onClose={() => setLegalDoc(null)} />
      <AdminPortalModal open={portalOpen} onClose={() => setPortalOpen(false)} />
    </div>
  );
}
