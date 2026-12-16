import { useEffect, useState } from 'react';
import { AlertCircle, CheckCircle2, Lock, Loader2, RefreshCw, X } from 'lucide-react';

interface LegalModalProps {
  documentType: 'privacy' | 'terms' | null;
  onClose: () => void;
}

export function LegalModal({ documentType, onClose }: LegalModalProps) {
  if (!documentType) return null;

  const isPrivacy = documentType === 'privacy';

  return (
    <div
      className="fixed inset-0 z-50 bg-[#171C24]/75 backdrop-blur-sm flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="legal-modal-title"
    >
      <div className="bg-white dark:bg-[#151B24] rounded-xl max-w-2xl w-full max-h-[85vh] flex flex-col border border-[#E8EDF2] dark:border-white/10 shadow-2xl overflow-hidden">
        <div className="px-6 py-4 border-b border-[#E8EDF2] dark:border-white/10 flex items-center justify-between">
          <h2 id="legal-modal-title" className="font-display text-lg font-bold text-[#171C24] dark:text-white">
            {isPrivacy ? 'Privacy Policy' : 'Terms and Conditions'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="w-9 h-9 rounded-lg hover:bg-[#E8EDF2]/60 dark:hover:bg-white/10 flex items-center justify-center text-[#171C24] dark:text-white cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto space-y-4 text-sm leading-relaxed text-[#5B6470] dark:text-[#94A3B8]">
          {isPrivacy ? (
            <>
              <p>
                <strong className="text-[#171C24] dark:text-white">1. Data Collection:</strong> POWERCORE ENERGY collects only the contact, business, and product requirement information you voluntarily submit through our Customer Enquiry and Dealer Registration forms.
              </p>
              <p>
                <strong className="text-[#171C24] dark:text-white">2. Purpose of Processing:</strong> Submitted details are stored in our enquiry database solely to generate quotation responses, assign regional technical representatives, and evaluate distributor partnership requests.
              </p>
              <p>
                <strong className="text-[#171C24] dark:text-white">3. Data Protection &amp; Retention:</strong> Access to submitted customer and dealer records is restricted to authenticated administrative personnel. We do not sell or rent contact records to third-party brokers.
              </p>
              <p>
                <strong className="text-[#171C24] dark:text-white">4. Contact &amp; Deletion Requests:</strong> To request updates or removal of an enquiry record, email <span className="text-[#171C24] dark:text-white font-medium">enquiries@powercore-energy.example</span> with your submission Reference ID.
              </p>
            </>
          ) : (
            <>
              <p>
                <strong className="text-[#171C24] dark:text-white">1. Illustrative Product Information:</strong> All technical ratings, SKU designations, dimensions, and warranty tiers presented on this website are clearly labeled sample specifications provided for preliminary reference until certified production datasheets are released.
              </p>
              <p>
                <strong className="text-[#171C24] dark:text-white">2. Quotations &amp; Dealer Applications:</strong> Submitting a customer quote request or dealer partnership application does not constitute a binding commercial contract or exclusive territory grant until confirmed in writing by POWERCORE ENERGY.
              </p>
              <p>
                <strong className="text-[#171C24] dark:text-white">3. Facility &amp; Roadmap Disclosures:</strong> Distinctions between currently operational assembly/QA bays and proposed Phase II manufacturing expansions reflect current startup capability plans and are subject to project milestones.
              </p>
              <p>
                <strong className="text-[#171C24] dark:text-white">4. Intellectual Property:</strong> The POWERCORE ENERGY name, industrial brand marks, and product documentation remain the property of POWERCORE ENERGY.
              </p>
            </>
          )}
        </div>

        <div className="px-6 py-4 border-t border-[#E8EDF2] dark:border-white/10 bg-[#F8FAFC] dark:bg-[#1C2430] flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 rounded-lg bg-[#171C24] dark:bg-[#B51224] text-white text-sm font-semibold cursor-pointer active:scale-95 transition-transform"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

interface CustomerEnquiryItem {
  id: string;
  referenceCode: string;
  customerName: string;
  phone: string;
  email: string;
  productCategory: string;
  quantityRequirement: string;
  location: string;
  message: string;
  status: string;
  createdAt: string;
}

interface DealerApplicationItem {
  id: string;
  referenceCode: string;
  businessName: string;
  contactPerson: string;
  phone: string;
  email: string;
  location: string;
  businessType: string;
  status: string;
  createdAt: string;
}

interface AdminPortalModalProps {
  open: boolean;
  onClose: () => void;
}

export function AdminPortalModal({ open, onClose }: AdminPortalModalProps) {
  const [token, setToken] = useState<string | null>(null);
  const [configured, setConfigured] = useState<boolean | null>(null);
  const [engine, setEngine] = useState<string>('sqlite');
  const [passcode, setPasscode] = useState('');
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const [activeTab, setActiveTab] = useState<'enquiries' | 'dealers'>('enquiries');
  const [recordsLoading, setRecordsLoading] = useState(false);
  const [enquiries, setEnquiries] = useState<CustomerEnquiryItem[]>([]);
  const [dealers, setDealers] = useState<DealerApplicationItem[]>([]);

  useEffect(() => {
    if (!open) return;
    setAuthError(null);
    fetch('/api/admin/status')
      .then((res) => res.json())
      .then((data: { configured?: boolean; engine?: string }) => {
        setConfigured(Boolean(data.configured));
        if (data.engine) setEngine(data.engine);
      })
      .catch(() => {
        setAuthError('Unable to reach server portal.');
      });
  }, [open]);

  const fetchRecords = async (authToken: string) => {
    setRecordsLoading(true);
    try {
      const res = await fetch('/api/admin/records', {
        headers: { Authorization: `Bearer ${authToken}` },
      });
      if (!res.ok) {
        if (res.status === 401) {
          setToken(null);
          return;
        }
        throw new Error('Failed to load records');
      }
      const data = (await res.json()) as {
        enquiries: CustomerEnquiryItem[];
        dealers: DealerApplicationItem[];
        engine?: string;
      };
      setEnquiries(data.enquiries || []);
      setDealers(data.dealers || []);
      if (data.engine) setEngine(data.engine);
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Unable to load records.');
    } finally {
      setRecordsLoading(false);
    }
  };

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthLoading(true);
    try {
      const endpoint = configured ? '/api/admin/login' : '/api/admin/setup';
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passcode }),
      });
      const data = (await res.json()) as { token?: string; error?: string };
      if (!res.ok || !data.token) {
        throw new Error(data.error || 'Authentication failed.');
      }
      setToken(data.token);
      setConfigured(true);
      setPasscode('');
      await fetchRecords(data.token);
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Unable to sign in.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleStatusChange = async (type: 'enquiry' | 'dealer', id: string, status: string) => {
    if (!token) return;
    try {
      const res = await fetch(`/api/admin/records/${type}/${id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status }),
      });
      if (res.ok) {
        await fetchRecords(token);
      }
    } catch {
      // ignore transient error
    }
  };

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-[#171C24]/75 backdrop-blur-sm flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="admin-portal-title"
    >
      <div className="bg-white dark:bg-[#151B24] rounded-xl max-w-4xl w-full max-h-[88vh] flex flex-col border border-[#E8EDF2] dark:border-white/10 shadow-2xl overflow-hidden">
        <div className="px-6 py-4 border-b border-[#E8EDF2] dark:border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Lock className="w-4 h-4 text-[#B51224]" />
            <h2 id="admin-portal-title" className="font-display text-lg font-bold text-[#171C24] dark:text-white">
              Enquiry &amp; Partner Records Portal
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close records portal"
            className="w-9 h-9 rounded-lg hover:bg-[#E8EDF2]/60 dark:hover:bg-white/10 flex items-center justify-center text-[#171C24] dark:text-white cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto flex-1">
          {!token ? (
            <form onSubmit={handleAuthSubmit} className="max-w-md mx-auto py-6 space-y-4">
              <div className="text-center space-y-1.5">
                <h3 className="font-display text-lg font-bold text-[#171C24] dark:text-white">
                  {configured === false ? 'Set Up Portal Passcode' : 'Administrator Sign-In'}
                </h3>
                <p className="text-xs sm:text-sm text-[#5B6470] dark:text-[#94A3B8]">
                  {configured === false
                    ? 'First-time setup: choose a passcode (min 8 characters) to protect customer and dealer enquiry records.'
                    : 'Enter your administrator passcode to inspect saved customer enquiries and dealer applications.'}
                </p>
              </div>

              {authError && (
                <div role="alert" className="p-3 rounded-lg bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-500/40 text-red-800 dark:text-red-200 text-xs flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 text-[#B51224] shrink-0 mt-0.5" />
                  <span>{authError}</span>
                </div>
              )}

              <div>
                <label htmlFor="portal-passcode" className="block text-xs font-semibold text-[#171C24] dark:text-[#E8EDF2] mb-1.5">
                  Passcode
                </label>
                <input
                  id="portal-passcode"
                  type="password"
                  required
                  minLength={configured === false ? 8 : 1}
                  value={passcode}
                  onChange={(e) => setPasscode(e.target.value)}
                  placeholder={configured === false ? 'Minimum 8 characters' : 'Enter passcode'}
                  className="w-full px-3.5 py-2.5 min-h-[42px] rounded-lg border border-[#E8EDF2] dark:border-white/15 bg-[#F8FAFC] dark:bg-[#0E1218] text-sm text-[#171C24] dark:text-white focus:bg-white dark:focus:bg-[#11161E] focus:outline-none focus:border-[#B51224]"
                />
              </div>

              <button
                type="submit"
                disabled={authLoading || configured === null}
                className="w-full py-2.5 min-h-[42px] rounded-lg bg-[#B51224] hover:bg-[#960D1C] text-white text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer active:scale-[0.98] transition-transform"
              >
                {authLoading && <Loader2 className="w-4 h-4 animate-spin" />}
                <span>{configured === false ? 'Claim & Open Portal' : 'Unlock Records'}</span>
              </button>
            </form>
          ) : (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="inline-flex items-center gap-1 p-1 bg-[#E8EDF2] dark:bg-[#1C2430] rounded-lg">
                  <button
                    type="button"
                    onClick={() => setActiveTab('enquiries')}
                    className={`px-3.5 py-1.5 rounded-md text-xs font-semibold cursor-pointer ${
                      activeTab === 'enquiries'
                        ? 'bg-white dark:bg-[#B51224] text-[#171C24] dark:text-white shadow-sm'
                        : 'text-[#5B6470] dark:text-[#94A3B8]'
                    }`}
                  >
                    Customer Enquiries ({enquiries.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('dealers')}
                    className={`px-3.5 py-1.5 rounded-md text-xs font-semibold cursor-pointer ${
                      activeTab === 'dealers'
                        ? 'bg-white dark:bg-[#B51224] text-[#171C24] dark:text-white shadow-sm'
                        : 'text-[#5B6470] dark:text-[#94A3B8]'
                    }`}
                  >
                    Dealer Applications ({dealers.length})
                  </button>
                </div>

                <div className="flex items-center gap-3 text-xs text-[#5B6470] dark:text-[#94A3B8]">
                  <span>
                    Storage: <strong className="text-[#171C24] dark:text-white uppercase">{engine}</strong>
                  </span>
                  <button
                    type="button"
                    onClick={() => fetchRecords(token)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#E8EDF2] dark:border-white/15 text-[#171C24] dark:text-white font-medium hover:bg-[#F8FAFC] dark:hover:bg-white/5 cursor-pointer"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${recordsLoading ? 'animate-spin' : ''}`} />
                    <span>Refresh</span>
                  </button>
                </div>
              </div>

              {recordsLoading ? (
                <div className="py-12 text-center text-sm text-[#5B6470] dark:text-[#94A3B8] flex items-center justify-center gap-2">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Loading persisted records...</span>
                </div>
              ) : activeTab === 'enquiries' ? (
                enquiries.length === 0 ? (
                  <p className="py-10 text-center text-sm text-[#5B6470] dark:text-[#94A3B8]">
                    No customer enquiries submitted yet.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {enquiries.map((item) => (
                      <div key={item.id} className="p-4 rounded-xl border border-[#E8EDF2] dark:border-white/10 bg-[#F8FAFC] dark:bg-[#1C2430] space-y-2">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <span className="font-mono-tabular text-xs font-semibold text-[#B51224]">
                              {item.referenceCode}
                            </span>
                            <span className="mx-2 text-[#5B6470]">·</span>
                            <span className="font-display font-bold text-sm text-[#171C24] dark:text-white">
                              {item.customerName}
                            </span>
                          </div>
                          <select
                            aria-label={`Status for ${item.referenceCode}`}
                            value={item.status}
                            onChange={(e) => handleStatusChange('enquiry', item.id, e.target.value)}
                            className="px-2.5 py-1 rounded border border-[#E8EDF2] dark:border-white/15 bg-white dark:bg-[#0E1218] text-xs font-semibold text-[#171C24] dark:text-white"
                          >
                            <option value="new">New</option>
                            <option value="reviewed">Reviewed</option>
                            <option value="contacted">Contacted</option>
                          </select>
                        </div>
                        <p className="text-xs text-[#5B6470] dark:text-[#94A3B8]">
                          <strong className="text-[#171C24] dark:text-white">{item.productCategory}</strong> · Qty: {item.quantityRequirement} · {item.location}
                        </p>
                        <p className="text-xs text-[#5B6470] dark:text-[#94A3B8]">
                          {item.email} · {item.phone}
                        </p>
                        <p className="text-xs text-[#171C24] dark:text-[#E8EDF2] bg-white dark:bg-[#0E1218] p-2.5 rounded border border-[#E8EDF2] dark:border-white/10">
                          {item.message}
                        </p>
                      </div>
                    ))}
                  </div>
                )
              ) : dealers.length === 0 ? (
                <p className="py-10 text-center text-sm text-[#5B6470] dark:text-[#94A3B8]">
                  No dealer applications submitted yet.
                </p>
              ) : (
                <div className="space-y-3">
                  {dealers.map((item) => (
                    <div key={item.id} className="p-4 rounded-xl border border-[#E8EDF2] dark:border-white/10 bg-[#F8FAFC] dark:bg-[#1C2430] space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <span className="font-mono-tabular text-xs font-semibold text-[#B51224]">
                            {item.referenceCode}
                          </span>
                          <span className="mx-2 text-[#5B6470]">·</span>
                          <span className="font-display font-bold text-sm text-[#171C24] dark:text-white">
                            {item.businessName}
                          </span>
                        </div>
                        <select
                          aria-label={`Status for ${item.referenceCode}`}
                          value={item.status}
                          onChange={(e) => handleStatusChange('dealer', item.id, e.target.value)}
                          className="px-2.5 py-1 rounded border border-[#E8EDF2] dark:border-white/15 bg-white dark:bg-[#0E1218] text-xs font-semibold text-[#171C24] dark:text-white"
                        >
                          <option value="new">New</option>
                          <option value="reviewed">Reviewed</option>
                          <option value="contacted">Contacted</option>
                        </select>
                      </div>
                      <p className="text-xs text-[#5B6470] dark:text-[#94A3B8]">
                        <strong className="text-[#171C24] dark:text-white">{item.businessType}</strong> · Contact: {item.contactPerson} · {item.location}
                      </p>
                      <p className="text-xs text-[#5B6470] dark:text-[#94A3B8]">
                        {item.email} · {item.phone}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        <div className="px-6 py-3.5 border-t border-[#E8EDF2] dark:border-white/10 bg-[#F8FAFC] dark:bg-[#1C2430] flex items-center justify-between text-xs text-[#5B6470] dark:text-[#94A3B8]">
          <span className="inline-flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5 text-[#B51224]" />
            <span>Protected records view</span>
          </span>
          {token && (
            <button
              type="button"
              onClick={() => setToken(null)}
              className="font-semibold text-[#171C24] dark:text-white hover:underline cursor-pointer"
            >
              Lock Portal
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
