import React, { useEffect, useState } from 'react';
import {
  ClientRecord,
  ClientStatus,
  CustomCommission,
  DesignerApplication,
  DesignerStatus,
  ImportedExcelData,
  LicensingProfile,
  OrderRecord,
  PurchasedLogo,
  StudioContact,
} from '../types/kalamark';
import { buildVectorSvg, triggerAssetDownload } from '../utils/download';
import {
  buildCustomerSummaryRows,
  exportCustomerCsv,
  exportCustomerExcel,
  parseCustomerExcelFile,
} from '../utils/excelExport';
import { ProtectedImage } from './ProtectedImage';

interface DashboardPageProps {
  purchasedLogos: PurchasedLogo[];
  commissions: CustomCommission[];
  orders: OrderRecord[];
  clients: ClientRecord[];
  designerApplications: DesignerApplication[];
  profile: LicensingProfile;
  studioContact: StudioContact;
  importedExcel: ImportedExcelData | null;
  onApproveProof: (id: string) => void;
  onSubmitRevision: (id: string, note: string) => void;
  onSaveProfile: (profile: LicensingProfile) => void;
  onSaveStudioContact: (contact: StudioContact) => void;
  onAddClient: (client: Omit<ClientRecord, 'id' | 'addedDate'>) => void;
  onUpdateClientStatus: (id: string, status: ClientStatus) => void;
  onDeleteClient: (id: string) => void;
  onUpdateDesignerStatus: (id: string, status: DesignerStatus) => void;
  onDeleteDesignerApplication: (id: string) => void;
  onConnectExcel: (data: ImportedExcelData) => void;
  onDisconnectExcel: () => void;
  onShowToast: (message: string) => void;
}

type VaultFilter = 'all' | 'ready' | 'proof';

export const DashboardPage: React.FC<DashboardPageProps> = ({
  purchasedLogos,
  commissions,
  orders,
  clients,
  designerApplications,
  profile,
  studioContact,
  importedExcel,
  onApproveProof,
  onSubmitRevision,
  onSaveProfile,
  onSaveStudioContact,
  onAddClient,
  onUpdateClientStatus,
  onDeleteClient,
  onUpdateDesignerStatus,
  onDeleteDesignerApplication,
  onConnectExcel,
  onDisconnectExcel,
  onShowToast,
}) => {
  const [vaultFilter, setVaultFilter] = useState<VaultFilter>('all');
  const [deliveryEmail, setDeliveryEmail] = useState(profile.email);
  const [entityName, setEntityName] = useState(profile.entityName);
  const [supportPhone, setSupportPhone] = useState(studioContact.phone);
  const [receivingEmail, setReceivingEmail] = useState(
    studioContact.receivingEmail
  );
  const [bankName, setBankName] = useState(studioContact.bankName);
  const [ifscCode, setIfscCode] = useState(studioContact.ifscCode);
  const [accountNumber, setAccountNumber] = useState(studioContact.accountNumber);
  const [accountHolder, setAccountHolder] = useState(studioContact.accountHolder);

  const [newClientName, setNewClientName] = useState('');
  const [newClientBrand, setNewClientBrand] = useState('');
  const [newClientPhone, setNewClientPhone] = useState('');
  const [newClientEmail, setNewClientEmail] = useState('');
  const [newClientNotes, setNewClientNotes] = useState('');

  const [revisionTarget, setRevisionTarget] = useState<PurchasedLogo | null>(null);
  const [revisionNote, setRevisionNote] = useState('');
  const [receiptTarget, setReceiptTarget] = useState<PurchasedLogo | null>(null);

  useEffect(() => {
    setDeliveryEmail(profile.email);
    setEntityName(profile.entityName);
  }, [profile]);

  useEffect(() => {
    setSupportPhone(studioContact.phone);
    setReceivingEmail(studioContact.receivingEmail);
    setBankName(studioContact.bankName);
    setIfscCode(studioContact.ifscCode);
    setAccountNumber(studioContact.accountNumber);
    setAccountHolder(studioContact.accountHolder);
  }, [studioContact]);

  const filteredVault =
    vaultFilter === 'all'
      ? purchasedLogos
      : purchasedLogos.filter((item) => item.status === vaultFilter);

  const totalInvested = orders.reduce((sum, ord) => sum + ord.amountUsd, 0);
  const activeCommission = commissions[0];

  const handleProfileSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveProfile({
      email: deliveryEmail.trim() || profile.email,
      entityName: entityName.trim() || profile.entityName,
    });
  };

  const handleDownloadAsset = (item: PurchasedLogo, format: 'SVG' | 'AI' | 'EPS') => {
    const slug = item.title.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    if (format === 'SVG') {
      const svgContent = buildVectorSvg(item.title, item.wordmarkName);
      triggerAssetDownload(`${slug}-master.svg`, svgContent, 'image/svg+xml');
      onShowToast(`Downloading SVG vector package for ${item.title}...`);
    } else if (format === 'AI') {
      const aiNote = `%!PS-Adobe-3.0\n%%Title: ${item.title} (${item.wordmarkName})\n%%Creator: Kala Mark Studio\n%%Copyright: Exclusive 1-of-1 Transfer to ${profile.entityName}\n`;
      triggerAssetDownload(`${slug}-source.ai`, aiNote, 'application/postscript');
      onShowToast(`Downloading Adobe Illustrator (.AI) source for ${item.title}...`);
    } else {
      const epsNote = `%!PS-Adobe-3.0 EPSF-3.0\n%%Title: ${item.title} Print Master\n%%Creator: Kala Mark Studio\n`;
      triggerAssetDownload(`${slug}-print.eps`, epsNote, 'application/postscript');
      onShowToast(`Downloading EPS print master for ${item.title}...`);
    }
  };

  const handleRevisionSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!revisionTarget || !revisionNote.trim()) return;
    onSubmitRevision(revisionTarget.id, revisionNote.trim());
    setRevisionTarget(null);
    setRevisionNote('');
  };

  const workbookPayload = {
    orders,
    commissions,
    purchasedLogos,
    clients,
    designerApplications,
    studioContact,
    importedExcel,
  };

  const customerSummaryRows = buildCustomerSummaryRows(workbookPayload);

  const storeUrl = typeof window !== 'undefined' ? window.location.origin : '';
  const clientInviteText = `Hi! At Kala Mark Studio, we have every design style you want—and we work strictly on your request. Explore our showcase & submit your design request here: ${storeUrl} — Direct WhatsApp: ${studioContact.phone}`;

  const handleCopyStoreLink = async () => {
    try {
      await navigator.clipboard.writeText(storeUrl);
      onShowToast('Client store link copied! Share it on WhatsApp or Instagram.');
    } catch {
      onShowToast(`Share your store URL: ${storeUrl}`);
    }
  };

  const handleAddClientSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newClientName.trim() || !newClientBrand.trim()) return;
    onAddClient({
      name: newClientName.trim(),
      brandName: newClientBrand.trim(),
      phone: newClientPhone.trim(),
      email: newClientEmail.trim(),
      status: 'lead',
      notes: newClientNotes.trim() || undefined,
    });
    setNewClientName('');
    setNewClientBrand('');
    setNewClientPhone('');
    setNewClientEmail('');
    setNewClientNotes('');
  };

  const handleExcelFileUpload = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const parsed = await parseCustomerExcelFile(file);
      onConnectExcel(parsed);
    } catch {
      onShowToast('Could not read Excel file. Please upload a valid .xlsx or .csv file.');
    }
    e.target.value = '';
  };

  const scrollToSection = (sectionId: string) => {
    document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <main className="flex-1 max-w-7xl w-full mx-auto px-gutter-md md:px-page-margin py-gutter-xl md:py-section flex flex-col gap-section">
      {/* Studio Overview & Quick Jump */}
      <section id="studio-overview" className="flex flex-col gap-gutter-xl">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-gutter-md">
          <div className="flex flex-col gap-gutter-sm">
            <span className="font-mono text-mono-sm text-light-primary">
              Overview · {profile.entityName}
            </span>
            <h1 className="font-display text-display-md-mobile md:text-display-md text-light-on-surface text-balance">
              Studio Overview &amp; Brand Vault
            </h1>
          </div>
          <p className="font-body text-body-md text-light-on-surface-variant max-w-md text-pretty">
            Everything in one place: logos, clients, designer samples, Excel records, and your Bank of Baroda payout settings.
          </p>
        </div>

        {/* Overview Quick-Jump Bar */}
        <div className="flex flex-wrap items-center gap-2 pb-2 border-b border-light-outline-variant">
          <span className="font-mono text-mono-sm text-light-on-surface-variant mr-2">
            Jump to:
          </span>
          {[
            { id: 'vault-section', label: `Purchased Logos (${purchasedLogos.length})` },
            { id: 'clients-section', label: `Clients (${clients.length})` },
            { id: 'designers-section', label: `Designer Samples (${designerApplications.length})` },
            { id: 'excel-section', label: 'Excel & Orders' },
            { id: 'bank-section', label: 'Bank & Contact' },
          ].map((nav) => (
            <button
              key={nav.id}
              type="button"
              onClick={() => scrollToSection(nav.id)}
              className="px-3.5 py-1.5 rounded-DEFAULT bg-light-surface-container-low hover:bg-light-surface-container border border-light-outline-variant font-label text-label-sm text-light-on-surface transition-colors cursor-pointer"
            >
              {nav.label}
            </button>
          ))}
        </div>

        {/* 4 Glanceable Overview Metric Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-lg items-stretch">
          <article className="bg-light-surface-container-lowest rounded-lg p-6 shadow-[0_8px_24px_rgba(28,28,25,0.06)] flex flex-col gap-2 h-full">
            <header className="flex items-center justify-between gap-2">
              <span className="font-label text-label-md text-light-on-surface-variant">
                Purchased Logos
              </span>
              <span
                className="material-symbols-outlined text-title-lg text-light-primary"
                aria-hidden="true"
              >
                verified
              </span>
            </header>
            <div className="flex items-center justify-between gap-2 pt-1">
              <span className="font-display text-headline-lg-mobile md:text-headline-lg text-light-on-surface tabular-nums">
                {purchasedLogos.length}
              </span>
              <span className="font-mono text-mono-sm text-light-on-surface-variant">
                1-of-1 Exclusive
              </span>
            </div>
          </article>

          <article className="bg-light-surface-container-lowest rounded-lg p-6 shadow-[0_8px_24px_rgba(28,28,25,0.06)] flex flex-col gap-2 h-full">
            <header className="flex items-center justify-between gap-2">
              <span className="font-label text-label-md text-light-on-surface-variant">
                Clients &amp; Inquiries
              </span>
              <span
                className="material-symbols-outlined text-title-lg text-light-primary"
                aria-hidden="true"
              >
                groups
              </span>
            </header>
            <div className="flex items-center justify-between gap-2 pt-1">
              <span className="font-display text-headline-lg-mobile md:text-headline-lg text-light-on-surface tabular-nums">
                {clients.length}
              </span>
              <span className="font-mono text-mono-sm text-light-tertiary">
                {commissions.length} custom sprint{commissions.length === 1 ? '' : 's'}
              </span>
            </div>
          </article>

          <article className="bg-light-surface-container-lowest rounded-lg p-6 shadow-[0_8px_24px_rgba(28,28,25,0.06)] flex flex-col gap-2 h-full">
            <header className="flex items-center justify-between gap-2">
              <span className="font-label text-label-md text-light-on-surface-variant">
                Designer Samples
              </span>
              <span
                className="material-symbols-outlined text-title-lg text-light-primary"
                aria-hidden="true"
              >
                palette
              </span>
            </header>
            <div className="flex items-center justify-between gap-2 pt-1">
              <span className="font-display text-headline-lg-mobile md:text-headline-lg text-light-on-surface tabular-nums">
                {designerApplications.length}
              </span>
              <span className="font-mono text-mono-sm text-light-on-surface-variant">
                {activeCommission?.stage === 'concepts' ? 'Active review' : 'Team inbox'}
              </span>
            </div>
          </article>

          <article className="bg-light-surface-container-lowest rounded-lg p-6 shadow-[0_8px_24px_rgba(28,28,25,0.06)] flex flex-col gap-2 h-full">
            <header className="flex items-center justify-between gap-2">
              <span className="font-label text-label-md text-light-on-surface-variant">
                Total Volume
              </span>
              <span
                className="material-symbols-outlined text-title-lg text-light-primary"
                aria-hidden="true"
              >
                receipt_long
              </span>
            </header>
            <div className="flex items-center justify-between gap-2 pt-1">
              <span className="font-display text-headline-lg-mobile md:text-headline-lg text-light-on-surface tabular-nums">
                ${totalInvested}
              </span>
              <span className="font-mono text-mono-sm text-light-on-surface-variant">
                {studioContact.ifscCode}
              </span>
            </div>
          </article>
        </div>
      </section>

      {/* Purchased Logos Vault */}
      <section id="vault-section" className="flex flex-col gap-gutter-lg" aria-label="Purchased logos">
        <div className="flex flex-wrap items-center justify-between gap-gutter-md">
          <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-light-on-surface">
            Purchased Logos
          </h2>
          <div
            className="flex flex-wrap items-center gap-gutter-sm"
            role="group"
            aria-label="Filter purchased logos"
          >
            {(
              [
                { id: 'all', label: `All (${purchasedLogos.length})` },
                { id: 'ready', label: 'Files Ready' },
                { id: 'proof', label: 'Proof Review' },
              ] as { id: VaultFilter; label: string }[]
            ).map((chip) => {
              const isSelected = vaultFilter === chip.id;
              return (
                <button
                  key={chip.id}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => setVaultFilter(chip.id)}
                  className={`px-4 py-2 rounded-full font-label text-label-md transition-colors duration-state-change ease-state-change whitespace-nowrap shrink-0 cursor-pointer ${
                    isSelected
                      ? 'bg-light-primary text-light-on-primary'
                      : 'bg-light-surface-container-low text-light-on-surface border border-light-outline-variant hover:bg-light-surface-container'
                  }`}
                >
                  <span>{chip.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-gutter-lg items-stretch">
          {filteredVault.map((item) => (
            <article
              key={item.id}
              className="bg-light-surface-container-lowest rounded-lg p-6 shadow-[0_8px_24px_rgba(28,28,25,0.06)] flex flex-col justify-between gap-gutter-lg h-full"
            >
              <div className="flex flex-col sm:flex-row gap-gutter-lg items-start">
                <div className="w-32 h-32 shrink-0 rounded-DEFAULT bg-light-surface-container-low p-3 flex items-center justify-center overflow-hidden">
                  <ProtectedImage
                    src={item.imageUrl}
                    alt={item.imageAlt}
                    className="w-full h-full object-contain rounded-sm bg-light-surface-container-lowest"
                  />
                </div>
                <div className="flex-1 flex flex-col gap-gutter-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`inline-flex items-center px-3 py-1 rounded-full font-label text-label-sm ${
                        item.status === 'ready'
                          ? 'bg-light-secondary-container text-light-on-secondary-container'
                          : 'bg-light-surface-container text-light-on-surface'
                      }`}
                    >
                      {item.status === 'ready'
                        ? 'Files Ready'
                        : 'Wordmark Proof Ready'}
                    </span>
                    <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                      Order {item.orderNumber}
                    </span>
                  </div>
                  <h3 className="font-headline text-headline-md text-light-on-surface mt-1">
                    {item.title}
                  </h3>
                  <p className="font-body text-body-md text-light-on-surface-variant">
                    Wordmark:{' '}
                    <strong className="text-light-on-surface">
                      {item.wordmarkName}
                    </strong>
                  </p>
                  <span className="font-mono text-mono-sm text-light-primary tabular-nums">
                    ${item.priceUsd} ·{' '}
                    {item.status === 'ready'
                      ? 'Full Commercial Rights'
                      : 'Awaiting your approval'}
                  </span>
                  {item.revisionNote && (
                    <span className="font-mono text-mono-sm text-light-tertiary">
                      Revision note sent: &ldquo;{item.revisionNote}&rdquo;
                    </span>
                  )}
                </div>
              </div>

              {item.status === 'ready' ? (
                <footer className="pt-4 border-t border-light-outline-variant flex flex-wrap items-center justify-between gap-gutter-sm">
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleDownloadAsset(item, 'SVG')}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-DEFAULT bg-light-primary text-light-on-primary font-mono text-mono-sm hover:bg-light-primary-container transition-colors duration-state-change ease-state-change cursor-pointer"
                    >
                      <span
                        className="material-symbols-outlined text-title-md"
                        aria-hidden="true"
                      >
                        download
                      </span>
                      <span>SVG</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDownloadAsset(item, 'AI')}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-DEFAULT bg-light-surface-container-low text-light-on-surface border border-light-outline-variant font-mono text-mono-sm hover:bg-light-surface-container transition-colors duration-state-change ease-state-change cursor-pointer"
                    >
                      <span>AI</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDownloadAsset(item, 'EPS')}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-DEFAULT bg-light-surface-container-low text-light-on-surface border border-light-outline-variant font-mono text-mono-sm hover:bg-light-surface-container transition-colors duration-state-change ease-state-change cursor-pointer"
                    >
                      <span>EPS</span>
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => setReceiptTarget(item)}
                    className="inline-flex items-center gap-1.5 font-label text-label-md text-light-primary hover:underline cursor-pointer"
                  >
                    <span
                      className="material-symbols-outlined text-title-md"
                      aria-hidden="true"
                    >
                      description
                    </span>
                    <span>Usage Receipt</span>
                  </button>
                </footer>
              ) : (
                <footer className="pt-4 border-t border-light-outline-variant flex flex-wrap items-center justify-between gap-gutter-sm">
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onApproveProof(item.id)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-DEFAULT bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-primary-container transition-colors duration-state-change ease-state-change cursor-pointer"
                    >
                      <span
                        className="material-symbols-outlined text-title-md"
                        aria-hidden="true"
                      >
                        check
                      </span>
                      <span>Approve Proof</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setRevisionTarget(item);
                        setRevisionNote(item.revisionNote || '');
                      }}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-DEFAULT bg-light-surface-container-low text-light-on-surface border border-light-outline-variant font-label text-label-md hover:bg-light-surface-container transition-colors duration-state-change ease-state-change cursor-pointer"
                    >
                      <span>Request Revision</span>
                    </button>
                  </div>
                  <div className="flex items-center gap-1.5 text-light-on-surface-variant">
                    <span
                      className="material-symbols-outlined text-title-md text-light-primary"
                      aria-hidden="true"
                    >
                      lock
                    </span>
                    <span className="font-mono text-mono-sm">
                      Downloads unlock after approval
                    </span>
                  </div>
                </footer>
              )}
            </article>
          ))}
        </div>
      </section>

      {/* Active Custom Commission Tracker */}
      {activeCommission && (
        <section
          className="bg-light-surface-container-low rounded-xl p-gutter-xl border border-light-outline-variant flex flex-col gap-gutter-lg"
          aria-label="Custom commission progress"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
            <div>
              <span className="font-mono text-mono-sm text-light-primary">
                Custom Identity Sprint · ${activeCommission.priceUsd}
              </span>
              <h2 className="font-headline text-headline-md text-light-on-surface">
                {activeCommission.brandName} —{' '}
                {activeCommission.stage === 'concepts'
                  ? 'Concept Review'
                  : 'Discovery Scheduled'}
              </h2>
            </div>
            <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
              Est. completion: {activeCommission.estCompletion}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md">
            <div className="bg-light-surface-container-lowest rounded-DEFAULT p-4 flex items-center gap-3">
              <span
                className="material-symbols-outlined text-title-lg text-light-tertiary"
                aria-hidden="true"
              >
                check_circle
              </span>
              <div>
                <p className="font-label text-label-md text-light-on-surface">
                  1. Brief &amp; Discovery
                </p>
                <span className="font-mono text-mono-sm text-light-on-surface-variant">
                  Completed {activeCommission.submittedDate}
                </span>
              </div>
            </div>
            <div className="bg-light-surface-container-lowest rounded-DEFAULT p-4 border border-light-primary flex items-center gap-3">
              <span
                className="material-symbols-outlined text-title-lg text-light-primary"
                aria-hidden="true"
              >
                palette
              </span>
              <div>
                <p className="font-label text-label-md text-light-on-surface">
                  2. Three Logo Concepts
                </p>
                <span className="font-mono text-mono-sm text-light-primary">
                  {activeCommission.stage === 'concepts'
                    ? 'Ready for feedback'
                    : 'In studio drafting'}
                </span>
              </div>
            </div>
            <div className="bg-light-surface-container rounded-DEFAULT p-4 flex items-center gap-3">
              <span
                className="material-symbols-outlined text-title-lg text-light-on-surface-variant"
                aria-hidden="true"
              >
                folder_zip
              </span>
              <div>
                <p className="font-label text-label-md text-light-on-surface">
                  3. Final Vector Suite
                </p>
                <span className="font-mono text-mono-sm text-light-on-surface-variant">
                  Pending approval
                </span>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Clients & Outreach Hub */}
      <section
        id="clients-section"
        className="bg-light-surface-container-lowest rounded-xl p-gutter-xl border border-light-outline-variant shadow-[0_8px_24px_rgba(28,28,25,0.06)] flex flex-col gap-gutter-lg"
        aria-label="Clients and outreach hub"
      >
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-gutter-md">
          <div className="flex flex-col gap-1">
            <span className="font-mono text-mono-sm text-light-primary">
              Client Acquisition &amp; CRM · {clients.length} Clients
            </span>
            <h2 className="font-headline text-headline-md text-light-on-surface">
              Get Clients &amp; Manage Client Directory
            </h2>
            <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
              Share your live Kala Mark gallery to win new clients and track every lead, inquiry, and buyer in one place (auto-synced to Excel).
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => void handleCopyStoreLink()}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-DEFAULT bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-primary-container transition-colors cursor-pointer"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                content_copy
              </span>
              <span>Copy Client Store Link</span>
            </button>
            <a
              href={`https://wa.me/?text=${encodeURIComponent(clientInviteText)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-DEFAULT bg-light-surface-container-low text-light-on-surface border border-light-outline-variant font-label text-label-md hover:bg-light-surface-container transition-colors"
            >
              <span className="material-symbols-outlined text-title-md text-light-primary" aria-hidden="true">
                share
              </span>
              <span>Invite via WhatsApp</span>
            </a>
            <a
              href={`mailto:?subject=${encodeURIComponent('Exclusive 1-of-1 Logos & Custom Branding — Kala Mark')}&body=${encodeURIComponent(clientInviteText)}`}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-DEFAULT bg-light-surface-container-low text-light-on-surface border border-light-outline-variant font-label text-label-md hover:bg-light-surface-container transition-colors"
            >
              <span className="material-symbols-outlined text-title-md text-light-primary" aria-hidden="true">
                mail
              </span>
              <span>Email Pitch</span>
            </a>
          </div>
        </div>

        {/* Add New Client Form */}
        <form
          onSubmit={handleAddClientSubmit}
          className="bg-light-surface-container-low rounded-lg p-4 border border-light-outline-variant grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3 items-end"
        >
          <label className="flex flex-col gap-1">
            <span className="font-label text-label-sm text-light-on-surface-variant">
              Client Name *
            </span>
            <input
              type="text"
              required
              value={newClientName}
              onChange={(e) => setNewClientName(e.target.value)}
              placeholder="e.g. Rohan Sharma"
              className="w-full rounded-DEFAULT border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 font-body text-body-md text-light-on-surface focus:border-light-primary focus:outline-none"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="font-label text-label-sm text-light-on-surface-variant">
              Brand / Business *
            </span>
            <input
              type="text"
              required
              value={newClientBrand}
              onChange={(e) => setNewClientBrand(e.target.value)}
              placeholder="e.g. Spice & Co."
              className="w-full rounded-DEFAULT border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 font-body text-body-md text-light-on-surface focus:border-light-primary focus:outline-none"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="font-label text-label-sm text-light-on-surface-variant">
              WhatsApp / Phone
            </span>
            <input
              type="tel"
              value={newClientPhone}
              onChange={(e) => setNewClientPhone(e.target.value)}
              placeholder="+91 ..."
              className="w-full rounded-DEFAULT border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 font-mono text-mono-sm text-light-on-surface focus:border-light-primary focus:outline-none"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="font-label text-label-sm text-light-on-surface-variant">
              Email
            </span>
            <input
              type="email"
              value={newClientEmail}
              onChange={(e) => setNewClientEmail(e.target.value)}
              placeholder="client@brand.com"
              className="w-full rounded-DEFAULT border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 font-body text-body-md text-light-on-surface focus:border-light-primary focus:outline-none"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="font-label text-label-sm text-light-on-surface-variant">
              Logo Interest / Note
            </span>
            <input
              type="text"
              value={newClientNotes}
              onChange={(e) => setNewClientNotes(e.target.value)}
              placeholder="e.g. Wants botanical mark"
              className="w-full rounded-DEFAULT border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 font-body text-body-md text-light-on-surface focus:border-light-primary focus:outline-none"
            />
          </label>
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-DEFAULT bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-primary-container transition-colors cursor-pointer h-[42px]"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              person_add
            </span>
            <span>Add Client</span>
          </button>
        </form>

        {/* Client Directory List */}
        <div className="overflow-x-auto border border-light-outline-variant rounded-lg">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-light-outline-variant bg-light-surface-container">
                <th className="py-3 px-4 font-label text-label-md text-light-on-surface-variant">
                  Client
                </th>
                <th className="py-3 px-4 font-label text-label-md text-light-on-surface-variant">
                  Contact
                </th>
                <th className="py-3 px-4 font-label text-label-md text-light-on-surface-variant">
                  Notes
                </th>
                <th className="py-3 px-4 font-label text-label-md text-light-on-surface-variant">
                  Stage
                </th>
                <th className="py-3 px-4 font-label text-label-md text-light-on-surface-variant text-right">
                  Quick Reach
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-outline-variant">
              {clients.map((cli) => (
                <tr key={cli.id}>
                  <td className="py-3 px-4">
                    <div className="font-body text-body-md font-semibold text-light-on-surface">
                      {cli.name}
                    </div>
                    <div className="font-label text-label-sm text-light-on-surface-variant">
                      {cli.brandName} · {cli.addedDate}
                    </div>
                  </td>
                  <td className="py-3 px-4 font-mono text-mono-sm text-light-on-surface-variant">
                    {cli.phone && <div>{cli.phone}</div>}
                    {cli.email && <div>{cli.email}</div>}
                    {!cli.phone && !cli.email && '—'}
                  </td>
                  <td className="py-3 px-4 font-body text-body-md text-light-on-surface-variant max-w-xs">
                    {cli.notes || '—'}
                  </td>
                  <td className="py-3 px-4">
                    <select
                      aria-label={`Status for ${cli.name}`}
                      value={cli.status}
                      onChange={(e) =>
                        onUpdateClientStatus(cli.id, e.target.value as ClientStatus)
                      }
                      className="rounded-DEFAULT border border-light-outline-variant bg-light-surface-container-low px-2.5 py-1.5 font-label text-label-sm text-light-on-surface focus:border-light-primary focus:outline-none"
                    >
                      <option value="lead">New Lead</option>
                      <option value="proposal">Proposal Sent</option>
                      <option value="active">Active Client</option>
                      <option value="delivered">Delivered</option>
                    </select>
                  </td>
                  <td className="py-3 px-4 text-right whitespace-nowrap">
                    <div className="inline-flex items-center gap-2">
                      {cli.phone && (
                        <a
                          href={`https://wa.me/${cli.phone.replace(/\D/g, '')}?text=${encodeURIComponent(`Hi ${cli.name}, following up from Kala Mark Studio regarding ${cli.brandName}!`)}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-2.5 py-1 rounded-DEFAULT bg-light-surface-container-low border border-light-outline-variant font-label text-label-sm text-light-primary hover:bg-light-surface-container"
                        >
                          WhatsApp
                        </a>
                      )}
                      {cli.email && (
                        <a
                          href={`mailto:${cli.email}?subject=${encodeURIComponent(`Kala Mark Logo Proposal for ${cli.brandName}`)}`}
                          className="px-2.5 py-1 rounded-DEFAULT bg-light-surface-container-low border border-light-outline-variant font-label text-label-sm text-light-on-surface hover:bg-light-surface-container"
                        >
                          Email
                        </a>
                      )}
                      <button
                        type="button"
                        onClick={() => onDeleteClient(cli.id)}
                        aria-label={`Remove ${cli.name}`}
                        className="p-1 text-light-on-surface-variant hover:text-light-error cursor-pointer"
                      >
                        <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                          delete
                        </span>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Designer Applications & Sample Submissions */}
      <section
        id="designers-section"
        className="bg-light-surface-container-lowest rounded-xl p-gutter-xl border border-light-outline-variant shadow-[0_8px_24px_rgba(28,28,25,0.06)] flex flex-col gap-gutter-lg"
        aria-label="Designer applications and samples"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
          <div className="flex flex-col gap-1">
            <span className="font-mono text-mono-sm text-light-primary">
              Collaborations · {designerApplications.length} Applications
            </span>
            <h2 className="font-headline text-headline-md text-light-on-surface">
              Designer Applications &amp; Sample Submissions
            </h2>
            <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
              Designers applying to upload marks or work under Kala Mark Studio. Sample files also arrive at {studioContact.receivingEmail}.
            </p>
          </div>
          <a
            href={`mailto:${studioContact.receivingEmail}`}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-DEFAULT bg-light-surface-container-low text-light-on-surface border border-light-outline-variant font-label text-label-md hover:bg-light-surface-container shrink-0"
          >
            <span className="material-symbols-outlined text-title-md text-light-primary" aria-hidden="true">
              mail
            </span>
            <span>Open Studio Inbox</span>
          </a>
        </div>

        {designerApplications.length > 0 ? (
          <div className="overflow-x-auto border border-light-outline-variant rounded-lg">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-light-outline-variant bg-light-surface-container">
                  <th className="py-3 px-4 font-label text-label-md text-light-on-surface-variant">
                    Designer
                  </th>
                  <th className="py-3 px-4 font-label text-label-md text-light-on-surface-variant">
                    Contact &amp; Portfolio
                  </th>
                  <th className="py-3 px-4 font-label text-label-md text-light-on-surface-variant">
                    Samples &amp; Notes
                  </th>
                  <th className="py-3 px-4 font-label text-label-md text-light-on-surface-variant">
                    Status
                  </th>
                  <th className="py-3 px-4 font-label text-label-md text-light-on-surface-variant text-right">
                    Reply
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline-variant">
                {designerApplications.map((app) => (
                  <tr key={app.id}>
                    <td className="py-3 px-4">
                      <div className="font-body text-body-md font-semibold text-light-on-surface">
                        {app.designerName}
                      </div>
                      <div className="font-label text-label-sm text-light-primary">
                        {app.specialty} · {app.submittedDate}
                      </div>
                    </td>
                    <td className="py-3 px-4 font-mono text-mono-sm text-light-on-surface-variant">
                      <div>{app.email}</div>
                      {app.phone && <div>{app.phone}</div>}
                      {app.portfolioUrl && (
                        <a
                          href={app.portfolioUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-light-tertiary hover:underline"
                        >
                          View Portfolio →
                        </a>
                      )}
                    </td>
                    <td className="py-3 px-4 font-body text-body-md text-light-on-surface-variant max-w-xs">
                      {app.sampleFileNames.length > 0 && (
                        <div className="font-mono text-mono-sm text-light-on-surface mb-1">
                          Samples: {app.sampleFileNames.join(', ')}
                        </div>
                      )}
                      <div>{app.notes}</div>
                    </td>
                    <td className="py-3 px-4">
                      <select
                        aria-label={`Application status for ${app.designerName}`}
                        value={app.status}
                        onChange={(e) =>
                          onUpdateDesignerStatus(app.id, e.target.value as DesignerStatus)
                        }
                        className="rounded-DEFAULT border border-light-outline-variant bg-light-surface-container-low px-2.5 py-1.5 font-label text-label-sm text-light-on-surface focus:border-light-primary focus:outline-none"
                      >
                        <option value="pending">Pending Review</option>
                        <option value="shortlisted">Shortlisted</option>
                        <option value="onboarded">Onboarded</option>
                      </select>
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-2">
                        {app.phone && (
                          <a
                            href={`https://wa.me/${app.phone.replace(/\D/g, '')}?text=${encodeURIComponent(`Hi ${app.designerName}, thank you for sending your design samples to Kala Mark Studio!`)}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="px-2.5 py-1 rounded-DEFAULT bg-light-surface-container-low border border-light-outline-variant font-label text-label-sm text-light-primary hover:bg-light-surface-container"
                          >
                            WhatsApp
                          </a>
                        )}
                        <a
                          href={`mailto:${app.email}?subject=${encodeURIComponent('Re: Kala Mark Studio Designer Collaboration')}`}
                          className="px-2.5 py-1 rounded-DEFAULT bg-light-surface-container-low border border-light-outline-variant font-label text-label-sm text-light-on-surface hover:bg-light-surface-container"
                        >
                          Email
                        </a>
                        <button
                          type="button"
                          onClick={() => onDeleteDesignerApplication(app.id)}
                          aria-label={`Remove ${app.designerName}`}
                          className="p-1 text-light-on-surface-variant hover:text-light-error cursor-pointer"
                        >
                          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                            delete
                          </span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="bg-light-surface-container-low rounded-lg p-5 border border-light-outline-variant font-body text-body-md text-light-on-surface-variant">
            No designer sample submissions yet. Designers can submit their portfolio and sample marks from the <strong>Designers: Work With Us</strong> section on the Logo Shop page or email {studioContact.receivingEmail}.
          </div>
        )}
      </section>

      {/* Customer Info & Excel Sync */}
      <section
        id="excel-section"
        className="bg-light-surface-container-low rounded-xl p-gutter-xl border border-light-outline-variant flex flex-col gap-gutter-lg"
        aria-label="Customer records and Excel sync"
      >
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-gutter-md">
          <div className="flex flex-col gap-1">
            <span className="font-mono text-mono-sm text-light-primary">
              Customer Database · Excel (.xlsx / .csv)
            </span>
            <h2 className="font-headline text-headline-md text-light-on-surface">
              Customer Info &amp; Excel Connection
            </h2>
            <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
              Every order, custom logo inquiry, and preference sheet is organized for Microsoft Excel. Download a multi-sheet workbook or connect your existing Excel sheet.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => {
                exportCustomerExcel(workbookPayload);
                onShowToast('Exported Customer Info workbook (.xlsx).');
              }}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-DEFAULT bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-primary-container transition-colors duration-state-change ease-state-change whitespace-nowrap cursor-pointer"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                table_view
              </span>
              <span>Export Excel (.xlsx)</span>
            </button>
            <button
              type="button"
              onClick={() => {
                exportCustomerCsv(workbookPayload);
                onShowToast('Exported Customer Info CSV.');
              }}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-DEFAULT bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant font-label text-label-md hover:bg-light-surface-container transition-colors duration-state-change ease-state-change whitespace-nowrap cursor-pointer"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                download
              </span>
              <span>Export CSV</span>
            </button>
            <label className="inline-flex items-center gap-2 px-4 py-2.5 rounded-DEFAULT bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant font-label text-label-md hover:bg-light-surface-container transition-colors duration-state-change ease-state-change whitespace-nowrap cursor-pointer">
              <span className="material-symbols-outlined text-title-md text-light-primary" aria-hidden="true">
                upload_file
              </span>
              <span>{importedExcel ? 'Replace Excel File' : 'Connect Excel File'}</span>
              <input
                type="file"
                accept=".xlsx,.xls,.csv"
                onChange={handleExcelFileUpload}
                className="sr-only"
              />
            </label>
          </div>
        </div>

        {importedExcel && (
          <div className="bg-light-surface-container-lowest rounded-DEFAULT p-4 border border-light-outline-variant flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="material-symbols-outlined text-title-lg text-light-tertiary" aria-hidden="true">
                check_circle
              </span>
              <div>
                <p className="font-label text-label-md text-light-on-surface">
                  Connected workbook: <span className="font-mono">{importedExcel.fileName}</span> ({importedExcel.sheetName})
                </p>
                <span className="font-mono text-mono-sm text-light-on-surface-variant">
                  {importedExcel.rows.length} imported rows · Synced {importedExcel.lastSynced}
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={onDisconnectExcel}
              className="font-label text-label-sm text-light-error hover:underline cursor-pointer"
            >
              Disconnect File
            </button>
          </div>
        )}

        <div className="bg-light-surface-container-lowest rounded-lg shadow-[0_8px_24px_rgba(28,28,25,0.06)] overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-light-outline-variant bg-light-surface-container">
                <th className="py-3 px-4 font-label text-label-md text-light-on-surface-variant">
                  Type
                </th>
                <th className="py-3 px-4 font-label text-label-md text-light-on-surface-variant">
                  Customer / Brand
                </th>
                <th className="py-3 px-4 font-label text-label-md text-light-on-surface-variant">
                  Email &amp; Phone
                </th>
                <th className="py-3 px-4 font-label text-label-md text-light-on-surface-variant">
                  Items / Inquiry
                </th>
                <th className="py-3 px-4 font-label text-label-md text-light-on-surface-variant text-right">
                  Amount
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-outline-variant">
              {customerSummaryRows.map((row, index) => (
                <tr key={`${row.Reference}-${index}`}>
                  <td className="py-3 px-4 font-mono text-mono-sm text-light-primary whitespace-nowrap">
                    {row.RecordType}
                  </td>
                  <td className="py-3 px-4 font-body text-body-md text-light-on-surface">
                    {row.CustomerName}
                  </td>
                  <td className="py-3 px-4 font-mono text-mono-sm text-light-on-surface-variant">
                    <div>{row.Email || '—'}</div>
                    {row.Phone && <div>{row.Phone}</div>}
                  </td>
                  <td className="py-3 px-4 font-body text-body-md text-light-on-surface-variant max-w-md">
                    {row.ItemsOrBrief}
                  </td>
                  <td className="py-3 px-4 font-mono text-mono-md text-light-on-surface text-right tabular-nums whitespace-nowrap">
                    {row.Amount}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Order History & Invoices Table + Account Settings */}
      <section id="bank-section" className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start">
        <div className="lg:col-span-8 flex flex-col gap-gutter-md">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-headline text-headline-md text-light-on-surface">
              Order History &amp; Invoices
            </h2>
            <button
              type="button"
              onClick={() => {
                exportCustomerExcel(workbookPayload);
                onShowToast('Downloaded Orders & Customer Excel (.xlsx).');
              }}
              className="inline-flex items-center gap-1.5 font-label text-label-md text-light-primary hover:underline cursor-pointer"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                table_view
              </span>
              <span>Download .xlsx</span>
            </button>
          </div>
          <div className="bg-light-surface-container-lowest rounded-lg shadow-[0_8px_24px_rgba(28,28,25,0.06)] overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-light-outline-variant bg-light-surface-container-low">
                  <th className="py-3.5 px-4 font-label text-label-md text-light-on-surface-variant">
                    Order
                  </th>
                  <th className="py-3.5 px-4 font-label text-label-md text-light-on-surface-variant">
                    Customer
                  </th>
                  <th className="py-3.5 px-4 font-label text-label-md text-light-on-surface-variant">
                    Date
                  </th>
                  <th className="py-3.5 px-4 font-label text-label-md text-light-on-surface-variant">
                    Items
                  </th>
                  <th className="py-3.5 px-4 font-label text-label-md text-light-on-surface-variant">
                    Method
                  </th>
                  <th className="py-3.5 px-4 font-label text-label-md text-light-on-surface-variant text-right">
                    Amount
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline-variant">
                {orders.map((ord) => (
                  <tr key={ord.orderNumber}>
                    <td className="py-3.5 px-4 font-mono text-mono-sm text-light-primary tabular-nums whitespace-nowrap">
                      {ord.orderNumber}
                    </td>
                    <td className="py-3.5 px-4 font-body text-body-md text-light-on-surface">
                      <div>{ord.customerName || 'Customer'}</div>
                      {ord.customerEmail && (
                        <div className="font-mono text-mono-sm text-light-on-surface-variant">
                          {ord.customerEmail}
                        </div>
                      )}
                    </td>
                    <td className="py-3.5 px-4 font-mono text-mono-sm text-light-on-surface-variant tabular-nums whitespace-nowrap">
                      {ord.date}
                    </td>
                    <td className="py-3.5 px-4 font-body text-body-md text-light-on-surface">
                      {ord.itemsSummary}
                    </td>
                    <td className="py-3.5 px-4 font-mono text-mono-sm text-light-on-surface-variant whitespace-nowrap">
                      {ord.methodLabel}
                    </td>
                    <td className="py-3.5 px-4 font-mono text-mono-md text-light-on-surface text-right tabular-nums whitespace-nowrap">
                      {ord.amountDisplay}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Account & Licensing Settings */}
        <aside className="lg:col-span-4 bg-light-surface-container-lowest rounded-lg p-6 shadow-[0_8px_24px_rgba(28,28,25,0.06)] flex flex-col gap-gutter-md">
          <h2 className="font-headline text-headline-md text-light-on-surface">
            Licensing Profile
          </h2>
          <form onSubmit={handleProfileSubmit} className="flex flex-col gap-gutter-md">
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-light-on-surface">
                Delivery Email
              </span>
              <input
                type="email"
                required
                value={deliveryEmail}
                onChange={(e) => setDeliveryEmail(e.target.value)}
                className="w-full rounded-DEFAULT border border-light-outline-variant bg-light-surface-container-low px-3.5 py-2 font-body text-body-md text-light-on-surface focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
              />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-light-on-surface">
                Default Copyright Entity
              </span>
              <input
                type="text"
                required
                value={entityName}
                onChange={(e) => setEntityName(e.target.value)}
                className="w-full rounded-DEFAULT border border-light-outline-variant bg-light-surface-container-low px-3.5 py-2 font-body text-body-md text-light-on-surface focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
              />
            </label>
            <button
              type="submit"
              className="inline-flex items-center justify-center px-5 py-2.5 rounded-DEFAULT bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-primary-container transition-colors duration-state-change ease-state-change cursor-pointer"
            >
              <span>Save Licensing Details</span>
            </button>
          </form>

          <div className="pt-5 mt-2 border-t border-light-outline-variant flex flex-col gap-gutter-md">
            <div>
              <h3 className="font-headline text-title-lg text-light-on-surface">
                Studio Contact, Inbox &amp; Bank Payout
              </h3>
              <p className="font-body text-body-md text-light-on-surface-variant mt-1">
                Configure where messages arrive and connect your bank account for payouts and transfers.
              </p>
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                onSaveStudioContact({
                  phone: supportPhone.trim() || '+91 7828367155',
                  receivingEmail:
                    receivingEmail.trim() || studioContact.receivingEmail,
                  bankName: bankName.trim() || 'Bank of Baroda',
                  ifscCode: (ifscCode.trim() || 'BARB0VILWES').toUpperCase(),
                  accountNumber: accountNumber.trim(),
                  accountHolder: accountHolder.trim() || 'Kala Mark Studio',
                });
              }}
              className="flex flex-col gap-gutter-md"
            >
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-light-on-surface">
                  Contact Phone / WhatsApp
                </span>
                <input
                  type="tel"
                  required
                  value={supportPhone}
                  onChange={(e) => setSupportPhone(e.target.value)}
                  placeholder="+91 7828367155"
                  className="w-full rounded-DEFAULT border border-light-outline-variant bg-light-surface-container-low px-3.5 py-2 font-mono text-mono-md text-light-on-surface focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-light-on-surface">
                  Email ID to Receive Messages
                </span>
                <input
                  type="email"
                  required
                  value={receivingEmail}
                  onChange={(e) => setReceivingEmail(e.target.value)}
                  placeholder="hellos.kalamark@gmail.com"
                  className="w-full rounded-DEFAULT border border-light-outline-variant bg-light-surface-container-low px-3.5 py-2 font-body text-body-md text-light-on-surface focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                />
              </label>
              <div className="pt-2 border-t border-light-outline-variant flex flex-col gap-gutter-sm">
                <span className="font-label text-label-md text-light-primary">
                  Connected Bank Account
                </span>
                <label className="flex flex-col gap-1.5">
                  <span className="font-label text-label-sm text-light-on-surface-variant">
                    Bank Name
                  </span>
                  <input
                    type="text"
                    required
                    value={bankName}
                    onChange={(e) => setBankName(e.target.value)}
                    placeholder="Bank of Baroda"
                    className="w-full rounded-DEFAULT border border-light-outline-variant bg-light-surface-container-low px-3.5 py-2 font-body text-body-md text-light-on-surface focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                  />
                </label>
                <label className="flex flex-col gap-1.5">
                  <span className="font-label text-label-sm text-light-on-surface-variant">
                    IFSC Code
                  </span>
                  <input
                    type="text"
                    required
                    value={ifscCode}
                    onChange={(e) => setIfscCode(e.target.value.toUpperCase())}
                    placeholder="BARB0VILWES"
                    className="w-full rounded-DEFAULT border border-light-outline-variant bg-light-surface-container-low px-3.5 py-2 font-mono text-mono-md text-light-on-surface uppercase focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                  />
                </label>
                <label className="flex flex-col gap-1.5">
                  <span className="font-label text-label-sm text-light-on-surface-variant">
                    Account Number
                  </span>
                  <input
                    type="text"
                    inputMode="numeric"
                    value={accountNumber}
                    onChange={(e) => setAccountNumber(e.target.value)}
                    placeholder="Enter Bank of Baroda account number"
                    className="w-full rounded-DEFAULT border border-light-outline-variant bg-light-surface-container-low px-3.5 py-2 font-mono text-mono-md text-light-on-surface focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                  />
                </label>
                <label className="flex flex-col gap-1.5">
                  <span className="font-label text-label-sm text-light-on-surface-variant">
                    Account Holder Name
                  </span>
                  <input
                    type="text"
                    required
                    value={accountHolder}
                    onChange={(e) => setAccountHolder(e.target.value)}
                    placeholder="Kala Mark Studio"
                    className="w-full rounded-DEFAULT border border-light-outline-variant bg-light-surface-container-low px-3.5 py-2 font-body text-body-md text-light-on-surface focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                  />
                </label>
                {studioContact.accountNumber && (
                  <p className="font-mono text-mono-sm text-light-tertiary">
                    Connected: {studioContact.bankName} · IFSC {studioContact.ifscCode} · A/C ••••{studioContact.accountNumber.slice(-4)}
                  </p>
                )}
              </div>
              <button
                type="submit"
                className="inline-flex items-center justify-center px-5 py-2.5 rounded-DEFAULT bg-light-surface-container-low text-light-on-surface border border-light-outline-variant font-label text-label-md hover:bg-light-surface-container transition-colors duration-state-change ease-state-change cursor-pointer"
              >
                <span>Save Contact &amp; Bank Details</span>
              </button>
            </form>
          </div>
        </aside>
      </section>

      {/* Revision Request Modal */}
      {revisionTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-light-on-surface/50 p-gutter-md"
          role="dialog"
          aria-modal="true"
          aria-labelledby="revision-modal-title"
        >
          <div className="bg-light-surface-container-lowest rounded-lg max-w-md w-full p-6 shadow-[0_8px_24px_rgba(28,28,25,0.16)] flex flex-col gap-gutter-md">
            <div className="flex items-start justify-between gap-4">
              <div>
                <span className="font-mono text-mono-sm text-light-primary">
                  Order {revisionTarget.orderNumber}
                </span>
                <h3
                  id="revision-modal-title"
                  className="font-headline text-headline-md text-light-on-surface"
                >
                  Request Wordmark Revision
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setRevisionTarget(null)}
                aria-label="Close dialog"
                className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-light-surface-container-low text-light-on-surface hover:bg-light-surface-container cursor-pointer"
              >
                <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                  close
                </span>
              </button>
            </div>
            <form onSubmit={handleRevisionSubmit} className="flex flex-col gap-gutter-md">
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-light-on-surface">
                  Notes for {revisionTarget.title} ({revisionTarget.wordmarkName})
                </span>
                <textarea
                  rows={3}
                  required
                  value={revisionNote}
                  onChange={(e) => setRevisionNote(e.target.value)}
                  placeholder="e.g. Please increase letter spacing slightly and try warm gold accent..."
                  className="w-full rounded-DEFAULT border border-light-outline-variant bg-light-surface-container-low px-3.5 py-2.5 font-body text-body-md text-light-on-surface focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                />
              </label>
              <button
                type="submit"
                className="inline-flex items-center justify-center px-5 py-2.5 rounded-DEFAULT bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-primary-container cursor-pointer"
              >
                <span>Send Revision Note</span>
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Commercial Usage Rights Receipt Modal */}
      {receiptTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-light-on-surface/50 p-gutter-md"
          role="dialog"
          aria-modal="true"
          aria-labelledby="receipt-modal-title"
        >
          <div className="bg-light-surface-container-lowest rounded-lg max-w-lg w-full p-6 shadow-[0_8px_24px_rgba(28,28,25,0.16)] flex flex-col gap-gutter-md">
            <div className="flex items-start justify-between gap-4">
              <div>
                <span className="font-mono text-mono-sm text-light-primary">
                  1-of-1 Exclusive Transfer Certificate
                </span>
                <h3
                  id="receipt-modal-title"
                  className="font-headline text-headline-md text-light-on-surface"
                >
                  {receiptTarget.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setReceiptTarget(null)}
                aria-label="Close dialog"
                className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-light-surface-container-low text-light-on-surface hover:bg-light-surface-container cursor-pointer"
              >
                <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                  close
                </span>
              </button>
            </div>
            <div className="bg-light-surface-container-low rounded-DEFAULT p-4 flex flex-col gap-2 font-mono text-mono-sm text-light-on-surface">
              <div className="flex justify-between">
                <span className="text-light-on-surface-variant">Order Ref:</span>
                <span>{receiptTarget.orderNumber}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-light-on-surface-variant">Copyright Holder:</span>
                <span>{profile.entityName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-light-on-surface-variant">Registered Email:</span>
                <span>{profile.email}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-light-on-surface-variant">Wordmark:</span>
                <span>{receiptTarget.wordmarkName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-light-on-surface-variant">Rights Scope:</span>
                <span className="text-light-tertiary">Worldwide Perpetual Exclusive</span>
              </div>
            </div>
            <div className="flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => {
                  const txt = `KALA MARK STUDIO — 1-OF-1 EXCLUSIVE USAGE RECEIPT\nOrder: ${receiptTarget.orderNumber}\nMark: ${receiptTarget.title}\nWordmark: ${receiptTarget.wordmarkName}\nCopyright Holder: ${profile.entityName}\nEmail: ${profile.email}\nRights: Full worldwide commercial ownership; mark permanently retired from marketplace.`;
                  triggerAssetDownload(
                    `${receiptTarget.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-usage-receipt.txt`,
                    txt
                  );
                  onShowToast('Usage rights receipt downloaded.');
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-DEFAULT bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-primary-container cursor-pointer"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  download
                </span>
                <span>Download Receipt</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
};
