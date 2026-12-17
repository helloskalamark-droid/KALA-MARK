import React, { useEffect, useRef, useState } from 'react';
import { LogoItem, PageView, StudioContact } from '../types/kalamark';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  steps?: unknown[];
}

interface SupportChatWidgetProps {
  currentView: PageView;
  cartCount: number;
  selectedLogo: LogoItem;
  logos: LogoItem[];
  studioContact: StudioContact;
  onNavigate: (view: PageView) => void;
  onOpenCommissionModal: () => void;
}

const QUICK_PROMPTS = [
  'How do UPI or Bank of Baroda payments work?',
  'How do I download SVG, AI & EPS files?',
  'How does 1-of-1 exclusivity & revision work?',
  'I need a custom logo designed ($149)',
];

function renderFormattedText(text: string): React.ReactNode {
  const lines = text.split('\n');
  return lines.map((line, lineIdx) => {
    const trimmed = line.trim();
    if (!trimmed) {
      return <div key={lineIdx} className="h-2" />;
    }

    const parts = line.split(/(\*\*[^*]+\*\*)/g);
    const renderedParts = parts.map((part, partIdx) => {
      if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
        return (
          <strong key={partIdx} className="font-semibold text-inherit">
            {part.slice(2, -2)}
          </strong>
        );
      }
      return <React.Fragment key={partIdx}>{part}</React.Fragment>;
    });

    if (/^[-*•]\s+/.test(trimmed)) {
      const content = trimmed.replace(/^[-*•]\s+/, '');
      const bulletParts = content.split(/(\*\*[^*]+\*\*)/g).map((part, partIdx) => {
        if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
          return (
            <strong key={partIdx} className="font-semibold text-inherit">
              {part.slice(2, -2)}
            </strong>
          );
        }
        return <React.Fragment key={partIdx}>{part}</React.Fragment>;
      });
      return (
        <div key={lineIdx} className="flex items-start gap-2 pl-1">
          <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-light-primary/70" />
          <span>{bulletParts}</span>
        </div>
      );
    }

    return (
      <p key={lineIdx} className="leading-relaxed">
        {renderedParts}
      </p>
    );
  });
}

export const SupportChatWidget: React.FC<SupportChatWidgetProps> = ({
  currentView,
  cartCount,
  selectedLogo,
  logos,
  studioContact,
  onNavigate,
  onOpenCommissionModal,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [lastFailedPrompt, setLastFailedPrompt] = useState<string | null>(null);

  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      text: `Namaste! Welcome to Kala Mark Studio Support. Ask me anything about 1-of-1 logo licensing, UPI / Bank of Baroda payments, 48h wordmark proofs, or downloading your vector files.`,
    },
  ]);

  const scrollEndRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (isOpen) {
      scrollEndRef.current?.scrollIntoView({ behavior: 'smooth' });
      window.setTimeout(() => inputRef.current?.focus(), 120);
    }
  }, [isOpen, messages, isLoading]);

  const sendMessage = async (rawText: string, isRetry = false) => {
    const trimmed = rawText.trim();
    if (!trimmed || isLoading) return;

    setErrorMessage(null);
    setLastFailedPrompt(null);

    const updatedHistory: ChatMessage[] = isRetry
      ? messages
      : [
          ...messages,
          {
            id: `user-${Date.now()}`,
            role: 'user',
            text: trimmed,
          },
        ];

    if (!isRetry) {
      setMessages(updatedHistory);
      setInputText('');
    }

    setIsLoading(true);

    try {
      const apiMessages = updatedHistory
        .filter((m) => m.id !== 'welcome')
        .map((m) => ({
          role: m.role,
          text: m.text,
          steps: m.steps,
        }));

      const response = await fetch('/api/support-chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: apiMessages,
          context: {
            currentView,
            cartCount,
            selectedLogoTitle: selectedLogo?.title,
            studioContact,
            catalog: logos.map((l) => ({
              markCode: l.markCode,
              title: l.title,
              categoryLabel: l.categoryLabel,
              priceUsd: l.priceUsd,
              priceInr: l.priceInr,
              sold: l.sold,
            })),
          },
        }),
      });

      const data = (await response.json()) as {
        reply?: string;
        steps?: unknown[];
        error?: string;
      };

      if (!response.ok || !data.reply) {
        throw new Error(
          data.error || `Support request failed (${response.status}).`
        );
      }

      setMessages((prev) => [
        ...prev,
        {
          id: `assistant-${Date.now()}`,
          role: 'assistant',
          text: data.reply || '',
          steps: data.steps,
        },
      ]);
    } catch (err: unknown) {
      const msg =
        err instanceof Error
          ? err.message
          : 'Unable to reach Kala Mark Support right now.';
      setErrorMessage(msg);
      setLastFailedPrompt(trimmed);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void sendMessage(inputText);
  };

  const handleResetChat = () => {
    setErrorMessage(null);
    setLastFailedPrompt(null);
    setMessages([
      {
        id: 'welcome',
        role: 'assistant',
        text: `Namaste! Welcome to Kala Mark Studio Support. Ask me anything about 1-of-1 logo licensing, UPI / Bank of Baroda payments, 48h wordmark proofs, or downloading your vector files.`,
      },
    ]);
  };

  return (
    <div className="fixed bottom-6 right-6 z-40 flex flex-col items-end">
      {isOpen && (
        <section
          aria-label="Kala Mark Customer Support Chat"
          className="mb-3 w-[calc(100vw-2rem)] sm:w-[410px] h-[540px] max-h-[78vh] bg-light-surface-container-lowest border border-light-outline-variant rounded-lg shadow-[0_20px_50px_rgba(28,28,25,0.22)] flex flex-col overflow-hidden"
        >
          {/* Header */}
          <div className="bg-light-primary text-light-on-primary px-4 py-3.5 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-9 h-9 rounded-DEFAULT bg-light-primary-container flex items-center justify-center shrink-0 border border-light-on-primary/15">
                <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                  support_agent
                </span>
              </div>
              <div className="min-w-0">
                <h2 className="font-headline text-title-md font-bold truncate">
                  Kala Mark Support
                </h2>
                <p className="font-body text-label-sm text-light-on-primary-container truncate">
                  Licensing, Payments, Proofs &amp; Files
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={handleResetChat}
                title="Start new conversation"
                className="p-1.5 rounded-DEFAULT hover:bg-light-primary-container transition-colors text-light-on-primary"
                aria-label="Start new conversation"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  refresh
                </span>
              </button>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                title="Close support chat"
                className="p-1.5 rounded-DEFAULT hover:bg-light-primary-container transition-colors text-light-on-primary"
                aria-label="Close support chat"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  close
                </span>
              </button>
            </div>
          </div>

          {/* Messages Area */}
          <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3 bg-light-surface">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex ${
                  msg.role === 'user' ? 'justify-end' : 'justify-start'
                }`}
              >
                <div
                  className={`max-w-[85%] px-3.5 py-2.5 rounded-DEFAULT text-body-md space-y-1.5 ${
                    msg.role === 'user'
                      ? 'bg-light-primary text-light-on-primary shadow-sm'
                      : 'bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface'
                  }`}
                >
                  {msg.role === 'assistant' ? (
                    renderFormattedText(msg.text)
                  ) : (
                    <p className="leading-relaxed whitespace-pre-wrap">{msg.text}</p>
                  )}
                </div>
              </div>
            ))}

            {/* Quick Problem Prompts */}
            {messages.length <= 2 && !isLoading && (
              <div className="pt-1 space-y-2">
                <p className="font-mono text-mono-sm text-light-on-surface-variant uppercase tracking-wider">
                  Common Customer Questions
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {QUICK_PROMPTS.map((prompt) => (
                    <button
                      key={prompt}
                      type="button"
                      onClick={() => void sendMessage(prompt)}
                      className="text-left text-label-md font-medium px-3 py-1.5 rounded-DEFAULT bg-light-surface-container-low hover:bg-light-surface-container-high border border-light-outline-variant text-light-on-surface transition-colors"
                    >
                      {prompt}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {isLoading && (
              <div className="flex justify-start">
                <div className="px-3.5 py-2.5 rounded-DEFAULT bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface-variant text-label-lg flex items-center gap-2">
                  <span
                    className="material-symbols-outlined text-title-md animate-spin text-light-primary"
                    aria-hidden="true"
                  >
                    progress_activity
                  </span>
                  <span>Finding the answer...</span>
                </div>
              </div>
            )}

            {errorMessage && (
              <div
                role="alert"
                className="p-3 rounded-DEFAULT bg-light-error-container text-light-on-error-container border border-light-error/30 text-label-lg space-y-2"
              >
                <div className="flex items-start gap-2">
                  <span className="material-symbols-outlined text-title-md shrink-0 mt-0.5" aria-hidden="true">
                    error
                  </span>
                  <p className="leading-snug">{errorMessage}</p>
                </div>
                {lastFailedPrompt && (
                  <button
                    type="button"
                    onClick={() => void sendMessage(lastFailedPrompt, true)}
                    className="inline-flex items-center gap-1 font-semibold underline hover:opacity-80"
                  >
                    <span className="material-symbols-outlined text-label-lg" aria-hidden="true">
                      replay
                    </span>
                    Try again
                  </button>
                )}
              </div>
            )}

            <div ref={scrollEndRef} />
          </div>

          {/* Direct Shortcuts + Studio Escalation Bar */}
          <div className="px-3.5 py-2 bg-light-surface-container-low border-t border-light-outline-variant flex flex-wrap items-center justify-between gap-2 text-label-sm">
            <div className="flex items-center gap-2.5 flex-wrap">
              <a
                href={`tel:${studioContact.phone.replace(/\s+/g, '')}`}
                className="inline-flex items-center gap-1 font-mono text-mono-sm text-light-primary hover:underline"
              >
                <span className="material-symbols-outlined text-label-lg" aria-hidden="true">
                  call
                </span>
                {studioContact.phone}
              </a>
              <a
                href={`mailto:${studioContact.receivingEmail}`}
                className="font-mono text-mono-sm text-light-on-surface-variant hover:text-light-primary truncate max-w-[175px]"
              >
                {studioContact.receivingEmail}
              </a>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  onNavigate('dashboard');
                  setIsOpen(false);
                }}
                className="font-semibold text-light-tertiary hover:underline"
              >
                My Logos
              </button>
              <span className="text-light-outline-variant">|</span>
              <button
                type="button"
                onClick={() => {
                  onOpenCommissionModal();
                  setIsOpen(false);
                }}
                className="font-semibold text-light-primary hover:underline"
              >
                Custom Brief
              </button>
            </div>
          </div>

          {/* Input Bar */}
          <form
            onSubmit={handleSubmit}
            className="p-3 bg-light-surface-container-lowest border-t border-light-outline-variant flex items-center gap-2"
          >
            <input
              ref={inputRef}
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="Describe your question or issue..."
              disabled={isLoading}
              className="flex-1 px-3.5 py-2.5 rounded-DEFAULT bg-light-surface-container-low border border-light-outline-variant text-body-md text-light-on-surface placeholder:text-light-outline focus:outline-none focus:border-light-primary disabled:opacity-60"
            />
            <button
              type="submit"
              disabled={isLoading || !inputText.trim()}
              aria-label="Send message"
              className="px-3.5 py-2.5 rounded-DEFAULT bg-light-primary text-light-on-primary hover:bg-light-primary-container transition-colors disabled:opacity-45 disabled:cursor-not-allowed flex items-center justify-center"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                send
              </span>
            </button>
          </form>
        </section>
      )}

      {/* Launcher Button */}
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
        aria-label={isOpen ? 'Close customer support' : 'Open customer support chat'}
        className="inline-flex items-center gap-2.5 px-4 py-3 rounded-DEFAULT bg-light-primary text-light-on-primary hover:bg-light-primary-container border border-accent/40 shadow-[0_12px_30px_rgba(28,28,25,0.22)] transition-all"
      >
        <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
          {isOpen ? 'close' : 'support_agent'}
        </span>
        <span className="font-title text-label-lg font-semibold tracking-wide">
          {isOpen ? 'Close Help' : 'Support AI'}
        </span>
      </button>
    </div>
  );
};
