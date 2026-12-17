import React from 'react';
import { StudioContact } from '../types/kalamark';

interface FooterProps {
  compact?: boolean;
  studioContact: StudioContact;
  onJoinStudio?: () => void;
}

export const Footer: React.FC<FooterProps> = ({
  compact = false,
  studioContact,
  onJoinStudio,
}) => {
  return (
    <footer className="border-t border-light-outline-variant bg-light-surface">
      <div
        className={`${
          compact ? 'max-w-6xl py-gutter-lg' : 'max-w-7xl py-gutter-xl'
        } mx-auto px-gutter-md md:px-page-margin flex flex-col sm:flex-row items-center justify-between gap-gutter-md`}
      >
        <p className="font-body text-body-md text-light-on-surface-variant">
          Kala Mark Studio — Original logos, sold once.
        </p>
        <div className="flex flex-wrap items-center gap-gutter-md">
          {onJoinStudio && (
            <>
              <button
                type="button"
                onClick={onJoinStudio}
                className="font-label text-label-sm text-light-primary hover:underline cursor-pointer"
              >
                Designers: Work With Us
              </button>
              <span className="text-light-outline-variant" aria-hidden="true">
                ·
              </span>
            </>
          )}
          <a
            href={`tel:${studioContact.phone.replace(/\s+/g, '')}`}
            className="inline-flex items-center gap-1.5 font-mono text-mono-sm text-light-on-surface-variant hover:text-light-primary transition-colors"
          >
            <span className="material-symbols-outlined text-title-md text-light-primary" aria-hidden="true">
              call
            </span>
            <span>{studioContact.phone}</span>
          </a>
          <span className="text-light-outline-variant" aria-hidden="true">
            ·
          </span>
          <a
            href={`mailto:${studioContact.receivingEmail}`}
            className="font-mono text-mono-sm text-light-on-surface-variant hover:text-light-primary transition-colors"
          >
            {studioContact.receivingEmail}
          </a>
        </div>
      </div>
    </footer>
  );
};
