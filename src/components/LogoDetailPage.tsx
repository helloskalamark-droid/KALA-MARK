import React, { useEffect, useState } from 'react';
import { BRAND_MOCKUPS } from '../data/seedData';
import { LogoItem, SurfaceMode } from '../types/kalamark';
import { ProtectedImage } from './ProtectedImage';

interface LogoDetailPageProps {
  logo: LogoItem;
  onClaimMark: (logo: LogoItem, wordmarkName: string) => void;
  onBackToShop: () => void;
}

export const LogoDetailPage: React.FC<LogoDetailPageProps> = ({
  logo,
  onClaimMark,
  onBackToShop,
}) => {
  const [surface, setSurface] = useState<SurfaceMode>('white');
  const [wordmarkInput, setWordmarkInput] = useState(logo.defaultWordmark);

  useEffect(() => {
    setWordmarkInput(logo.defaultWordmark);
  }, [logo]);

  const displayWordmark = wordmarkInput.trim() || logo.defaultWordmark;

  const frameBgClass =
    surface === 'white'
      ? 'bg-light-surface-container-lowest'
      : surface === 'cream'
      ? 'bg-light-surface-container'
      : 'bg-light-inverse-surface';

  const wordmarkTextClass =
    surface === 'dark' ? 'text-light-inverse-on-surface' : 'text-light-on-surface';

  return (
    <main className="flex-1 max-w-7xl w-full mx-auto px-gutter-md md:px-page-margin py-gutter-xl md:py-section flex flex-col gap-section">
      {/* 2-Column Logo Specimen & Purchase Details */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start">
        {/* Left: Interactive Specimen Canvas */}
        <div className="lg:col-span-7 flex flex-col gap-gutter-md">
          <div
            onContextMenu={(e) => e.preventDefault()}
            className={`protected-preview relative overflow-hidden ${frameBgClass} rounded-xl p-gutter-xl shadow-[0_8px_24px_rgba(28,28,25,0.06)] flex flex-col items-center justify-center gap-gutter-lg min-h-[420px] transition-colors duration-state-change ease-state-change`}
          >
            <ProtectedImage
              src={logo.imageUrl}
              alt={logo.imageAlt}
              watermarked
              watermarkViewBox="0 0 240 240"
              className="w-72 h-72 md:w-80 md:h-80 object-contain rounded-DEFAULT"
            />
            <span
              className={`font-headline text-headline-md ${wordmarkTextClass} tracking-wide text-center`}
            >
              {displayWordmark}
            </span>
          </div>

          {/* Surface Swatch Switcher */}
          <div className="flex flex-wrap items-center justify-between gap-gutter-md bg-light-surface-container-low rounded-lg px-5 py-3.5">
            <span className="font-label text-label-md text-light-on-surface-variant">
              Preview on surface:
            </span>
            <div
              className="flex flex-wrap items-center gap-gutter-sm"
              role="group"
              aria-label="Surface preview"
            >
              {(
                [
                  { id: 'white', label: 'Paper White' },
                  { id: 'cream', label: 'Warm Cream' },
                  { id: 'dark', label: 'Deep Ink' },
                ] as { id: SurfaceMode; label: string }[]
              ).map((swatch) => {
                const isSelected = surface === swatch.id;
                return (
                  <button
                    key={swatch.id}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => setSurface(swatch.id)}
                    className={`px-3.5 py-1.5 rounded-full font-label text-label-sm transition-colors duration-state-change ease-state-change whitespace-nowrap shrink-0 cursor-pointer ${
                      isSelected
                        ? 'bg-light-primary text-light-on-primary'
                        : 'bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant hover:bg-light-surface-container'
                    }`}
                  >
                    <span>{swatch.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right: Logo Specs, Wordmark Customizer & Buy CTA */}
        <aside className="lg:col-span-5 bg-light-surface-container-lowest rounded-xl p-gutter-xl shadow-[0_8px_24px_rgba(28,28,25,0.06)] flex flex-col gap-gutter-lg">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center px-3 py-1 rounded-full bg-light-secondary-container text-light-on-secondary-container font-label text-label-sm">
              {logo.sold ? 'Sold · Retired' : 'New Today · 1-of-1 Exclusive'}
            </span>
            <span className="font-mono text-title-lg text-light-primary tabular-nums">
              ${logo.priceUsd} · ₹{logo.priceInr.toLocaleString('en-IN')}
            </span>
          </div>

          <div className="flex flex-col gap-gutter-xs">
            <h1 className="font-display text-display-md-mobile md:text-display-md text-light-on-surface">
              {logo.title}
            </h1>
            <p className="font-label text-label-md text-light-on-surface-variant">
              {logo.categoryLabel} · Mark #{logo.markCode}
            </p>
          </div>

          <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
            {logo.description} Sold once and permanently retired upon checkout.
          </p>

          {/* Live Wordmark Lockup Preview Input */}
          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-md text-light-on-surface">
              Preview your brand name below the mark
            </span>
            <input
              type="text"
              value={wordmarkInput}
              onChange={(e) => setWordmarkInput(e.target.value)}
              placeholder={logo.defaultWordmark}
              className="w-full rounded-DEFAULT border border-light-outline-variant bg-light-surface-container-low px-4 py-2.5 font-body text-body-md text-light-on-surface focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
            />
          </label>

          {/* Included Deliverables */}
          <ul className="flex flex-col gap-2.5 py-gutter-md border-y border-light-outline-variant">
            <li className="flex items-center gap-2.5 font-body text-body-md text-light-on-surface">
              <span
                className="material-symbols-outlined text-title-md text-light-primary"
                aria-hidden="true"
              >
                check_circle
              </span>
              <span>Editable SVG, AI, EPS &amp; high-res PNG files</span>
            </li>
            <li className="flex items-center gap-2.5 font-body text-body-md text-light-on-surface">
              <span
                className="material-symbols-outlined text-title-md text-light-primary"
                aria-hidden="true"
              >
                check_circle
              </span>
              <span>Free custom wordmark lockup in 48 hours</span>
            </li>
            <li className="flex items-center gap-2.5 font-body text-body-md text-light-on-surface">
              <span
                className="material-symbols-outlined text-title-md text-light-primary"
                aria-hidden="true"
              >
                check_circle
              </span>
              <span>Full commercial usage rights for your brand</span>
            </li>
          </ul>

          <div className="flex flex-col gap-gutter-sm">
            <button
              type="button"
              disabled={logo.sold}
              onClick={() => onClaimMark(logo, displayWordmark)}
              className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-DEFAULT bg-light-primary text-light-on-primary font-body text-label-lg hover:bg-light-primary-container disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-state-change ease-state-change cursor-pointer"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                shopping_bag
              </span>
              <span>
                {logo.sold
                  ? 'Mark Sold Exclusive'
                  : `Claim Exclusive Mark · $${logo.priceUsd} / ₹${logo.priceInr.toLocaleString(
                      'en-IN'
                    )}`}
              </span>
            </button>
            <button
              type="button"
              onClick={onBackToShop}
              className="w-full inline-flex items-center justify-center gap-2 px-6 py-3 rounded-DEFAULT bg-light-surface-container-low text-light-on-surface border border-light-outline-variant font-body text-label-md hover:bg-light-surface-container transition-colors duration-state-change ease-state-change cursor-pointer"
            >
              <span>Compare Other Daily Drops</span>
            </button>
          </div>
        </aside>
      </section>

      {/* Real-World Brand Mockups */}
      <section className="flex flex-col gap-gutter-lg" aria-label="Brand mockups">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-gutter-md">
          <div>
            <span className="font-mono text-mono-sm text-light-primary">
              In-Context Preview
            </span>
            <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-light-on-surface">
              See it on packaging, signage &amp; print
            </h2>
          </div>
          <p className="font-body text-body-md text-light-on-surface-variant max-w-md text-pretty">
            Every mark is tested for legibility across physical packaging, storefront
            signs, and cotton stationery.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-lg items-stretch">
          {BRAND_MOCKUPS.map((mockup) => (
            <article
              key={mockup.id}
              className="bg-light-surface-container-lowest rounded-lg p-4 shadow-[0_8px_24px_rgba(28,28,25,0.06)] flex flex-col gap-3 h-full"
            >
              <div className="relative aspect-[4/3] w-full rounded-DEFAULT overflow-hidden bg-light-surface-container-low">
                <ProtectedImage
                  src={mockup.imageUrl}
                  alt={mockup.imageAlt}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="flex items-center justify-between gap-2 px-1">
                <h3 className="font-headline text-title-lg text-light-on-surface">
                  {mockup.title}
                </h3>
                <span className="font-mono text-mono-sm text-light-on-surface-variant">
                  {mockup.spec}
                </span>
              </div>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
};
