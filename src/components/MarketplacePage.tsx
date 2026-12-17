import React, { useState } from 'react';
import { FALLBACK_LOGO_URL } from '../data/seedData';
import {
  CustomCommission,
  DesignerApplication,
  LogoCategory,
  LogoItem,
  StudioContact,
} from '../types/kalamark';
import { ProtectedImage } from './ProtectedImage';

interface MarketplacePageProps {
  logos: LogoItem[];
  studioContact: StudioContact;
  onUpdateStudioContact: (contact: StudioContact) => void;
  onSelectLogo: (logo: LogoItem) => void;
  onAddToCartAndNavigate: (logo: LogoItem, wordmarkName: string, email: string) => void;
  onAddDailyDrop: (newLogo: LogoItem) => void;
  onSubmitCustomCommission: (commission: Omit<CustomCommission, 'id' | 'stage' | 'estCompletion' | 'submittedDate' | 'priceUsd'>) => void;
  onSubmitDesignerApplication: (
    application: Omit<DesignerApplication, 'id' | 'status' | 'submittedDate'>
  ) => void;
  isCommissionModalOpen: boolean;
  onOpenCommissionModal: () => void;
  onCloseCommissionModal: () => void;
}

type FilterOption = 'all' | LogoCategory;

const FILTER_OPTIONS: { id: FilterOption; label: string }[] = [
  { id: 'all', label: 'All Marks' },
  { id: 'today', label: 'New Today' },
  { id: 'bilingual', label: 'Bilingual' },
  { id: 'botanical', label: 'Botanical' },
  { id: 'geometric', label: 'Geometric' },
  { id: 'typographic', label: 'Typographic' },
];

export const MarketplacePage: React.FC<MarketplacePageProps> = ({
  logos,
  studioContact,
  onUpdateStudioContact,
  onSelectLogo,
  onAddToCartAndNavigate,
  onAddDailyDrop,
  onSubmitCustomCommission,
  onSubmitDesignerApplication,
  isCommissionModalOpen,
  onCloseCommissionModal,
}) => {
  const [activeFilter, setActiveFilter] = useState<FilterOption>('all');
  const [isEditingContact, setIsEditingContact] = useState(false);
  const [receivingEmailDraft, setReceivingEmailDraft] = useState(
    studioContact.receivingEmail
  );
  const [purchaseTarget, setPurchaseTarget] = useState<LogoItem | null>(null);
  const [purchaseBrandName, setPurchaseBrandName] = useState('');
  const [purchaseEmail, setPurchaseEmail] = useState('');
  const [purchaseConfirmed, setPurchaseConfirmed] = useState(false);

  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [dropTitle, setDropTitle] = useState('');
  const [dropCategory, setDropCategory] = useState<LogoCategory>('botanical');
  const [dropPrice, setDropPrice] = useState('39');
  const [dropImageData, setDropImageData] = useState<string>('');

  // Commission modal form state
  const [commModalBrand, setCommModalBrand] = useState('');
  const [commModalEmail, setCommModalEmail] = useState('');
  const [commModalPhone, setCommModalPhone] = useState('');
  const [commModalNotes, setCommModalNotes] = useState('');
  const [commModalConfirmed, setCommModalConfirmed] = useState(false);

  // Client Preference Sheet inline form state
  const [prefBrand, setPrefBrand] = useState('');
  const [prefEmail, setPrefEmail] = useState('');
  const [prefPhone, setPrefPhone] = useState('');
  const [prefStyle, setPrefStyle] = useState('Bilingual / Cultural');
  const [prefSlot, setPrefSlot] = useState('Morning (10 AM – 1 PM IST)');
  const [prefPalette, setPrefPalette] = useState('');
  const [prefNotes, setPrefNotes] = useState('');
  const [prefConfirmed, setPrefConfirmed] = useState(false);
  const [lastPrefSummary, setLastPrefSummary] = useState('');
  const [lastModalSummary, setLastModalSummary] = useState('');

  // Designer collaboration & sample submission state
  const [designerName, setDesignerName] = useState('');
  const [designerEmail, setDesignerEmail] = useState('');
  const [designerPhone, setDesignerPhone] = useState('');
  const [designerSpecialty, setDesignerSpecialty] = useState('Botanical & Organic');
  const [designerPortfolio, setDesignerPortfolio] = useState('');
  const [designerSamples, setDesignerSamples] = useState<string[]>([]);
  const [designerNotes, setDesignerNotes] = useState('');
  const [designerConfirmed, setDesignerConfirmed] = useState(false);
  const [lastDesignerSummary, setLastDesignerSummary] = useState('');

  const todayCount = logos.filter((l) => l.categories.includes('today')).length;
  const filteredLogos =
    activeFilter === 'all'
      ? logos
      : logos.filter((l) => l.categories.includes(activeFilter));

  const openPurchase = (logo: LogoItem) => {
    setPurchaseTarget(logo);
    setPurchaseBrandName(logo.defaultWordmark || '');
    setPurchaseEmail('');
    setPurchaseConfirmed(false);
  };

  const handlePurchaseSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!purchaseTarget) return;
    setPurchaseConfirmed(true);
    onAddToCartAndNavigate(purchaseTarget, purchaseBrandName.trim(), purchaseEmail.trim());
  };

  const handleCommissionModalSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const brand = commModalBrand.trim();
    const emailVal = commModalEmail.trim() || 'founder@brand.com';
    const phoneVal = commModalPhone.trim();
    const notesVal = commModalNotes.trim();
    onSubmitCustomCommission({
      brandName: brand,
      email: emailVal,
      phone: phoneVal || undefined,
      notes: notesVal,
    });
    setLastModalSummary(
      `Custom Logo Brief ($149)\nBrand: ${brand}\nEmail: ${emailVal}\nPhone: ${phoneVal || 'N/A'}\nNotes: ${notesVal}`
    );
    setCommModalConfirmed(true);
    setCommModalBrand('');
    setCommModalEmail('');
    setCommModalPhone('');
    setCommModalNotes('');
  };

  const handlePreferenceSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const brand = prefBrand.trim();
    const emailVal = prefEmail.trim();
    const phoneVal = prefPhone.trim();
    const paletteVal = prefPalette.trim();
    const notesVal = prefNotes.trim();
    onSubmitCustomCommission({
      brandName: brand,
      email: emailVal,
      phone: phoneVal || undefined,
      style: prefStyle,
      slot: prefSlot,
      palette: paletteVal,
      notes: notesVal,
    });
    setLastPrefSummary(
      `1-on-1 Logo Consultation ($149)\nBrand: ${brand}\nEmail: ${emailVal}\nPhone: ${phoneVal || 'N/A'}\nStyle: ${prefStyle}\nSlot: ${prefSlot}\nPalette/Industry: ${paletteVal}\nRequirements: ${notesVal}`
    );
    setPrefConfirmed(true);
    setPrefBrand('');
    setPrefEmail('');
    setPrefPhone('');
    setPrefPalette('');
    setPrefNotes('');
  };

  const handleDesignerSamplesChange = (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const files = Array.from(e.target.files || []);
    setDesignerSamples(files.map((f) => f.name));
  };

  const handleDesignerSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = designerName.trim();
    const cleanEmail = designerEmail.trim();
    const cleanPhone = designerPhone.trim();
    const cleanPortfolio = designerPortfolio.trim();
    const cleanNotes = designerNotes.trim();
    if (!cleanName || !cleanEmail) return;

    onSubmitDesignerApplication({
      designerName: cleanName,
      email: cleanEmail,
      phone: cleanPhone || undefined,
      specialty: designerSpecialty,
      portfolioUrl: cleanPortfolio || undefined,
      sampleFileNames: designerSamples,
      notes: cleanNotes,
    });

    const sampleLine =
      designerSamples.length > 0
        ? designerSamples.join(', ')
        : 'Attaching logo sample files to this message';
    setLastDesignerSummary(
      `Designer Application — Work Under Kala Mark Studio\nName: ${cleanName}\nEmail: ${cleanEmail}\nPhone/WhatsApp: ${cleanPhone || 'N/A'}\nSpecialty: ${designerSpecialty}\nPortfolio Link: ${cleanPortfolio || 'N/A'}\nSample Files: ${sampleLine}\nNote: ${cleanNotes}\n\n(Please attach your sample design files before sending.)`
    );
    setDesignerConfirmed(true);
    setDesignerName('');
    setDesignerEmail('');
    setDesignerPhone('');
    setDesignerPortfolio('');
    setDesignerSamples([]);
    setDesignerNotes('');
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) {
      setDropImageData('');
      return;
    }
    const reader = new FileReader();
    reader.onload = (ev) => {
      if (typeof ev.target?.result === 'string') {
        setDropImageData(ev.target.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleUploadSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanTitle = dropTitle.trim();
    if (!cleanTitle) return;
    const priceNum = Math.max(15, Number(dropPrice) || 39);
    const categoryLabel =
      dropCategory.charAt(0).toUpperCase() + dropCategory.slice(1);
    const newLogo: LogoItem = {
      id: `drop-${Date.now()}`,
      markCode: `KM-0${Math.floor(44 + Math.random() * 50)}`,
      title: cleanTitle,
      categories: ['today', dropCategory],
      categoryLabel: `New Today · ${categoryLabel}`,
      priceUsd: priceNum,
      priceInr: Math.round(priceNum * 82),
      description: `Newly published 1-of-1 ${categoryLabel.toLowerCase()} mark crafted in Kala Mark studio. Includes custom wordmark pairing and full commercial vector rights.`,
      imageUrl: dropImageData || FALLBACK_LOGO_URL,
      imageAlt: `${cleanTitle} logo mark`,
      badgeText: 'New Today · 1-of-1',
      badgeTone: 'secondary',
      featuredSpan: 'col-1',
      defaultWordmark: cleanTitle,
    };
    onAddDailyDrop(newLogo);
    setIsUploadModalOpen(false);
    setDropTitle('');
    setDropCategory('botanical');
    setDropPrice('39');
    setDropImageData('');
  };

  const getCardGridClasses = (logo: LogoItem, idx: number): string => {
    if (activeFilter === 'all') {
      if (logo.featuredSpan === 'col-2' || (idx === 0 && logos.length === 6)) {
        return 'lg:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-gutter-lg items-center p-6';
      }
      if (logo.featuredSpan === 'col-3') {
        return 'lg:col-span-3 grid grid-cols-1 md:grid-cols-3 gap-gutter-lg items-center p-6';
      }
    }
    return 'flex flex-col justify-between gap-4 p-5';
  };

  return (
    <main id="top" className="flex-1">
      {/* Bold Typographic Hero + Inline Category Filter Bar */}
      <section className="max-w-7xl mx-auto px-gutter-md md:px-page-margin pt-gutter-xl md:pt-section pb-gutter-xl">
        <div className="flex flex-col gap-gutter-lg max-w-4xl">
          <div className="flex flex-wrap items-center gap-gutter-sm">
            <span
              role="status"
              className="inline-flex items-center px-3 py-1 rounded-full bg-light-secondary-container text-light-on-secondary-container font-label text-label-sm"
            >
              All Styles · Crafted Strictly On Request
            </span>
            <span className="font-mono text-mono-sm text-light-on-surface-variant">
              Every design style available · Made on request · SVG · AI · EPS · 48h handover
            </span>
          </div>

          <h1 className="font-display text-display-lg-mobile md:text-display-lg text-light-on-surface text-balance">
            Every design you want, crafted on request.
          </h1>

          <p className="font-body text-body-lg text-light-on-surface-variant max-w-prose text-pretty">
            We offer every logo and brand identity style you can imagine—botanical,
            bilingual, geometric, typographic, luxury, or minimal—and work exclusively
            on your request. Browse our showcase or send your brief to begin.
          </p>

          <div className="flex flex-wrap items-center gap-gutter-md pt-1">
            <button
              type="button"
              onClick={() =>
                document
                  .getElementById('commissions')
                  ?.scrollIntoView({ behavior: 'smooth' })
              }
              className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-DEFAULT bg-light-primary text-light-on-primary font-body text-label-lg hover:bg-light-primary-container transition-colors cursor-pointer"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                draw
              </span>
              <span>Request Your Design</span>
            </button>
            <button
              type="button"
              onClick={() =>
                document
                  .getElementById('logo-shop')
                  ?.scrollIntoView({ behavior: 'smooth' })
              }
              className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-DEFAULT bg-light-surface-container-low text-light-on-surface border border-light-outline-variant font-body text-label-lg hover:bg-light-surface-container transition-colors cursor-pointer"
            >
              <span>Explore Style Showcase</span>
            </button>
          </div>
        </div>

        {/* Inline Category Filter Bar */}
        <div
          id="logo-shop"
          className="mt-gutter-xl pt-gutter-lg border-t border-light-outline-variant flex flex-wrap items-center justify-between gap-gutter-md"
        >
          <div
            className="flex flex-wrap items-center gap-gutter-sm"
            role="group"
            aria-label="Filter logos by style"
          >
            {FILTER_OPTIONS.map((opt) => {
              const isSelected = activeFilter === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => setActiveFilter(opt.id)}
                  className={`inline-flex items-center gap-2 px-4 py-2 rounded-full font-label text-label-md transition-colors duration-state-change ease-state-change whitespace-nowrap shrink-0 cursor-pointer ${
                    isSelected
                      ? 'bg-light-primary text-light-on-primary'
                      : 'bg-light-surface-container-low text-light-on-surface border border-light-outline-variant hover:bg-light-surface-container'
                  }`}
                >
                  <span>{opt.label}</span>
                  {opt.id === 'all' && (
                    <span className="font-mono text-mono-sm opacity-90 tabular-nums">
                      {logos.length}
                    </span>
                  )}
                  {opt.id === 'today' && (
                    <span
                      className={`font-mono text-mono-sm tabular-nums ${
                        isSelected ? 'text-light-on-primary opacity-90' : 'text-light-primary'
                      }`}
                    >
                      {todayCount}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-gutter-md">
            <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
              Showing {filteredLogos.length} of {logos.length} marks
            </span>
            <button
              type="button"
              onClick={() => setIsUploadModalOpen(true)}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-DEFAULT bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant font-body text-label-md hover:bg-light-surface-container focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary transition-colors duration-state-change ease-state-change whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                add
              </span>
              <span>Add Daily Drop</span>
            </button>
          </div>
        </div>
      </section>

      {/* Asymmetric Gallery Grid */}
      <section className="max-w-7xl mx-auto px-gutter-md md:px-page-margin pb-section">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter-lg items-stretch">
          {filteredLogos.map((logo, idx) => {
            const isWideTwo =
              activeFilter === 'all' &&
              (logo.featuredSpan === 'col-2' || (idx === 0 && logos.length === 6));
            const isWideThree =
              activeFilter === 'all' && logo.featuredSpan === 'col-3';
            const isFeatured = isWideTwo || isWideThree;

            return (
              <article
                key={logo.id}
                className={`bg-light-surface-container-lowest rounded-lg shadow-[0_8px_24px_rgba(28,28,25,0.06)] hover:-translate-y-0.5 transition-transform duration-surface-enter ease-surface-enter ${getCardGridClasses(
                  logo,
                  idx
                )}`}
              >
                <button
                  type="button"
                  onClick={() => onSelectLogo(logo)}
                  onContextMenu={(e) => e.preventDefault()}
                  aria-label={`Inspect ${logo.title} details and mockups`}
                  className="protected-preview relative aspect-square w-full rounded-DEFAULT bg-light-surface-container-low overflow-hidden flex items-center justify-center p-4 cursor-pointer group focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary"
                >
                  <ProtectedImage
                    src={logo.imageUrl}
                    alt={logo.imageAlt}
                    watermarked
                    className="w-full h-full object-contain rounded-sm bg-light-surface-container-lowest transition-transform duration-surface-enter group-hover:scale-[1.02]"
                  />
                  {logo.sold && (
                    <span className="absolute top-3 right-3 z-20 px-2.5 py-1 rounded-full bg-light-inverse-surface text-light-inverse-on-surface font-mono text-mono-sm">
                      Sold · Retired
                    </span>
                  )}
                </button>

                {isFeatured ? (
                  <div
                    className={`${
                      isWideThree ? 'md:col-span-2' : ''
                    } flex flex-col justify-between h-full gap-gutter-md`}
                  >
                    <div className="flex flex-col gap-gutter-sm">
                      <div className="flex items-center justify-between gap-2">
                        {logo.badgeText ? (
                          <span
                            role="status"
                            className={`inline-flex items-center px-3 py-1 rounded-full font-label text-label-sm ${
                              logo.badgeTone === 'secondary'
                                ? 'bg-light-secondary-container text-light-on-secondary-container'
                                : 'bg-light-surface-container text-light-on-surface'
                            }`}
                          >
                            {logo.badgeText}
                          </span>
                        ) : (
                          <span className="font-mono text-mono-sm text-light-on-surface-variant">
                            Mark #{logo.markCode}
                          </span>
                        )}
                        <span className="font-mono text-mono-md text-light-primary tabular-nums">
                          ${logo.priceUsd}
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={() => onSelectLogo(logo)}
                        className="text-left cursor-pointer group"
                      >
                        <h3 className="font-headline text-headline-md text-light-on-surface mt-1 group-hover:text-light-primary transition-colors">
                          {logo.title}
                        </h3>
                      </button>

                      <p className="font-label text-label-md text-light-on-surface-variant">
                        {logo.categoryLabel}
                      </p>
                      <p className="font-body text-body-md text-light-on-surface-variant text-pretty mt-1">
                        {logo.description}
                      </p>
                    </div>

                    <footer className="flex items-center justify-between gap-3 pt-4 border-t border-light-outline-variant">
                      <button
                        type="button"
                        onClick={() => onSelectLogo(logo)}
                        className="font-mono text-mono-sm text-light-on-surface-variant hover:text-light-primary transition-colors cursor-pointer"
                      >
                        SVG · AI · EPS · Mockups →
                      </button>
                      <button
                        type="button"
                        disabled={logo.sold}
                        onClick={() => openPurchase(logo)}
                        className="inline-flex items-center justify-center px-5 py-2.5 rounded-DEFAULT bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-primary-container disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-state-change ease-state-change whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <span>{logo.sold ? 'Sold Exclusive' : 'Buy Exclusive'}</span>
                      </button>
                    </footer>
                  </div>
                ) : (
                  <>
                    <header className="flex items-start justify-between gap-3">
                      <div className="flex flex-col gap-1">
                        <button
                          type="button"
                          onClick={() => onSelectLogo(logo)}
                          className="text-left cursor-pointer group"
                        >
                          <h3 className="font-headline text-title-lg text-light-on-surface group-hover:text-light-primary transition-colors">
                            {logo.title}
                          </h3>
                        </button>
                        <p className="font-label text-label-md text-light-on-surface-variant">
                          {logo.categoryLabel}
                        </p>
                      </div>
                      <span className="font-mono text-mono-md text-light-primary tabular-nums">
                        ${logo.priceUsd}
                      </span>
                    </header>
                    <footer className="flex items-center justify-between gap-3 pt-2 border-t border-light-outline-variant">
                      <button
                        type="button"
                        onClick={() => onSelectLogo(logo)}
                        className="font-mono text-mono-sm text-light-on-surface-variant hover:text-light-primary transition-colors cursor-pointer"
                      >
                        SVG · AI · EPS
                      </button>
                      <button
                        type="button"
                        disabled={logo.sold}
                        onClick={() => openPurchase(logo)}
                        className="inline-flex items-center justify-center px-4 py-2 rounded-DEFAULT bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-primary-container disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-state-change ease-state-change whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <span>{logo.sold ? 'Sold Exclusive' : 'Buy Exclusive'}</span>
                      </button>
                    </footer>
                  </>
                )}
              </article>
            );
          })}
        </div>
      </section>

      {/* Process Strip */}
      <section
        id="how-it-works"
        className="bg-light-surface-container-low border-y border-light-outline-variant py-section"
      >
        <div className="max-w-7xl mx-auto px-gutter-md md:px-page-margin">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-gutter-md mb-gutter-xl">
            <div>
              <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-light-on-surface">
                Built strictly on your request in 48 hours
              </h2>
            </div>
            <p className="font-body text-body-md text-light-on-surface-variant max-w-md text-pretty">
              We have every design style you want—crafted to order only when you submit a request, with full commercial ownership transfer.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-lg items-stretch">
            <article className="bg-light-surface-container-lowest rounded-lg p-6 shadow-[0_8px_24px_rgba(28,28,25,0.06)] flex flex-col gap-3 h-full">
              <header className="flex items-center justify-between gap-2">
                <h3 className="font-headline text-title-lg text-light-on-surface">
                  Submit Your Request
                </h3>
                <span className="font-mono text-mono-sm text-light-primary tabular-nums">
                  Step 1
                </span>
              </header>
              <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
                Pick any showcase direction or share your own vision. Because we work exclusively on request, every project starts with your exact brief.
              </p>
            </article>

            <article className="bg-light-surface-container-lowest rounded-lg p-6 shadow-[0_8px_24px_rgba(28,28,25,0.06)] flex flex-col gap-3 h-full">
              <header className="flex items-center justify-between gap-2">
                <h3 className="font-headline text-title-lg text-light-on-surface">
                  Custom Crafting &amp; Proof
                </h3>
                <span className="font-mono text-mono-sm text-light-primary tabular-nums">
                  24h
                </span>
              </header>
              <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
                Share your business name and palette preference. We design and typeset your bespoke lockup and send a proof for approval.
              </p>
            </article>

            <article className="bg-light-surface-container-lowest rounded-lg p-6 shadow-[0_8px_24px_rgba(28,28,25,0.06)] flex flex-col gap-3 h-full">
              <header className="flex items-center justify-between gap-2">
                <h3 className="font-headline text-title-lg text-light-on-surface">
                  Full Vector Handover
                </h3>
                <span className="font-mono text-mono-sm text-light-primary tabular-nums">
                  48h
                </span>
              </header>
              <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
                Download editable SVG, AI, EPS, and high-res PNG files with full
                commercial usage rights for your brand.
              </p>
            </article>
          </div>
        </div>
      </section>

      {/* Personalized Custom Design & 1-on-1 Consultation + Preference Sheet */}
      <section
        id="commissions"
        className="max-w-7xl mx-auto px-gutter-md md:px-page-margin py-section"
      >
        <div className="bg-light-surface-container-low border border-light-outline-variant rounded-xl p-gutter-lg md:p-gutter-xl grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start">
          {/* Left Column */}
          <div className="lg:col-span-5 flex flex-col gap-gutter-md">
            <span className="font-mono text-mono-sm text-light-primary">
              Personalized Custom Design · $149 / ₹11,999
            </span>
            <h2 className="font-headline text-display-md-mobile md:text-display-md text-light-on-surface text-balance">
              Need a logo designed 1-on-1 with you?
            </h2>
            <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
              Fill out the preference sheet to book a personal consultation session.
              We&apos;ll discuss your brand story together and craft a custom mark
              from scratch.
            </p>

            <ul className="flex flex-col gap-3 pt-2">
              <li className="flex items-center gap-2.5 font-body text-body-md text-light-on-surface">
                <span
                  className="material-symbols-outlined text-title-md text-light-primary"
                  aria-hidden="true"
                >
                  video_call
                </span>
                <span>1-on-1 Consultation Session (30 min call)</span>
              </li>
              <li className="flex items-center gap-2.5 font-body text-body-md text-light-on-surface">
                <span
                  className="material-symbols-outlined text-title-md text-light-primary"
                  aria-hidden="true"
                >
                  palette
                </span>
                <span>3 original concepts + 2 revision rounds</span>
              </li>
              <li className="flex items-center gap-2.5 font-body text-body-md text-light-on-surface">
                <span
                  className="material-symbols-outlined text-title-md text-light-primary"
                  aria-hidden="true"
                >
                  verified
                </span>
                <span>Full SVG, AI, EPS files &amp; commercial rights</span>
              </li>
            </ul>

            <div className="pt-4 border-t border-light-outline-variant flex flex-col gap-2.5 text-light-on-surface-variant">
              <div className="flex items-center gap-2">
                <span
                  className="material-symbols-outlined text-title-md text-light-primary"
                  aria-hidden="true"
                >
                  call
                </span>
                <a
                  href={`tel:${studioContact.phone.replace(/\s+/g, '')}`}
                  className="font-mono text-mono-sm hover:text-light-primary transition-colors"
                >
                  Direct support: {studioContact.phone}
                </a>
              </div>

              {!isEditingContact ? (
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span
                      className="material-symbols-outlined text-title-md text-light-primary"
                      aria-hidden="true"
                    >
                      mail
                    </span>
                    <a
                      href={`mailto:${studioContact.receivingEmail}`}
                      className="font-mono text-mono-sm hover:text-light-primary transition-colors"
                    >
                      Receive messages: {studioContact.receivingEmail}
                    </a>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setReceivingEmailDraft(studioContact.receivingEmail);
                      setIsEditingContact(true);
                    }}
                    className="font-label text-label-sm text-light-primary hover:underline cursor-pointer"
                  >
                    Change mail ID
                  </button>
                </div>
              ) : (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!receivingEmailDraft.trim()) return;
                    onUpdateStudioContact({
                      ...studioContact,
                      receivingEmail: receivingEmailDraft.trim(),
                    });
                    setIsEditingContact(false);
                  }}
                  className="flex flex-wrap items-center gap-2"
                >
                  <input
                    type="email"
                    required
                    value={receivingEmailDraft}
                    onChange={(e) => setReceivingEmailDraft(e.target.value)}
                    placeholder="Enter your receiving email"
                    aria-label="Receiving email address for messages"
                    className="flex-1 min-w-[180px] rounded-DEFAULT border border-light-outline-variant bg-light-surface-container-lowest px-3 py-1.5 font-mono text-mono-sm text-light-on-surface focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                  />
                  <button
                    type="submit"
                    className="px-3 py-1.5 rounded-DEFAULT bg-light-primary text-light-on-primary font-label text-label-sm hover:bg-light-primary-container cursor-pointer"
                  >
                    Save
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsEditingContact(false)}
                    className="px-2.5 py-1.5 rounded-DEFAULT border border-light-outline-variant font-label text-label-sm text-light-on-surface hover:bg-light-surface-container cursor-pointer"
                  >
                    Cancel
                  </button>
                </form>
              )}
            </div>
          </div>

          {/* Right Column: Client Preference Sheet */}
          <div className="lg:col-span-7 bg-light-surface-container-lowest rounded-lg p-6 shadow-[0_8px_24px_rgba(28,28,25,0.06)] flex flex-col gap-gutter-md">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-headline text-headline-md text-light-on-surface">
                Client Preference Sheet
              </h3>
              <span className="font-mono text-mono-sm text-light-primary">
                Includes 1 Consultation
              </span>
            </div>

            <form
              onSubmit={handlePreferenceSubmit}
              className="flex flex-col gap-gutter-md"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
                <label className="flex flex-col gap-1.5">
                  <span className="font-label text-label-md text-light-on-surface">
                    Brand / Startup Name
                  </span>
                  <input
                    type="text"
                    required
                    value={prefBrand}
                    onChange={(e) => setPrefBrand(e.target.value)}
                    placeholder="e.g. Kaveri Botanicals"
                    className="w-full rounded-DEFAULT border border-light-outline-variant bg-light-surface-container-low px-4 py-2.5 font-body text-body-md text-light-on-surface focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                  />
                </label>
                <label className="flex flex-col gap-1.5">
                  <span className="font-label text-label-md text-light-on-surface">
                    Your Email
                  </span>
                  <input
                    type="email"
                    required
                    value={prefEmail}
                    onChange={(e) => setPrefEmail(e.target.value)}
                    placeholder="founder@brand.com"
                    className="w-full rounded-DEFAULT border border-light-outline-variant bg-light-surface-container-low px-4 py-2.5 font-body text-body-md text-light-on-surface focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                  />
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
                <label className="flex flex-col gap-1.5">
                  <span className="font-label text-label-md text-light-on-surface">
                    Preferred Logo Style
                  </span>
                  <select
                    value={prefStyle}
                    onChange={(e) => setPrefStyle(e.target.value)}
                    className="w-full rounded-DEFAULT border border-light-outline-variant bg-light-surface-container-low px-4 py-2.5 font-body text-body-md text-light-on-surface focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                  >
                    <option>Bilingual / Cultural</option>
                    <option>Botanical / Organic</option>
                    <option>Geometric / Minimal</option>
                    <option>Typographic / Monogram</option>
                  </select>
                </label>
                <label className="flex flex-col gap-1.5">
                  <span className="font-label text-label-md text-light-on-surface">
                    1-on-1 Consultation Slot
                  </span>
                  <select
                    value={prefSlot}
                    onChange={(e) => setPrefSlot(e.target.value)}
                    className="w-full rounded-DEFAULT border border-light-outline-variant bg-light-surface-container-low px-4 py-2.5 font-body text-body-md text-light-on-surface focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                  >
                    <option>Morning (10 AM – 1 PM IST)</option>
                    <option>Afternoon (2 PM – 5 PM IST)</option>
                    <option>Evening (6 PM – 9 PM IST)</option>
                  </select>
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
                <label className="flex flex-col gap-1.5">
                  <span className="font-label text-label-md text-light-on-surface">
                    Your Phone / WhatsApp
                  </span>
                  <input
                    type="tel"
                    value={prefPhone}
                    onChange={(e) => setPrefPhone(e.target.value)}
                    placeholder="e.g. +91 9876543210"
                    className="w-full rounded-DEFAULT border border-light-outline-variant bg-light-surface-container-low px-4 py-2.5 font-mono text-mono-md text-light-on-surface focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                  />
                </label>
                <label className="flex flex-col gap-1.5">
                  <span className="font-label text-label-md text-light-on-surface">
                    Preferred Color Palette &amp; Industry
                  </span>
                  <input
                    type="text"
                    required
                    value={prefPalette}
                    onChange={(e) => setPrefPalette(e.target.value)}
                    placeholder="e.g. Crimson & Gold for an artisanal tea brand"
                    className="w-full rounded-DEFAULT border border-light-outline-variant bg-light-surface-container-low px-4 py-2.5 font-body text-body-md text-light-on-surface focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                  />
                </label>
              </div>

              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-light-on-surface">
                  Your Requirements &amp; Brand Story
                </span>
                <textarea
                  rows={3}
                  required
                  value={prefNotes}
                  onChange={(e) => setPrefNotes(e.target.value)}
                  placeholder="Share symbols you like, target audience, and where you will use the logo..."
                  className="w-full rounded-DEFAULT border border-light-outline-variant bg-light-surface-container-low px-4 py-2.5 font-body text-body-md text-light-on-surface focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                />
              </label>

              <button
                type="submit"
                className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-DEFAULT bg-light-primary text-light-on-primary font-body text-label-lg hover:bg-light-primary-container focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary transition-colors duration-state-change ease-state-change cursor-pointer"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  event_available
                </span>
                <span>Book 1-on-1 Consultation &amp; Submit Sheet</span>
              </button>
            </form>

            {prefConfirmed && (
              <div className="font-body text-body-md text-light-tertiary bg-light-surface-container-low p-4 rounded-DEFAULT border border-light-outline-variant flex flex-col gap-3">
                <p>
                  Preference sheet &amp; 1-on-1 consultation request saved! Send
                  it directly to Kala Mark now so we confirm your slot immediately:
                </p>
                <div className="flex flex-wrap items-center gap-2.5">
                  <a
                    href={`https://wa.me/${studioContact.phone.replace(/\D/g, '')}?text=${encodeURIComponent(lastPrefSummary)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-DEFAULT bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-primary-container transition-colors"
                  >
                    <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                      chat
                    </span>
                    <span>Send on WhatsApp ({studioContact.phone})</span>
                  </a>
                  <a
                    href={`mailto:${studioContact.receivingEmail}?subject=${encodeURIComponent('New Kala Mark 1-on-1 Consultation')}&body=${encodeURIComponent(lastPrefSummary)}`}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-DEFAULT bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant font-label text-label-md hover:bg-light-surface-container transition-colors"
                  >
                    <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                      mail
                    </span>
                    <span>Email {studioContact.receivingEmail}</span>
                  </a>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Designers: Put Your Design & Work Under Kala Mark Studio */}
      <section
        id="join-studio"
        className="max-w-7xl mx-auto px-gutter-md md:px-page-margin pb-section"
      >
        <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-gutter-lg md:p-gutter-xl shadow-[0_8px_24px_rgba(28,28,25,0.06)] grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start">
          <div className="lg:col-span-5 flex flex-col gap-gutter-md">
            <span className="font-mono text-mono-sm text-light-primary">
              Designers &amp; Creators · Collaborate With Us
            </span>
            <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-light-on-surface text-balance">
              Put your designs on Kala Mark &amp; work with us
            </h2>
            <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
              Are you a logo or brand identity designer looking to list your original marks or work under Kala Mark Studio? Send us your portfolio and sample designs directly.
            </p>
            <div className="bg-light-surface-container-low rounded-lg p-4 border border-light-outline-variant flex flex-col gap-2.5">
              <span className="font-label text-label-md text-light-on-surface">
                Direct Sample Submission Channels
              </span>
              <a
                href={`mailto:${studioContact.receivingEmail}?subject=${encodeURIComponent('Logo Designer Application & Samples — Kala Mark')}`}
                className="inline-flex items-center gap-2 font-mono text-mono-sm text-light-primary hover:underline"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  mail
                </span>
                <span>{studioContact.receivingEmail}</span>
              </a>
              <a
                href={`https://wa.me/${studioContact.phone.replace(/\D/g, '')}?text=${encodeURIComponent('Hi Kala Mark Studio, I am a logo designer and would like to share my portfolio & sample designs to work with you.')}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 font-mono text-mono-sm text-light-on-surface-variant hover:text-light-primary"
              >
                <span className="material-symbols-outlined text-title-md text-light-primary" aria-hidden="true">
                  chat
                </span>
                <span>WhatsApp Samples: {studioContact.phone}</span>
              </a>
            </div>
          </div>

          <div className="lg:col-span-7 flex flex-col gap-gutter-md">
            <form
              onSubmit={handleDesignerSubmit}
              className="flex flex-col gap-gutter-md"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
                <label className="flex flex-col gap-1.5">
                  <span className="font-label text-label-md text-light-on-surface">
                    Your Full Name *
                  </span>
                  <input
                    type="text"
                    required
                    value={designerName}
                    onChange={(e) => setDesignerName(e.target.value)}
                    placeholder="e.g. Priya Verma"
                    className="w-full rounded-DEFAULT border border-light-outline-variant bg-light-surface-container-low px-4 py-2.5 font-body text-body-md text-light-on-surface focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                  />
                </label>
                <label className="flex flex-col gap-1.5">
                  <span className="font-label text-label-md text-light-on-surface">
                    Your Email *
                  </span>
                  <input
                    type="email"
                    required
                    value={designerEmail}
                    onChange={(e) => setDesignerEmail(e.target.value)}
                    placeholder="designer@studio.com"
                    className="w-full rounded-DEFAULT border border-light-outline-variant bg-light-surface-container-low px-4 py-2.5 font-body text-body-md text-light-on-surface focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                  />
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
                <label className="flex flex-col gap-1.5">
                  <span className="font-label text-label-md text-light-on-surface">
                    WhatsApp / Phone
                  </span>
                  <input
                    type="tel"
                    value={designerPhone}
                    onChange={(e) => setDesignerPhone(e.target.value)}
                    placeholder="+91 9876543210"
                    className="w-full rounded-DEFAULT border border-light-outline-variant bg-light-surface-container-low px-4 py-2.5 font-mono text-mono-md text-light-on-surface focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                  />
                </label>
                <label className="flex flex-col gap-1.5">
                  <span className="font-label text-label-md text-light-on-surface">
                    Design Specialty
                  </span>
                  <select
                    value={designerSpecialty}
                    onChange={(e) => setDesignerSpecialty(e.target.value)}
                    className="w-full rounded-DEFAULT border border-light-outline-variant bg-light-surface-container-low px-4 py-2.5 font-body text-body-md text-light-on-surface focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                  >
                    <option>Botanical &amp; Organic</option>
                    <option>Bilingual / Cultural</option>
                    <option>Geometric &amp; Minimal</option>
                    <option>Typographic &amp; Monogram</option>
                    <option>All Brand Identity Styles</option>
                  </select>
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
                <label className="flex flex-col gap-1.5">
                  <span className="font-label text-label-md text-light-on-surface">
                    Portfolio / Behance / Drive Link
                  </span>
                  <input
                    type="url"
                    value={designerPortfolio}
                    onChange={(e) => setDesignerPortfolio(e.target.value)}
                    placeholder="https://behance.net/yourwork"
                    className="w-full rounded-DEFAULT border border-light-outline-variant bg-light-surface-container-low px-4 py-2.5 font-body text-body-md text-light-on-surface focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                  />
                </label>
                <label className="flex flex-col gap-1.5">
                  <span className="font-label text-label-md text-light-on-surface">
                    Select Sample Logo Files
                  </span>
                  <input
                    type="file"
                    multiple
                    accept="image/*,.svg,.pdf,.ai,.eps"
                    onChange={handleDesignerSamplesChange}
                    className="w-full rounded-DEFAULT border border-light-outline-variant bg-light-surface-container-low px-3 py-2 font-body text-body-md text-light-on-surface file:mr-3 file:rounded-sm file:border-0 file:bg-light-primary file:px-3 file:py-1.5 file:font-label file:text-label-sm file:text-light-on-primary"
                  />
                </label>
              </div>

              {designerSamples.length > 0 && (
                <div className="flex flex-wrap items-center gap-2 text-mono-sm font-mono text-light-tertiary bg-light-surface-container-low px-3 py-2 rounded-DEFAULT border border-light-outline-variant">
                  <span>Selected samples ({designerSamples.length}):</span>
                  <span>{designerSamples.join(', ')}</span>
                </div>
              )}

              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-light-on-surface">
                  About Your Experience &amp; Designs *
                </span>
                <textarea
                  rows={2}
                  required
                  value={designerNotes}
                  onChange={(e) => setDesignerNotes(e.target.value)}
                  placeholder="Tell us about your logo style, years of experience, and whether you want to upload 1-of-1 marks or take custom projects..."
                  className="w-full rounded-DEFAULT border border-light-outline-variant bg-light-surface-container-low px-4 py-2.5 font-body text-body-md text-light-on-surface focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                />
              </label>

              <button
                type="submit"
                className="w-full inline-flex items-center justify-center gap-2 px-6 py-3 rounded-DEFAULT bg-light-primary text-light-on-primary font-body text-label-lg hover:bg-light-primary-container transition-colors cursor-pointer"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  palette
                </span>
                <span>Submit Application &amp; Send Samples</span>
              </button>
            </form>

            {designerConfirmed && (
              <div className="font-body text-body-md text-light-tertiary bg-light-surface-container-low p-4 rounded-DEFAULT border border-light-outline-variant flex flex-col gap-3">
                <p>
                  Application saved! Click below to mail your sample files directly to{' '}
                  <strong>{studioContact.receivingEmail}</strong> (remember to attach your sample images/vectors) or send on WhatsApp:
                </p>
                <div className="flex flex-wrap items-center gap-2.5">
                  <a
                    href={`mailto:${studioContact.receivingEmail}?subject=${encodeURIComponent('Designer Application & Samples — Kala Mark Studio')}&body=${encodeURIComponent(lastDesignerSummary)}`}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-DEFAULT bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-primary-container transition-colors"
                  >
                    <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                      mail
                    </span>
                    <span>Mail Samples to {studioContact.receivingEmail}</span>
                  </a>
                  <a
                    href={`https://wa.me/${studioContact.phone.replace(/\D/g, '')}?text=${encodeURIComponent(lastDesignerSummary)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-DEFAULT bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant font-label text-label-md hover:bg-light-surface-container transition-colors"
                  >
                    <span className="material-symbols-outlined text-title-md text-light-primary" aria-hidden="true">
                      chat
                    </span>
                    <span>Send Samples on WhatsApp ({studioContact.phone})</span>
                  </a>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Interactive Purchase / Wordmark Modal */}
      {purchaseTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-light-on-surface/50 p-gutter-md"
          role="dialog"
          aria-modal="true"
          aria-labelledby="purchase-modal-title"
        >
          <div className="bg-light-surface-container-lowest rounded-lg max-w-lg w-full p-6 shadow-[0_8px_24px_rgba(28,28,25,0.16)] flex flex-col gap-gutter-md">
            <div className="flex items-start justify-between gap-4">
              <div>
                <span className="font-label text-label-sm text-light-on-surface-variant">
                  {purchaseTarget.categoryLabel}
                </span>
                <h3
                  id="purchase-modal-title"
                  className="font-headline text-headline-md text-light-on-surface"
                >
                  {purchaseTarget.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setPurchaseTarget(null)}
                aria-label="Close dialog"
                className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-surface-container-low text-light-on-surface hover:bg-light-surface-container transition-colors duration-state-change ease-state-change cursor-pointer"
              >
                <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                  close
                </span>
              </button>
            </div>

            <div className="p-4 rounded-DEFAULT bg-light-surface-container-low flex items-center justify-between">
              <span className="font-body text-body-md text-light-on-surface">
                Exclusive 1-of-1 Commercial License
              </span>
              <span className="font-mono text-mono-md text-light-primary tabular-nums">
                ${purchaseTarget.priceUsd}
              </span>
            </div>

            <form onSubmit={handlePurchaseSubmit} className="flex flex-col gap-gutter-md">
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-light-on-surface">
                  Your Brand Name (for free wordmark adaptation)
                </span>
                <input
                  type="text"
                  required
                  value={purchaseBrandName}
                  onChange={(e) => setPurchaseBrandName(e.target.value)}
                  placeholder="e.g. Vana Roasters"
                  className="w-full rounded-DEFAULT border border-light-outline-variant bg-light-surface-container-lowest px-4 py-2.5 font-body text-body-md text-light-on-surface focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-light-on-surface">
                  Email for Vector Files
                </span>
                <input
                  type="email"
                  required
                  value={purchaseEmail}
                  onChange={(e) => setPurchaseEmail(e.target.value)}
                  placeholder="founder@brand.com"
                  className="w-full rounded-DEFAULT border border-light-outline-variant bg-light-surface-container-lowest px-4 py-2.5 font-body text-body-md text-light-on-surface focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                />
              </label>
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-DEFAULT bg-light-primary text-light-on-primary font-body text-label-lg hover:bg-light-primary-container transition-colors duration-state-change ease-state-change cursor-pointer"
              >
                <span>Complete Exclusive Purchase</span>
              </button>
            </form>

            {purchaseConfirmed && (
              <p className="font-body text-body-md text-light-tertiary bg-light-surface-container-low p-3 rounded-DEFAULT">
                Added to your checkout reservation! Redirecting to complete your
                1-of-1 transfer.
              </p>
            )}
          </div>
        </div>
      )}

      {/* Interactive Custom Commission Modal */}
      {isCommissionModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-light-on-surface/50 p-gutter-md"
          role="dialog"
          aria-modal="true"
          aria-labelledby="commission-modal-title"
        >
          <div className="bg-light-surface-container-lowest rounded-lg max-w-lg w-full p-6 shadow-[0_8px_24px_rgba(28,28,25,0.16)] flex flex-col gap-gutter-md">
            <div className="flex items-start justify-between gap-4">
              <div>
                <span className="font-mono text-mono-sm text-light-primary">
                  2-Week Sprint · $149
                </span>
                <h3
                  id="commission-modal-title"
                  className="font-headline text-headline-md text-light-on-surface"
                >
                  Book a Custom Logo
                </h3>
              </div>
              <button
                type="button"
                onClick={() => {
                  setCommModalConfirmed(false);
                  onCloseCommissionModal();
                }}
                aria-label="Close dialog"
                className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-surface-container-low text-light-on-surface hover:bg-light-surface-container transition-colors duration-state-change ease-state-change cursor-pointer"
              >
                <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                  close
                </span>
              </button>
            </div>
            <form
              onSubmit={handleCommissionModalSubmit}
              className="flex flex-col gap-gutter-md"
            >
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-light-on-surface">
                  Studio or Brand Name
                </span>
                <input
                  type="text"
                  required
                  value={commModalBrand}
                  onChange={(e) => setCommModalBrand(e.target.value)}
                  placeholder="e.g. Kaveri Botanicals"
                  className="w-full rounded-DEFAULT border border-light-outline-variant bg-light-surface-container-lowest px-4 py-2.5 font-body text-body-md text-light-on-surface focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                />
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
                <label className="flex flex-col gap-1.5">
                  <span className="font-label text-label-md text-light-on-surface">
                    Your Email
                  </span>
                  <input
                    type="email"
                    required
                    value={commModalEmail}
                    onChange={(e) => setCommModalEmail(e.target.value)}
                    placeholder="founder@brand.com"
                    className="w-full rounded-DEFAULT border border-light-outline-variant bg-light-surface-container-lowest px-4 py-2.5 font-body text-body-md text-light-on-surface focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                  />
                </label>
                <label className="flex flex-col gap-1.5">
                  <span className="font-label text-label-md text-light-on-surface">
                    Phone / WhatsApp
                  </span>
                  <input
                    type="tel"
                    value={commModalPhone}
                    onChange={(e) => setCommModalPhone(e.target.value)}
                    placeholder="Optional"
                    className="w-full rounded-DEFAULT border border-light-outline-variant bg-light-surface-container-lowest px-4 py-2.5 font-mono text-mono-md text-light-on-surface focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                  />
                </label>
              </div>
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-light-on-surface">
                  Brief Notes
                </span>
                <textarea
                  rows={3}
                  required
                  value={commModalNotes}
                  onChange={(e) => setCommModalNotes(e.target.value)}
                  placeholder="Tell us about your audience, style references, and launch date..."
                  className="w-full rounded-DEFAULT border border-light-outline-variant bg-light-surface-container-lowest px-4 py-2.5 font-body text-body-md text-light-on-surface focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                />
              </label>
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-DEFAULT bg-light-primary text-light-on-primary font-body text-label-lg hover:bg-light-primary-container transition-colors duration-state-change ease-state-change cursor-pointer"
              >
                <span>Send Custom Brief</span>
              </button>
            </form>
            {commModalConfirmed && (
              <div className="font-body text-body-md text-light-tertiary bg-light-surface-container-low p-3.5 rounded-DEFAULT border border-light-outline-variant flex flex-col gap-2.5">
                <p>
                  Brief saved! Send it directly to the studio for faster kickoff:
                </p>
                <div className="flex flex-wrap items-center gap-2">
                  <a
                    href={`https://wa.me/${studioContact.phone.replace(/\D/g, '')}?text=${encodeURIComponent(lastModalSummary)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-DEFAULT bg-light-primary text-light-on-primary font-label text-label-sm hover:bg-light-primary-container"
                  >
                    <span>WhatsApp {studioContact.phone}</span>
                  </a>
                  <a
                    href={`mailto:${studioContact.receivingEmail}?subject=${encodeURIComponent('Custom Logo Brief — Kala Mark')}&body=${encodeURIComponent(lastModalSummary)}`}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-DEFAULT bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant font-label text-label-sm hover:bg-light-surface-container"
                  >
                    <span>Email Studio</span>
                  </a>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Interactive Publish Daily Drop Modal */}
      {isUploadModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-light-on-surface/50 p-gutter-md"
          role="dialog"
          aria-modal="true"
          aria-labelledby="upload-modal-title"
        >
          <div className="bg-light-surface-container-lowest rounded-lg max-w-lg w-full p-6 shadow-[0_8px_24px_rgba(28,28,25,0.16)] flex flex-col gap-gutter-md">
            <div className="flex items-start justify-between gap-4">
              <div>
                <span className="font-mono text-mono-sm text-light-primary">
                  Studio Publisher · Daily Drop
                </span>
                <h3
                  id="upload-modal-title"
                  className="font-headline text-headline-md text-light-on-surface"
                >
                  Add Daily Logo Design
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsUploadModalOpen(false)}
                aria-label="Close dialog"
                className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-surface-container-low text-light-on-surface hover:bg-light-surface-container transition-colors duration-state-change ease-state-change cursor-pointer"
              >
                <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                  close
                </span>
              </button>
            </div>
            <form onSubmit={handleUploadSubmit} className="flex flex-col gap-gutter-md">
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-light-on-surface">
                  Logo Title
                </span>
                <input
                  type="text"
                  required
                  value={dropTitle}
                  onChange={(e) => setDropTitle(e.target.value)}
                  placeholder="e.g. Marigold Crest"
                  className="w-full rounded-DEFAULT border border-light-outline-variant bg-light-surface-container-lowest px-4 py-2.5 font-body text-body-md text-light-on-surface focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                />
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
                <label className="flex flex-col gap-1.5">
                  <span className="font-label text-label-md text-light-on-surface">
                    Style Category
                  </span>
                  <select
                    value={dropCategory}
                    onChange={(e) => setDropCategory(e.target.value as LogoCategory)}
                    className="w-full rounded-DEFAULT border border-light-outline-variant bg-light-surface-container-lowest px-4 py-2.5 font-body text-body-md text-light-on-surface focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                  >
                    <option value="botanical">Botanical</option>
                    <option value="geometric">Geometric</option>
                    <option value="typographic">Typographic</option>
                    <option value="bilingual">Bilingual</option>
                  </select>
                </label>
                <label className="flex flex-col gap-1.5">
                  <span className="font-label text-label-md text-light-on-surface">
                    Exclusive Price (USD)
                  </span>
                  <input
                    type="number"
                    min={15}
                    step={1}
                    required
                    value={dropPrice}
                    onChange={(e) => setDropPrice(e.target.value)}
                    className="w-full rounded-DEFAULT border border-light-outline-variant bg-light-surface-container-lowest px-4 py-2.5 font-mono text-mono-md text-light-on-surface tabular-nums focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                  />
                </label>
              </div>
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-light-on-surface">
                  Logo Artwork (PNG, JPG, SVG)
                </span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="w-full rounded-DEFAULT border border-light-outline-variant bg-light-surface-container-low px-3 py-2 font-body text-body-md text-light-on-surface file:mr-3 file:rounded-sm file:border-0 file:bg-light-primary file:px-3 file:py-1.5 file:font-label file:text-label-md file:text-light-on-primary"
                />
              </label>
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-DEFAULT bg-light-primary text-light-on-primary font-body text-label-lg hover:bg-light-primary-container transition-colors duration-state-change ease-state-change cursor-pointer"
              >
                <span>Publish to Today&apos;s Drop</span>
              </button>
            </form>
          </div>
        </div>
      )}
    </main>
  );
};
