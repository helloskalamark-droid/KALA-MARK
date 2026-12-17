import React, { useState } from 'react';
import { UPI_QR_URL } from '../data/seedData';
import { CartItem, Currency, PaymentMethod, StudioContact } from '../types/kalamark';
import { formatAmount } from '../utils/currency';
import { ProtectedImage } from './ProtectedImage';

interface CartCheckoutPageProps {
  cart: CartItem[];
  defaultEmail: string;
  defaultHolderName: string;
  studioContact: StudioContact;
  onUpdateWordmark: (logoId: string, wordmarkName: string) => void;
  onRemoveItem: (logoId: string) => void;
  onCompleteOrder: (params: {
    email: string;
    holderName: string;
    currency: Currency;
    paymentMethod: PaymentMethod;
    methodLabel: string;
    totalUsd: number;
    totalDisplay: string;
  }) => string;
  onBrowseShop: () => void;
  onGoToDashboard: () => void;
}

export const CartCheckoutPage: React.FC<CartCheckoutPageProps> = ({
  cart,
  defaultEmail,
  defaultHolderName,
  studioContact,
  onUpdateWordmark,
  onRemoveItem,
  onCompleteOrder,
  onBrowseShop,
  onGoToDashboard,
}) => {
  const [currency, setCurrency] = useState<Currency>('USD');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('card');
  const [includeStyleGuide, setIncludeStyleGuide] = useState(false);
  const [includeSocialKit, setIncludeSocialKit] = useState(false);

  const [email, setEmail] = useState(defaultEmail === 'founder@brand.com' ? '' : defaultEmail);
  const [holderName, setHolderName] = useState(
    defaultHolderName === 'Akshar Botanicals LLC' ? '' : defaultHolderName
  );
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvc, setCardCvc] = useState('');
  const [cardZip, setCardZip] = useState('');
  const [upiRef, setUpiRef] = useState('');
  const [selectedBank, setSelectedBank] = useState('Bank of Baroda');
  const [bankTransferRef, setBankTransferRef] = useState('');

  const [confirmedOrderNumber, setConfirmedOrderNumber] = useState<string | null>(
    null
  );
  const [confirmedOrderText, setConfirmedOrderText] = useState('');

  const subtotalUsd = cart.reduce((sum, item) => sum + item.priceUsd, 0);
  const subtotalInr = cart.reduce((sum, item) => sum + item.priceInr, 0);

  const addonsUsd =
    (includeStyleGuide ? 19 : 0) + (includeSocialKit ? 15 : 0);
  const addonsInr =
    (includeStyleGuide ? 1499 : 0) + (includeSocialKit ? 1199 : 0);

  const subtotalDisplay = currency === 'INR' ? subtotalInr : subtotalUsd;
  const addonsDisplay = cart.length > 0 ? (currency === 'INR' ? addonsInr : addonsUsd) : 0;
  const totalDisplayNum = cart.length > 0 ? subtotalDisplay + addonsDisplay : 0;
  const totalUsd = cart.length > 0 ? subtotalUsd + addonsUsd : 0;

  const handleCheckoutSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (cart.length === 0) return;

    let methodLabel = 'Card •••• 3456';
    if (paymentMethod === 'card') {
      const digits = cardNumber.replace(/\D/g, '');
      const last4 = digits.length >= 4 ? digits.slice(-4) : '3456';
      methodLabel = `Card •••• ${last4}`;
    } else if (paymentMethod === 'upi') {
      methodLabel = upiRef.trim() ? `UPI · ${upiRef.trim()}` : 'UPI · Paytm';
    } else if (paymentMethod === 'paypal') {
      methodLabel = 'PayPal Express';
    } else {
      methodLabel = bankTransferRef.trim()
        ? `Bank · ${selectedBank} (${bankTransferRef.trim()})`
        : `Bank · ${selectedBank}`;
    }

    const orderNum = onCompleteOrder({
      email: email.trim() || defaultEmail,
      holderName: holderName.trim() || defaultHolderName,
      currency,
      paymentMethod,
      methodLabel,
      totalUsd,
      totalDisplay: formatAmount(totalDisplayNum, currency),
    });

    const summaryItems = cart
      .map((c) => `${c.title} (Wordmark: ${c.wordmarkName || c.title})`)
      .join(', ');
    setConfirmedOrderText(
      `Kala Mark Order ${orderNum}\nClient: ${holderName.trim() || defaultHolderName} (${email.trim() || defaultEmail})\nMarks: ${summaryItems}\nMethod: ${methodLabel}\nAmount: ${formatAmount(totalDisplayNum, currency)}`
    );
    setConfirmedOrderNumber(orderNum);
  };

  return (
    <main className="flex-1 max-w-6xl w-full mx-auto px-gutter-md md:px-page-margin py-gutter-xl md:py-section">
      {/* Page Heading */}
      <div className="flex flex-col gap-gutter-sm mb-gutter-xl">
        <div className="flex items-center gap-gutter-sm">
          <span
            role="status"
            className="inline-flex items-center px-3 py-1 rounded-full bg-light-secondary-container text-light-on-secondary-container font-label text-label-sm"
          >
            1-of-1 Rights Reserved for 15m
          </span>
        </div>
        <h1 className="font-display text-display-md-mobile md:text-display-md text-light-on-surface text-balance">
          Your cart &amp; exclusive transfer
        </h1>
      </div>

      {/* 2-Column Checkout Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start">
        {/* Left Column: Cart Items & Optional Studio Add-Ons */}
        <section className="lg:col-span-7 flex flex-col gap-gutter-lg" aria-label="Cart items">
          <div className="flex items-center justify-between">
            <h2 className="font-headline text-headline-md text-light-on-surface">
              Selected Marks (<span className="tabular-nums">{cart.length}</span>)
            </h2>
            <span className="font-mono text-mono-sm text-light-on-surface-variant">
              SVG · AI · EPS included
            </span>
          </div>

          {cart.length > 0 ? (
            <div className="flex flex-col gap-gutter-md">
              {cart.map((item) => (
                <article
                  key={item.logoId}
                  className="bg-light-surface-container-lowest rounded-lg p-5 shadow-[0_8px_24px_rgba(28,28,25,0.06)] flex flex-col sm:flex-row gap-gutter-lg items-start"
                >
                  <div className="w-28 h-28 shrink-0 rounded-DEFAULT bg-light-surface-container-low p-2 flex items-center justify-center overflow-hidden">
                    <ProtectedImage
                      src={item.imageUrl}
                      alt={item.imageAlt}
                      className="w-full h-full object-contain rounded-sm bg-light-surface-container-lowest"
                    />
                  </div>
                  <div className="flex-1 w-full flex flex-col gap-gutter-sm">
                    <div className="flex items-start justify-between gap-gutter-md">
                      <div>
                        <h3 className="font-headline text-title-lg text-light-on-surface">
                          {item.title}
                        </h3>
                        <p className="font-label text-label-md text-light-on-surface-variant">
                          {item.categoryLabel}
                        </p>
                      </div>
                      <div className="flex items-center gap-gutter-sm">
                        <span className="font-mono text-mono-md text-light-primary tabular-nums">
                          {formatAmount(
                            currency === 'INR' ? item.priceInr : item.priceUsd,
                            currency
                          )}
                        </span>
                        <button
                          type="button"
                          onClick={() => onRemoveItem(item.logoId)}
                          aria-label={`Remove ${item.title}`}
                          className="inline-flex items-center justify-center w-8 h-8 rounded-full text-light-on-surface-variant hover:bg-light-surface-container hover:text-light-error transition-colors duration-state-change ease-state-change cursor-pointer"
                        >
                          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                            delete
                          </span>
                        </button>
                      </div>
                    </div>
                    <label className="flex flex-col gap-1 pt-1">
                      <span className="font-label text-label-sm text-light-on-surface-variant">
                        Wordmark name for free 48h adaptation
                      </span>
                      <input
                        type="text"
                        value={item.wordmarkName}
                        onChange={(e) => onUpdateWordmark(item.logoId, e.target.value)}
                        placeholder="e.g. Lotus Tea House"
                        className="w-full rounded-DEFAULT border border-light-outline-variant bg-light-surface-container-low px-3.5 py-2 font-body text-body-md text-light-on-surface focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                      />
                    </label>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="bg-light-surface-container-low rounded-lg p-8 text-center flex flex-col items-center gap-gutter-md">
              <span
                className="material-symbols-outlined text-display-md text-light-on-surface-variant"
                aria-hidden="true"
              >
                shopping_bag
              </span>
              <h3 className="font-headline text-title-lg text-light-on-surface">
                {confirmedOrderNumber ? 'Transfer complete!' : 'Your cart is empty'}
              </h3>
              <p className="font-body text-body-md text-light-on-surface-variant max-w-sm">
                {confirmedOrderNumber
                  ? 'Your exclusive marks have been moved to your Brand Vault for proof review and vector download.'
                  : "Explore today's 1-of-1 logo drops to claim an exclusive mark for your brand."}
              </p>
              <div className="flex flex-wrap items-center justify-center gap-3">
                {confirmedOrderNumber && (
                  <button
                    type="button"
                    onClick={onGoToDashboard}
                    className="inline-flex items-center justify-center px-5 py-2.5 rounded-DEFAULT bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container transition-colors duration-state-change ease-state-change cursor-pointer"
                  >
                    <span>Open My Logos Vault</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={onBrowseShop}
                  className="inline-flex items-center justify-center px-5 py-2.5 rounded-DEFAULT bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant font-label text-label-lg hover:bg-light-surface-container transition-colors duration-state-change ease-state-change cursor-pointer"
                >
                  <span>Browse Logo Shop</span>
                </button>
              </div>
            </div>
          )}

          {/* Optional Add-ons */}
          <div className="bg-light-surface-container-low rounded-lg p-5 flex flex-col gap-gutter-md">
            <h3 className="font-headline text-title-lg text-light-on-surface">
              Optional Studio Add-Ons
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
              <label className="flex items-start gap-3 p-3.5 rounded-DEFAULT bg-light-surface-container-lowest border border-light-outline-variant cursor-pointer hover:border-light-primary transition-colors duration-state-change ease-state-change">
                <input
                  type="checkbox"
                  checked={includeStyleGuide}
                  onChange={(e) => setIncludeStyleGuide(e.target.checked)}
                  className="mt-1 rounded-sm border-light-outline text-light-primary focus:ring-light-primary"
                />
                <div className="flex-1 flex flex-col gap-0.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-label text-label-md text-light-on-surface">
                      Brand Style Guide
                    </span>
                    <span className="font-mono text-mono-sm text-light-primary tabular-nums">
                      +{formatAmount(currency === 'INR' ? 1499 : 19, currency)}
                    </span>
                  </div>
                  <span className="font-body text-body-md text-light-on-surface-variant">
                    Color codes &amp; font pairing PDF
                  </span>
                </div>
              </label>

              <label className="flex items-start gap-3 p-3.5 rounded-DEFAULT bg-light-surface-container-lowest border border-light-outline-variant cursor-pointer hover:border-light-primary transition-colors duration-state-change ease-state-change">
                <input
                  type="checkbox"
                  checked={includeSocialKit}
                  onChange={(e) => setIncludeSocialKit(e.target.checked)}
                  className="mt-1 rounded-sm border-light-outline text-light-primary focus:ring-light-primary"
                />
                <div className="flex-1 flex flex-col gap-0.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-label text-label-md text-light-on-surface">
                      Social Media Kit
                    </span>
                    <span className="font-mono text-mono-sm text-light-primary tabular-nums">
                      +{formatAmount(currency === 'INR' ? 1199 : 15, currency)}
                    </span>
                  </div>
                  <span className="font-body text-body-md text-light-on-surface-variant">
                    Sized avatars &amp; banner exports
                  </span>
                </div>
              </label>
            </div>
          </div>
        </section>

        {/* Right Column: Order Summary & Segmented Payment Form */}
        <aside
          className="lg:col-span-5 bg-light-surface-container-lowest rounded-lg p-6 shadow-[0_8px_24px_rgba(28,28,25,0.06)] flex flex-col gap-gutter-lg"
          aria-label="Order summary and payment"
        >
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-headline text-headline-md text-light-on-surface">
              Order Summary
            </h2>
            <div
              className="inline-flex items-center rounded-full bg-light-surface-container-low p-1 border border-light-outline-variant"
              role="group"
              aria-label="Select currency"
            >
              <button
                type="button"
                aria-pressed={currency === 'USD'}
                onClick={() => setCurrency('USD')}
                className={`px-3 py-1 rounded-full font-mono text-mono-sm transition-colors duration-state-change ease-state-change cursor-pointer whitespace-nowrap ${
                  currency === 'USD'
                    ? 'bg-light-primary text-light-on-primary'
                    : 'text-light-on-surface hover:bg-light-surface-container'
                }`}
              >
                $ USD
              </button>
              <button
                type="button"
                aria-pressed={currency === 'INR'}
                onClick={() => setCurrency('INR')}
                className={`px-3 py-1 rounded-full font-mono text-mono-sm transition-colors duration-state-change ease-state-change cursor-pointer whitespace-nowrap ${
                  currency === 'INR'
                    ? 'bg-light-primary text-light-on-primary'
                    : 'text-light-on-surface hover:bg-light-surface-container'
                }`}
              >
                ₹ INR
              </button>
            </div>
          </div>

          <div className="flex flex-col gap-gutter-sm pb-gutter-md border-b border-light-outline-variant">
            <div className="flex items-center justify-between">
              <span className="font-body text-body-md text-light-on-surface-variant">
                Exclusive Marks
              </span>
              <span className="font-mono text-mono-md text-light-on-surface tabular-nums">
                {formatAmount(subtotalDisplay, currency)}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="font-body text-body-md text-light-on-surface-variant">
                Wordmark Adaptation
              </span>
              <span className="font-mono text-mono-sm text-light-tertiary">
                Included
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="font-body text-body-md text-light-on-surface-variant">
                Studio Add-Ons
              </span>
              <span className="font-mono text-mono-md text-light-on-surface tabular-nums">
                {formatAmount(addonsDisplay, currency)}
              </span>
            </div>
            <div className="flex items-center justify-between pt-gutter-sm border-t border-light-outline-variant">
              <span className="font-headline text-title-lg text-light-on-surface">
                Total
              </span>
              <span className="font-mono text-title-lg text-light-primary tabular-nums">
                {formatAmount(totalDisplayNum, currency)}
              </span>
            </div>
          </div>

          <form onSubmit={handleCheckoutSubmit} className="flex flex-col gap-gutter-md">
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-light-on-surface">
                Email for Vector Handover
              </span>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="founder@brand.com"
                className="w-full rounded-DEFAULT border border-light-outline-variant bg-light-surface-container-lowest px-4 py-2.5 font-body text-body-md text-light-on-surface focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-light-on-surface">
                Copyright Holder Name
              </span>
              <input
                type="text"
                required
                value={holderName}
                onChange={(e) => setHolderName(e.target.value)}
                placeholder="Full legal or company name"
                className="w-full rounded-DEFAULT border border-light-outline-variant bg-light-surface-container-lowest px-4 py-2.5 font-body text-body-md text-light-on-surface focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
              />
            </label>

            {/* Online Payment Methods Selector */}
            <div className="flex flex-col gap-gutter-sm">
              <span className="font-label text-label-md text-light-on-surface">
                Payment Method
              </span>
              <div
                className="grid grid-cols-2 sm:grid-cols-4 gap-2"
                role="tablist"
                aria-label="Online payment methods"
              >
                {(
                  [
                    { id: 'card', icon: 'credit_card', label: 'Card' },
                    { id: 'upi', icon: 'qr_code_2', label: 'Paytm' },
                    { id: 'paypal', icon: 'account_balance_wallet', label: 'PayPal' },
                    { id: 'netbanking', icon: 'account_balance', label: 'Bank' },
                  ] as { id: PaymentMethod; icon: string; label: string }[]
                ).map((tab) => {
                  const isSelected = paymentMethod === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={isSelected}
                      onClick={() => setPaymentMethod(tab.id)}
                      className={`flex items-center justify-center gap-1.5 px-3 py-2 rounded-DEFAULT font-label text-label-md transition-colors duration-state-change ease-state-change cursor-pointer whitespace-nowrap ${
                        isSelected
                          ? 'bg-light-primary text-light-on-primary'
                          : 'bg-light-surface-container-low text-light-on-surface border border-light-outline-variant hover:bg-light-surface-container'
                      }`}
                    >
                      <span
                        className="material-symbols-outlined text-title-md"
                        aria-hidden="true"
                      >
                        {tab.icon}
                      </span>
                      <span>{tab.label}</span>
                    </button>
                  );
                })}
              </div>

              {/* Panel 1: Segmented Card Inputs */}
              {paymentMethod === 'card' && (
                <div className="rounded-DEFAULT border border-light-outline-variant bg-light-surface-container-lowest overflow-hidden">
                  <input
                    type="text"
                    inputMode="numeric"
                    required
                    value={cardNumber}
                    onChange={(e) => setCardNumber(e.target.value)}
                    placeholder="1234 5678 9012 3456"
                    aria-label="Card number"
                    className="w-full border-0 border-b border-light-outline-variant bg-transparent px-4 py-2.5 font-mono text-mono-md text-light-on-surface focus:outline-none focus:ring-0"
                  />
                  <div className="grid grid-cols-3 divide-x divide-light-outline-variant">
                    <input
                      type="text"
                      inputMode="numeric"
                      required
                      value={cardExpiry}
                      onChange={(e) => setCardExpiry(e.target.value)}
                      placeholder="MM / YY"
                      aria-label="Expiration date"
                      className="w-full border-0 bg-transparent px-3 py-2.5 font-mono text-mono-md text-light-on-surface focus:outline-none focus:ring-0"
                    />
                    <input
                      type="text"
                      inputMode="numeric"
                      required
                      value={cardCvc}
                      onChange={(e) => setCardCvc(e.target.value)}
                      placeholder="CVC"
                      aria-label="Security code"
                      className="w-full border-0 bg-transparent px-3 py-2.5 font-mono text-mono-md text-light-on-surface focus:outline-none focus:ring-0"
                    />
                    <input
                      type="text"
                      required
                      value={cardZip}
                      onChange={(e) => setCardZip(e.target.value)}
                      placeholder="ZIP"
                      aria-label="Postal code"
                      className="w-full border-0 bg-transparent px-3 py-2.5 font-mono text-mono-md text-light-on-surface focus:outline-none focus:ring-0"
                    />
                  </div>
                </div>
              )}

              {/* Panel 2: Paytm / UPI QR Scanner */}
              {paymentMethod === 'upi' && (
                <div className="rounded-DEFAULT border border-light-outline-variant bg-light-surface-container-low p-4 flex flex-col gap-3">
                  <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3.5">
                    <div className="w-28 h-28 shrink-0 rounded-DEFAULT bg-light-surface-container-lowest border border-light-outline-variant p-1.5 flex items-center justify-center overflow-hidden">
                      <ProtectedImage
                        src={UPI_QR_URL}
                        alt="UPI QR code for Kala Mark Studio"
                        className="w-full h-full object-contain rounded-sm"
                      />
                    </div>
                    <div className="flex-1 flex flex-col gap-1">
                      <span className="font-label text-label-md text-light-on-surface">
                        Scan &amp; Pay with Paytm / GPay / UPI
                      </span>
                      <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
                        Scan the QR code to pay, then send your payment screenshot
                        to{' '}
                        <span className="font-mono text-mono-sm text-light-primary">
                          {studioContact.phone}
                        </span>{' '}
                        or{' '}
                        <span className="font-mono text-mono-sm text-light-primary">
                          {studioContact.receivingEmail}
                        </span>
                        , or enter your UTR below.
                      </p>
                    </div>
                  </div>
                  <label className="flex flex-col gap-1">
                    <span className="font-label text-label-sm text-light-on-surface-variant">
                      UTR / Transaction ID (or your UPI ID)
                    </span>
                    <input
                      type="text"
                      required
                      value={upiRef}
                      onChange={(e) => setUpiRef(e.target.value)}
                      placeholder="e.g. 431209876543 or name@paytm"
                      className="w-full rounded-DEFAULT border border-light-outline-variant bg-light-surface-container-lowest px-3.5 py-2 font-mono text-mono-md text-light-on-surface focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                    />
                  </label>
                </div>
              )}

              {/* Panel 3: PayPal */}
              {paymentMethod === 'paypal' && (
                <div className="rounded-DEFAULT border border-light-outline-variant bg-light-surface-container-low p-4 flex flex-col gap-1.5">
                  <span className="font-label text-label-md text-light-on-surface">
                    Express PayPal Checkout
                  </span>
                  <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
                    You will be redirected to PayPal to authorize this exclusive
                    1-of-1 purchase in USD.
                  </p>
                </div>
              )}

              {/* Panel 4: NetBanking / Bank Transfer */}
              {paymentMethod === 'netbanking' && (
                <div className="rounded-DEFAULT border border-light-outline-variant bg-light-surface-container-low p-4 flex flex-col gap-3">
                  <div className="rounded-DEFAULT bg-light-surface-container-lowest border border-light-outline-variant p-3 flex flex-col gap-1.5">
                    <span className="font-label text-label-md text-light-on-surface">
                      Direct Bank Transfer (NEFT / IMPS / RTGS)
                    </span>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 font-mono text-mono-sm">
                      <div>
                        <span className="text-light-on-surface-variant">Bank: </span>
                        <span className="text-light-on-surface">{studioContact.bankName}</span>
                      </div>
                      <div>
                        <span className="text-light-on-surface-variant">IFSC: </span>
                        <span className="text-light-primary">{studioContact.ifscCode}</span>
                      </div>
                      <div>
                        <span className="text-light-on-surface-variant">Beneficiary: </span>
                        <span className="text-light-on-surface">{studioContact.accountHolder}</span>
                      </div>
                      <div>
                        <span className="text-light-on-surface-variant">A/C: </span>
                        <span className="text-light-on-surface">
                          {studioContact.accountNumber || `Verify via ${studioContact.phone}`}
                        </span>
                      </div>
                    </div>
                  </div>
                  <label className="flex flex-col gap-1">
                    <span className="font-label text-label-sm text-light-on-surface-variant">
                      Your Bank
                    </span>
                    <select
                      value={selectedBank}
                      onChange={(e) => setSelectedBank(e.target.value)}
                      className="w-full rounded-DEFAULT border border-light-outline-variant bg-light-surface-container-lowest px-3.5 py-2 font-body text-body-md text-light-on-surface focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                    >
                      <option>Bank of Baroda</option>
                      <option>HDFC Bank</option>
                      <option>ICICI Bank</option>
                      <option>State Bank of India</option>
                      <option>Axis Bank</option>
                      <option>International Wire / ACH</option>
                    </select>
                  </label>
                  <label className="flex flex-col gap-1">
                    <span className="font-label text-label-sm text-light-on-surface-variant">
                      Transfer Reference / UTR (optional)
                    </span>
                    <input
                      type="text"
                      value={bankTransferRef}
                      onChange={(e) => setBankTransferRef(e.target.value)}
                      placeholder="e.g. BOB202612174412"
                      className="w-full rounded-DEFAULT border border-light-outline-variant bg-light-surface-container-lowest px-3.5 py-2 font-mono text-mono-md text-light-on-surface focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                    />
                  </label>
                </div>
              )}
            </div>

            <button
              type="submit"
              disabled={cart.length === 0}
              className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-DEFAULT bg-light-primary text-light-on-primary font-body text-label-lg hover:bg-light-primary-container disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary transition-colors duration-state-change ease-state-change cursor-pointer"
            >
              <span className="tabular-nums">
                Pay {formatAmount(totalDisplayNum, currency)}
              </span>
            </button>

            <div className="flex items-center justify-center gap-2 pt-1 text-light-on-surface-variant">
              <span
                className="material-symbols-outlined text-title-md text-light-primary"
                aria-hidden="true"
              >
                verified_user
              </span>
              <span className="font-label text-label-sm">
                Original artwork · Full commercial usage rights included
              </span>
            </div>
          </form>

          {/* Order Confirmation State */}
          {confirmedOrderNumber && (
            <div className="p-4 rounded-DEFAULT bg-light-surface-container-low border border-light-outline-variant flex flex-col gap-3">
              <div className="flex items-center gap-2 text-light-tertiary">
                <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                  check_circle
                </span>
                <span className="font-headline text-title-lg">
                  Order {confirmedOrderNumber} Confirmed
                </span>
              </div>
              <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
                Your exclusive marks are now retired from the shop. Wordmark proofs
                will arrive in your inbox within 24 hours, followed by full SVG, AI,
                and EPS files.
              </p>
              <div className="flex flex-wrap items-center gap-2 pt-1">
                <a
                  href={`https://wa.me/${studioContact.phone.replace(/\D/g, '')}?text=${encodeURIComponent(confirmedOrderText)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-DEFAULT bg-light-primary text-light-on-primary font-label text-label-sm hover:bg-light-primary-container transition-colors"
                >
                  <span className="material-symbols-outlined text-label-lg" aria-hidden="true">
                    chat
                  </span>
                  <span>Send Proof on WhatsApp</span>
                </a>
                <a
                  href={`mailto:${studioContact.receivingEmail}?subject=${encodeURIComponent(`Order ${confirmedOrderNumber} — Kala Mark`)}&body=${encodeURIComponent(confirmedOrderText)}`}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-DEFAULT bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant font-label text-label-sm hover:bg-light-surface-container transition-colors"
                >
                  <span className="material-symbols-outlined text-label-lg" aria-hidden="true">
                    mail
                  </span>
                  <span>Email Studio</span>
                </a>
              </div>
              <button
                type="button"
                onClick={onGoToDashboard}
                className="self-start inline-flex items-center gap-1.5 font-label text-label-md text-light-primary hover:underline cursor-pointer"
              >
                <span>View in My Logos Vault →</span>
              </button>
            </div>
          )}
        </aside>
      </div>
    </main>
  );
};
