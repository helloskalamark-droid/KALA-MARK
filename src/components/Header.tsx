import React from 'react';
import { LogoItem, PageView } from '../types/kalamark';

interface HeaderProps {
  currentView: PageView;
  cartCount: number;
  userEmail: string;
  selectedLogo: LogoItem;
  onNavigate: (view: PageView) => void;
  onOpenCommissionModal: () => void;
}

const BrandSvg: React.FC<{ sizeClass?: string }> = ({ sizeClass = 'w-8 h-8' }) => (
  <svg
    className={`${sizeClass} text-light-primary shrink-0`}
    viewBox="0 0 32 32"
    fill="none"
    aria-hidden="true"
  >
    <rect
      x="2"
      y="2"
      width="28"
      height="28"
      rx="8"
      stroke="currentColor"
      strokeWidth="2.5"
    />
    <path
      d="M10 22L16 10L22 22"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <circle cx="16" cy="18" r="2" fill="#D99B26" />
  </svg>
);

export const Header: React.FC<HeaderProps> = ({
  currentView,
  cartCount,
  userEmail,
  selectedLogo,
  onNavigate,
  onOpenCommissionModal,
}) => {
  if (currentView === 'checkout') {
    return (
      <header className="sticky top-0 z-30 bg-light-surface border-b border-light-outline-variant">
        <div className="max-w-6xl mx-auto px-gutter-md md:px-page-margin py-gutter-md flex items-center justify-between gap-gutter-md">
          <button
            type="button"
            onClick={() => onNavigate('marketplace')}
            className="inline-flex items-center gap-gutter-xs font-label text-label-lg text-light-on-surface hover:text-light-primary transition-colors duration-state-change ease-state-change rounded-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
              arrow_back
            </span>
            <span>Back to Logo Shop</span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('marketplace')}
            className="hidden sm:flex items-center gap-gutter-sm text-light-on-surface cursor-pointer whitespace-nowrap shrink-0"
          >
            <BrandSvg sizeClass="w-7 h-7" />
            <span className="font-headline text-title-lg text-light-on-surface">
              Kala Mark
            </span>
          </button>

          <div className="flex items-center gap-gutter-md shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('dashboard')}
              className="hidden md:inline-flex font-label text-label-md text-light-on-surface-variant hover:text-light-primary transition-colors whitespace-nowrap cursor-pointer"
            >
              My Logos
            </button>
            <div className="flex items-center gap-gutter-xs text-light-on-surface-variant whitespace-nowrap">
              <span
                className="material-symbols-outlined text-title-md text-light-primary"
                aria-hidden="true"
              >
                lock
              </span>
              <span className="font-mono text-mono-sm">Exclusive Checkout</span>
            </div>
          </div>
        </div>
      </header>
    );
  }

  if (currentView === 'detail') {
    return (
      <header className="sticky top-0 z-30 bg-light-surface border-b border-light-outline-variant">
        <div className="max-w-7xl mx-auto px-gutter-md md:px-page-margin py-gutter-md flex items-center justify-between gap-gutter-md">
          <button
            type="button"
            onClick={() => onNavigate('marketplace')}
            className="inline-flex items-center gap-gutter-xs font-label text-label-lg text-light-on-surface hover:text-light-primary transition-colors duration-state-change ease-state-change rounded-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
              arrow_back
            </span>
            <span>Back to Logo Shop</span>
          </button>

          <nav className="hidden md:flex items-center gap-gutter-xl" aria-label="Primary">
            <button
              type="button"
              onClick={() => onNavigate('marketplace')}
              className="font-label text-label-lg text-light-on-surface-variant hover:text-light-primary transition-colors duration-state-change ease-state-change whitespace-nowrap shrink-0 cursor-pointer"
            >
              Logo Shop
            </button>
            <button
              type="button"
              onClick={() => onNavigate('dashboard')}
              className="font-label text-label-lg text-light-on-surface-variant hover:text-light-primary transition-colors duration-state-change ease-state-change whitespace-nowrap shrink-0 cursor-pointer"
            >
              My Logos
            </button>
            <button
              type="button"
              onClick={() => onNavigate('checkout')}
              className="font-label text-label-lg text-light-on-surface-variant hover:text-light-primary transition-colors duration-state-change ease-state-change whitespace-nowrap shrink-0 cursor-pointer"
            >
              Cart ({cartCount})
            </button>
          </nav>

          <button
            type="button"
            onClick={() => onNavigate('checkout')}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 md:px-5 rounded-DEFAULT bg-light-primary text-light-on-primary font-body text-label-lg hover:bg-light-primary-container focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary transition-colors duration-state-change ease-state-change whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>Checkout · ${selectedLogo.priceUsd}</span>
          </button>
        </div>
      </header>
    );
  }

  return (
    <header className="sticky top-0 z-30 bg-light-surface border-b border-light-outline-variant">
      <div className="max-w-7xl mx-auto px-gutter-md md:px-page-margin py-gutter-md flex items-center justify-between gap-gutter-lg">
        <button
          type="button"
          onClick={() => {
            onNavigate('marketplace');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className="flex items-center gap-gutter-sm text-light-on-surface focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary rounded-sm whitespace-nowrap shrink-0 cursor-pointer"
        >
          <BrandSvg />
          <span className="font-headline text-title-lg text-light-on-surface">
            Kala Mark
          </span>
        </button>

        <nav className="flex items-center gap-4 md:gap-gutter-xl" aria-label="Primary">
          <button
            type="button"
            onClick={() => onNavigate('marketplace')}
            aria-current={currentView === 'marketplace' ? 'page' : undefined}
            className={`font-label text-label-lg transition-colors duration-state-change ease-state-change whitespace-nowrap shrink-0 cursor-pointer ${
              currentView === 'marketplace'
                ? 'text-light-primary'
                : 'text-light-on-surface-variant hover:text-light-primary'
            }`}
          >
            Logo Shop
          </button>
          <button
            type="button"
            onClick={() => onNavigate('dashboard')}
            aria-current={currentView === 'dashboard' ? 'page' : undefined}
            className={`font-label text-label-lg transition-colors duration-state-change ease-state-change whitespace-nowrap shrink-0 cursor-pointer ${
              currentView === 'dashboard'
                ? 'text-light-primary'
                : 'text-light-on-surface-variant hover:text-light-primary'
            }`}
          >
            My Logos
          </button>
          <button
            type="button"
            onClick={() => onNavigate('checkout')}
            className="font-label text-label-lg text-light-on-surface-variant hover:text-light-primary transition-colors duration-state-change ease-state-change whitespace-nowrap shrink-0 cursor-pointer"
          >
            Cart ({cartCount})
          </button>
        </nav>

        <div className="flex items-center gap-gutter-md shrink-0">
          {currentView === 'dashboard' ? (
            <>
              <div className="hidden lg:flex items-center gap-gutter-xs px-3 py-1.5 rounded-full bg-light-surface-container-low">
                <span
                  role="status"
                  aria-label="Account active"
                  className="inline-block w-2.5 h-2.5 rounded-full bg-light-primary"
                />
                <span className="font-label text-label-sm text-light-on-surface-variant truncate max-w-[180px]">
                  {userEmail}
                </span>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('marketplace')}
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 md:px-5 rounded-DEFAULT bg-light-primary text-light-on-primary font-body text-label-lg hover:bg-light-primary-container focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary transition-colors duration-state-change ease-state-change whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>Browse New Drops</span>
              </button>
            </>
          ) : (
            <>
              <div className="hidden lg:flex items-center gap-gutter-xs px-3 py-1.5 rounded-full bg-light-surface-container-low">
                <span
                  role="status"
                  aria-label="Open for commissions"
                  className="inline-block w-2.5 h-2.5 rounded-full bg-light-primary"
                />
                <span className="font-label text-label-sm text-light-on-surface-variant whitespace-nowrap">
                  Daily drops active
                </span>
              </div>
              <button
                type="button"
                onClick={onOpenCommissionModal}
                className="hidden sm:inline-flex items-center justify-center gap-2 px-4 py-2.5 md:px-5 rounded-DEFAULT bg-light-primary text-light-on-primary font-body text-label-lg hover:bg-light-primary-container focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary transition-colors duration-state-change ease-state-change whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>Book Custom Logo</span>
              </button>
            </>
          )}
        </div>
      </div>
    </header>
  );
};
