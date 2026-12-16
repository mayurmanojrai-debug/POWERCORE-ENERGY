import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  AlertCircle,
  Building2,
  CheckCircle2,
  Loader2,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  TrendingUp,
  Truck,
} from 'lucide-react';
import { PRODUCT_CATEGORIES } from '../data/catalog';

interface FormsSectionProps {
  preselectedProductCategory?: string;
}

interface SubmissionReceipt {
  referenceCode: string;
  createdAt: string;
  summary: string;
}

const BUSINESS_TYPES = [
  'Regional Distributor',
  'Authorized Retail Dealer',
  'Fleet & OEM Partner',
  'Solar & EPC Integrator',
  'Institutional Reseller',
];

function validateEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim());
}

function validatePhone(phone: string): boolean {
  const digits = phone.replace(/\D/g, '');
  return digits.length >= 7 && digits.length <= 16 && /^[+\d\s().-]+$/.test(phone.trim());
}

const INPUT_CLASS =
  'w-full px-3.5 py-2.5 min-h-[42px] rounded-lg border border-[#E8EDF2] dark:border-white/15 bg-[#F8FAFC] dark:bg-[#0E1218] text-sm text-[#171C24] dark:text-white placeholder:text-[#5B6470]/70 dark:placeholder:text-[#94A3B8]/60 focus:bg-white dark:focus:bg-[#11161E] focus:outline-none focus:border-[#B51224] transition-colors';

export function FormsSection({ preselectedProductCategory }: FormsSectionProps) {
  const [dealerForm, setDealerForm] = useState({
    businessName: '',
    contactPerson: '',
    phone: '',
    email: '',
    location: '',
    businessType: BUSINESS_TYPES[0],
  });
  const [dealerLoading, setDealerLoading] = useState(false);
  const [dealerError, setDealerError] = useState<string | null>(null);
  const [dealerReceipt, setDealerReceipt] = useState<SubmissionReceipt | null>(null);

  const [enquiryForm, setEnquiryForm] = useState({
    customerName: '',
    phone: '',
    email: '',
    productCategory: preselectedProductCategory || PRODUCT_CATEGORIES[0].name,
    quantityRequirement: '',
    location: '',
    message: '',
  });
  const [enquiryLoading, setEnquiryLoading] = useState(false);
  const [enquiryError, setEnquiryError] = useState<string | null>(null);
  const [enquiryReceipt, setEnquiryReceipt] = useState<SubmissionReceipt | null>(null);

  useEffect(() => {
    if (preselectedProductCategory) {
      setEnquiryForm((prev) => ({
        ...prev,
        productCategory: preselectedProductCategory,
      }));
      setEnquiryReceipt(null);
    }
  }, [preselectedProductCategory]);

  const handleDealerSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setDealerError(null);

    if (dealerForm.businessName.trim().length < 2) {
      setDealerError('Please enter your business or company name.');
      return;
    }
    if (dealerForm.contactPerson.trim().length < 2) {
      setDealerError('Please enter the primary contact person name.');
      return;
    }
    if (!validatePhone(dealerForm.phone)) {
      setDealerError('Please provide a valid phone number (7–16 digits).');
      return;
    }
    if (!validateEmail(dealerForm.email)) {
      setDealerError('Please provide a valid business email address.');
      return;
    }
    if (dealerForm.location.trim().length < 2) {
      setDealerError('Please enter your city, district, or state.');
      return;
    }

    setDealerLoading(true);
    try {
      const response = await fetch('/api/dealers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(dealerForm),
      });
      const data = (await response.json()) as {
        error?: string;
        referenceCode?: string;
        createdAt?: string;
        businessType?: string;
      };
      if (!response.ok || !data.referenceCode) {
        throw new Error(data.error || 'Unable to submit dealer enquiry.');
      }

      setDealerReceipt({
        referenceCode: data.referenceCode,
        createdAt: data.createdAt || new Date().toISOString(),
        summary: `${dealerForm.businessName.trim()} (${data.businessType || dealerForm.businessType})`,
      });
      setDealerForm({
        businessName: '',
        contactPerson: '',
        phone: '',
        email: '',
        location: '',
        businessType: BUSINESS_TYPES[0],
      });
    } catch (err) {
      setDealerError(err instanceof Error ? err.message : 'Network error. Please try again.');
    } finally {
      setDealerLoading(false);
    }
  };

  const handleEnquirySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setEnquiryError(null);

    if (enquiryForm.customerName.trim().length < 2) {
      setEnquiryError('Please enter your full name.');
      return;
    }
    if (!validatePhone(enquiryForm.phone)) {
      setEnquiryError('Please enter a valid contact phone number (7–16 digits).');
      return;
    }
    if (!validateEmail(enquiryForm.email)) {
      setEnquiryError('Please enter a valid email address.');
      return;
    }
    if (!enquiryForm.quantityRequirement.trim()) {
      setEnquiryError('Please specify an estimated quantity requirement.');
      return;
    }
    if (enquiryForm.location.trim().length < 2) {
      setEnquiryError('Please enter your city or delivery location.');
      return;
    }
    if (enquiryForm.message.trim().length < 5) {
      setEnquiryError('Please enter brief application or specification notes.');
      return;
    }

    setEnquiryLoading(true);
    try {
      const response = await fetch('/api/enquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(enquiryForm),
      });
      const data = (await response.json()) as {
        error?: string;
        referenceCode?: string;
        createdAt?: string;
        productCategory?: string;
      };
      if (!response.ok || !data.referenceCode) {
        throw new Error(data.error || 'Unable to submit enquiry.');
      }

      setEnquiryReceipt({
        referenceCode: data.referenceCode,
        createdAt: data.createdAt || new Date().toISOString(),
        summary: `${data.productCategory || enquiryForm.productCategory} — Qty: ${enquiryForm.quantityRequirement.trim()}`,
      });
      setEnquiryForm({
        customerName: '',
        phone: '',
        email: '',
        productCategory: preselectedProductCategory || PRODUCT_CATEGORIES[0].name,
        quantityRequirement: '',
        location: '',
        message: '',
      });
    } catch (err) {
      setEnquiryError(err instanceof Error ? err.message : 'Network error. Please try again.');
    } finally {
      setEnquiryLoading(false);
    }
  };

  return (
    <>
      {/* BECOME A DEALER SECTION */}
      <section id="become-a-dealer" className="py-16 sm:py-24 bg-[#171C24] text-white relative overflow-hidden">
        <div className="absolute inset-0 bg-industrial-grid opacity-40 pointer-events-none" />
        <div className="relative max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            {/* Left Partnership Value Proposition */}
            <div className="lg:col-span-5 space-y-6">
              <div>
                <p className="text-xs font-semibold tracking-wider text-[#B51224] mb-2">
                  Dealer &amp; Distributor Network
                </p>
                <h2 className="font-display text-2xl sm:text-4xl font-extrabold tracking-tight text-white text-balance">
                  Partner with POWERCORE ENERGY across your territory.
                </h2>
                <p className="mt-4 text-sm sm:text-base text-[#E8EDF2]/80 leading-relaxed">
                  We are onboarding regional distributors, retail battery dealers, solar EPCs, and commercial fleet partners with structured territory support and direct engineering assistance.
                </p>
              </div>

              <div className="space-y-4 pt-2 border-t border-white/10">
                <div className="flex items-start gap-3.5 pt-2">
                  <div className="w-9 h-9 rounded-lg bg-white/10 flex items-center justify-center shrink-0">
                    <TrendingUp className="w-4 h-4 text-[#B51224]" />
                  </div>
                  <div>
                    <h3 className="font-display text-sm font-bold text-white">Structured Distributor Margins</h3>
                    <p className="text-xs sm:text-sm text-[#E8EDF2]/75 mt-0.5">
                      Transparent tier pricing for retail outlets, regional stockists, and OEM integrators.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <div className="w-9 h-9 rounded-lg bg-white/10 flex items-center justify-center shrink-0">
                    <ShieldCheck className="w-4 h-4 text-[#B51224]" />
                  </div>
                  <div>
                    <h3 className="font-display text-sm font-bold text-white">Co-Branded Technical &amp; Marketing Support</h3>
                    <p className="text-xs sm:text-sm text-[#E8EDF2]/75 mt-0.5">
                      Showroom display stands, spec catalogs, and rapid warranty claim registration.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <div className="w-9 h-9 rounded-lg bg-white/10 flex items-center justify-center shrink-0">
                    <Truck className="w-4 h-4 text-[#B51224]" />
                  </div>
                  <div>
                    <h3 className="font-display text-sm font-bold text-white">Scheduled Dispatch &amp; Stock Planning</h3>
                    <p className="text-xs sm:text-sm text-[#E8EDF2]/75 mt-0.5">
                      Direct factory-to-hub pallet fulfillment across all 10 product lines.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Dealer Registration Form */}
            <div className="lg:col-span-7 rounded-xl bg-white dark:bg-[#151B24] text-[#171C24] dark:text-white border border-transparent dark:border-white/10 p-6 sm:p-8 lg:p-10 shadow-xl">
              <div className="mb-6">
                <h3 className="font-display text-xl sm:text-2xl font-bold text-[#171C24] dark:text-white">
                  Distributor &amp; Dealer Application
                </h3>
                <p className="text-sm text-[#5B6470] dark:text-[#94A3B8] mt-1">
                  Submit your business profile to begin territory onboarding. Applications are logged directly to our partner desk.
                </p>
              </div>

              {dealerReceipt ? (
                <motion.div
                  initial={{ opacity: 0, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="rounded-xl border border-emerald-200 dark:border-emerald-500/30 bg-emerald-50 dark:bg-emerald-950/40 p-6 space-y-3"
                  role="status"
                >
                  <div className="flex items-center gap-2.5 text-emerald-800 dark:text-emerald-300 font-display font-bold text-base">
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                    <span>Dealer Application Saved</span>
                  </div>
                  <p className="text-sm text-emerald-900 dark:text-emerald-100">
                    Thank you. Your partnership registration for <strong>{dealerReceipt.summary}</strong> has been saved.
                  </p>
                  <p className="text-xs font-mono-tabular text-emerald-800 dark:text-emerald-300">
                    Reference ID: <strong>{dealerReceipt.referenceCode}</strong>
                  </p>
                  <button
                    type="button"
                    onClick={() => setDealerReceipt(null)}
                    className="mt-2 inline-flex items-center px-4 py-2 rounded-lg bg-[#171C24] dark:bg-[#B51224] text-white text-xs font-semibold cursor-pointer active:scale-95 transition-transform"
                  >
                    Submit Another Application
                  </button>
                </motion.div>
              ) : (
                <form onSubmit={handleDealerSubmit} noValidate className="space-y-4">
                  {dealerError && (
                    <div
                      role="alert"
                      className="p-3.5 rounded-lg bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-500/40 text-red-800 dark:text-red-200 text-xs sm:text-sm flex items-start gap-2.5"
                    >
                      <AlertCircle className="w-4 h-4 text-[#B51224] shrink-0 mt-0.5" />
                      <span>{dealerError}</span>
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="dealer-business-name" className="block text-xs font-semibold text-[#171C24] dark:text-[#E8EDF2] mb-1.5">
                        Business Name *
                      </label>
                      <input
                        id="dealer-business-name"
                        type="text"
                        required
                        value={dealerForm.businessName}
                        onChange={(e) => setDealerForm((f) => ({ ...f, businessName: e.target.value }))}
                        placeholder="e.g. Apex Power Distributors Pvt. Ltd."
                        className={INPUT_CLASS}
                      />
                    </div>

                    <div>
                      <label htmlFor="dealer-contact-person" className="block text-xs font-semibold text-[#171C24] dark:text-[#E8EDF2] mb-1.5">
                        Contact Person *
                      </label>
                      <input
                        id="dealer-contact-person"
                        type="text"
                        required
                        value={dealerForm.contactPerson}
                        onChange={(e) => setDealerForm((f) => ({ ...f, contactPerson: e.target.value }))}
                        placeholder="Full name"
                        className={INPUT_CLASS}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="dealer-phone" className="block text-xs font-semibold text-[#171C24] dark:text-[#E8EDF2] mb-1.5">
                        Phone Number *
                      </label>
                      <input
                        id="dealer-phone"
                        type="tel"
                        required
                        value={dealerForm.phone}
                        onChange={(e) => setDealerForm((f) => ({ ...f, phone: e.target.value }))}
                        placeholder="+1 555 234 5678"
                        className={INPUT_CLASS}
                      />
                    </div>

                    <div>
                      <label htmlFor="dealer-email" className="block text-xs font-semibold text-[#171C24] dark:text-[#E8EDF2] mb-1.5">
                        Business Email *
                      </label>
                      <input
                        id="dealer-email"
                        type="email"
                        required
                        value={dealerForm.email}
                        onChange={(e) => setDealerForm((f) => ({ ...f, email: e.target.value }))}
                        placeholder="partner@company.com"
                        className={INPUT_CLASS}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="dealer-location" className="block text-xs font-semibold text-[#171C24] dark:text-[#E8EDF2] mb-1.5">
                        City / Territory Location *
                      </label>
                      <input
                        id="dealer-location"
                        type="text"
                        required
                        value={dealerForm.location}
                        onChange={(e) => setDealerForm((f) => ({ ...f, location: e.target.value }))}
                        placeholder="City, State / Region"
                        className={INPUT_CLASS}
                      />
                    </div>

                    <div>
                      <label htmlFor="dealer-business-type" className="block text-xs font-semibold text-[#171C24] dark:text-[#E8EDF2] mb-1.5">
                        Business Type *
                      </label>
                      <select
                        id="dealer-business-type"
                        value={dealerForm.businessType}
                        onChange={(e) => setDealerForm((f) => ({ ...f, businessType: e.target.value }))}
                        className={INPUT_CLASS}
                      >
                        {BUSINESS_TYPES.map((type) => (
                          <option key={type} value={type}>
                            {type}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="pt-2">
                    <motion.button
                      type="submit"
                      whileHover={{ y: -1 }}
                      whileTap={{ scale: 0.96 }}
                      disabled={dealerLoading}
                      className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3 min-h-[44px] rounded-lg bg-[#B51224] hover:bg-[#960D1C] disabled:opacity-60 text-white text-sm font-semibold transition-colors cursor-pointer"
                    >
                      {dealerLoading && <Loader2 className="w-4 h-4 animate-spin" />}
                      <span>{dealerLoading ? 'Submitting Application...' : 'Join Our Network'}</span>
                    </motion.button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* CUSTOMER ENQUIRY SYSTEM & CONTACT US SECTION */}
      <section id="contact" className="py-16 sm:py-24 bg-[#F8FAFC] dark:bg-[#0E1218] transition-colors duration-200">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            {/* Left Contact Info */}
            <div className="lg:col-span-5 space-y-6">
              <div>
                <p className="text-xs font-semibold tracking-wider text-[#B51224] mb-2">Contact &amp; Sales Desk</p>
                <h2 className="font-display text-2xl sm:text-4xl font-extrabold tracking-tight text-[#171C24] dark:text-white text-balance">
                  Request a product quote or technical consultation.
                </h2>
                <p className="mt-4 text-sm sm:text-base text-[#5B6470] dark:text-[#94A3B8] leading-relaxed">
                  Whether you require a single residential inverter replacement or bulk fleet/industrial battery procurement, every enquiry is stored and routed with a tracked reference number.
                </p>
              </div>

              <div className="rounded-xl border border-[#E8EDF2] dark:border-white/10 bg-white dark:bg-[#151B24] p-6 space-y-5">
                <div className="flex items-start gap-3.5">
                  <Building2 className="w-5 h-5 text-[#B51224] shrink-0 mt-0.5" />
                  <div>
                    <p className="font-display text-sm font-bold text-[#171C24] dark:text-white">Corporate Office (Placeholder)</p>
                    <p className="text-sm text-[#5B6470] dark:text-[#94A3B8] mt-0.5">
                      Plot 42, Industrial Energy Park, Sector IV<br />
                      (Placeholder HQ address pending final plant registration)
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <Mail className="w-5 h-5 text-[#B51224] shrink-0 mt-0.5" />
                  <div>
                    <p className="font-display text-sm font-bold text-[#171C24] dark:text-white">Email</p>
                    <p className="text-sm text-[#5B6470] dark:text-[#94A3B8] mt-0.5">enquiries@powercore-energy.example</p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <Phone className="w-5 h-5 text-[#B51224] shrink-0 mt-0.5" />
                  <div>
                    <p className="font-display text-sm font-bold text-[#171C24] dark:text-white">Commercial Helpline (Placeholder)</p>
                    <p className="text-sm font-mono-tabular text-[#5B6470] dark:text-[#94A3B8] mt-0.5">+1 (800) 555-0194</p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <MapPin className="w-5 h-5 text-[#B51224] shrink-0 mt-0.5" />
                  <div>
                    <p className="font-display text-sm font-bold text-[#171C24] dark:text-white">Business Hours</p>
                    <p className="text-sm text-[#5B6470] dark:text-[#94A3B8] mt-0.5">Mon – Sat, 09:00 – 18:00 Local Time</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Customer Enquiry Form */}
            <div id="enquiry-form" className="lg:col-span-7 rounded-xl bg-white dark:bg-[#151B24] border border-[#E8EDF2] dark:border-white/10 p-6 sm:p-8 lg:p-10 shadow-sm">
              <div className="mb-6">
                <h3 className="font-display text-xl sm:text-2xl font-bold text-[#171C24] dark:text-white">
                  Customer &amp; Bulk Quote Enquiry
                </h3>
                <p className="text-sm text-[#5B6470] dark:text-[#94A3B8] mt-1">
                  All fields marked * are required. Submissions are validated and persisted directly to our database.
                </p>
              </div>

              {enquiryReceipt ? (
                <motion.div
                  initial={{ opacity: 0, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="rounded-xl border border-emerald-200 dark:border-emerald-500/30 bg-emerald-50 dark:bg-emerald-950/40 p-6 space-y-3"
                  role="status"
                >
                  <div className="flex items-center gap-2.5 text-emerald-800 dark:text-emerald-300 font-display font-bold text-base">
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                    <span>Enquiry Submitted &amp; Recorded</span>
                  </div>
                  <p className="text-sm text-emerald-900 dark:text-emerald-100">
                    Your enquiry for <strong>{enquiryReceipt.summary}</strong> has been saved in our system.
                  </p>
                  <p className="text-xs font-mono-tabular text-emerald-800 dark:text-emerald-300">
                    Reference ID: <strong>{enquiryReceipt.referenceCode}</strong>
                  </p>
                  <button
                    type="button"
                    onClick={() => setEnquiryReceipt(null)}
                    className="mt-2 inline-flex items-center px-4 py-2 rounded-lg bg-[#171C24] dark:bg-[#B51224] text-white text-xs font-semibold cursor-pointer active:scale-95 transition-transform"
                  >
                    Submit Another Enquiry
                  </button>
                </motion.div>
              ) : (
                <form onSubmit={handleEnquirySubmit} noValidate className="space-y-4">
                  {enquiryError && (
                    <div
                      role="alert"
                      className="p-3.5 rounded-lg bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-500/40 text-red-800 dark:text-red-200 text-xs sm:text-sm flex items-start gap-2.5"
                    >
                      <AlertCircle className="w-4 h-4 text-[#B51224] shrink-0 mt-0.5" />
                      <span>{enquiryError}</span>
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="enquiry-name" className="block text-xs font-semibold text-[#171C24] dark:text-[#E8EDF2] mb-1.5">
                        Customer Name *
                      </label>
                      <input
                        id="enquiry-name"
                        type="text"
                        required
                        value={enquiryForm.customerName}
                        onChange={(e) => setEnquiryForm((f) => ({ ...f, customerName: e.target.value }))}
                        placeholder="Your full name"
                        className={INPUT_CLASS}
                      />
                    </div>

                    <div>
                      <label htmlFor="enquiry-phone" className="block text-xs font-semibold text-[#171C24] dark:text-[#E8EDF2] mb-1.5">
                        Phone Number *
                      </label>
                      <input
                        id="enquiry-phone"
                        type="tel"
                        required
                        value={enquiryForm.phone}
                        onChange={(e) => setEnquiryForm((f) => ({ ...f, phone: e.target.value }))}
                        placeholder="+1 555 010 9988"
                        className={INPUT_CLASS}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="enquiry-email" className="block text-xs font-semibold text-[#171C24] dark:text-[#E8EDF2] mb-1.5">
                        Email Address *
                      </label>
                      <input
                        id="enquiry-email"
                        type="email"
                        required
                        value={enquiryForm.email}
                        onChange={(e) => setEnquiryForm((f) => ({ ...f, email: e.target.value }))}
                        placeholder="name@company.com"
                        className={INPUT_CLASS}
                      />
                    </div>

                    <div>
                      <label htmlFor="enquiry-category" className="block text-xs font-semibold text-[#171C24] dark:text-[#E8EDF2] mb-1.5">
                        Product Category *
                      </label>
                      <select
                        id="enquiry-category"
                        value={enquiryForm.productCategory}
                        onChange={(e) => setEnquiryForm((f) => ({ ...f, productCategory: e.target.value }))}
                        className={INPUT_CLASS}
                      >
                        {PRODUCT_CATEGORIES.map((cat) => (
                          <option key={cat.slug} value={cat.name}>
                            {cat.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="enquiry-quantity" className="block text-xs font-semibold text-[#171C24] dark:text-[#E8EDF2] mb-1.5">
                        Quantity Requirement *
                      </label>
                      <input
                        id="enquiry-quantity"
                        type="text"
                        required
                        value={enquiryForm.quantityRequirement}
                        onChange={(e) => setEnquiryForm((f) => ({ ...f, quantityRequirement: e.target.value }))}
                        placeholder="e.g. 25 units / 2 pallets"
                        className={INPUT_CLASS}
                      />
                    </div>

                    <div>
                      <label htmlFor="enquiry-location" className="block text-xs font-semibold text-[#171C24] dark:text-[#E8EDF2] mb-1.5">
                        Location *
                      </label>
                      <input
                        id="enquiry-location"
                        type="text"
                        required
                        value={enquiryForm.location}
                        onChange={(e) => setEnquiryForm((f) => ({ ...f, location: e.target.value }))}
                        placeholder="City, State / Country"
                        className={INPUT_CLASS}
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="enquiry-message" className="block text-xs font-semibold text-[#171C24] dark:text-[#E8EDF2] mb-1.5">
                      Message / Application Requirements *
                    </label>
                    <textarea
                      id="enquiry-message"
                      rows={4}
                      required
                      value={enquiryForm.message}
                      onChange={(e) => setEnquiryForm((f) => ({ ...f, message: e.target.value }))}
                      placeholder="Specify voltage, capacity preference, delivery timeline, or installation application..."
                      className="w-full px-3.5 py-2.5 rounded-lg border border-[#E8EDF2] dark:border-white/15 bg-[#F8FAFC] dark:bg-[#0E1218] text-sm text-[#171C24] dark:text-white placeholder:text-[#5B6470]/70 dark:placeholder:text-[#94A3B8]/60 focus:bg-white dark:focus:bg-[#11161E] focus:outline-none focus:border-[#B51224] transition-colors"
                    />
                  </div>

                  <div className="pt-2">
                    <motion.button
                      type="submit"
                      whileHover={{ y: -1 }}
                      whileTap={{ scale: 0.96 }}
                      disabled={enquiryLoading}
                      className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3 min-h-[44px] rounded-lg bg-[#B51224] hover:bg-[#960D1C] disabled:opacity-60 text-white text-sm font-semibold transition-colors cursor-pointer"
                    >
                      {enquiryLoading && <Loader2 className="w-4 h-4 animate-spin" />}
                      <span>{enquiryLoading ? 'Saving Enquiry...' : 'Submit Enquiry'}</span>
                    </motion.button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
