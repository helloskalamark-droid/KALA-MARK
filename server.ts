import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

interface ChatTurnInput {
  role: 'user' | 'assistant';
  text: string;
  steps?: unknown[];
}

interface CatalogSummaryItem {
  markCode: string;
  title: string;
  categoryLabel: string;
  priceUsd: number;
  priceInr: number;
  sold?: boolean;
}

interface SupportContext {
  currentView?: string;
  cartCount?: number;
  selectedLogoTitle?: string;
  studioContact?: {
    phone?: string;
    receivingEmail?: string;
    bankName?: string;
    ifscCode?: string;
    accountNumber?: string;
    accountHolder?: string;
  };
  catalog?: CatalogSummaryItem[];
}

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

function buildSystemInstruction(context?: SupportContext): string {
  const phone = context?.studioContact?.phone || '+91 7828367155';
  const email = context?.studioContact?.receivingEmail || 'hellos.kalamark@gmail.com';
  const bankName = context?.studioContact?.bankName || 'Bank of Baroda';
  const ifscCode = context?.studioContact?.ifscCode || 'BARB0VILWES';
  const accountHolder = context?.studioContact?.accountHolder || 'Kala Mark Studio';
  const accountNumber = context?.studioContact?.accountNumber
    ? `Account Number: ${context.studioContact.accountNumber}`
    : 'Account Number: shown on the Cart & Checkout page once added in studio settings';

  const catalogLines =
    Array.isArray(context?.catalog) && context.catalog.length > 0
      ? context.catalog
          .map(
            (item) =>
              `- ${item.title} (${item.markCode}, ${item.categoryLabel}): $${item.priceUsd} / ₹${item.priceInr.toLocaleString('en-IN')} — ${
                item.sold ? 'SOLD (Retired)' : 'Available (1-of-1)'
              }`
          )
          .join('\n')
      : '- Multiple 1-of-1 handcrafted marks available in the Logo Shop starting around $240–$520 USD.';

  return `You are the Kala Mark Studio Customer Support Assistant. Your job is to solve customer questions and problems quickly, clearly, and warmly.

Key Studio Facts:
- Brand & Operating Model: Kala Mark Studio — We offer every logo and brand identity style a customer wants (botanical, bilingual, geometric, typographic, luxury, minimal, mascot, packaging, signage, or any custom concept), and we work strictly on request.
- Exclusivity: Every commissioned or claimed mark is crafted exclusively for one buyer and delivered with full intellectual property rights.
- How to Request Any Design: Customers can click "Request Your Design" / fill out the "Client Preference Sheet" on the Logo Shop, use "Book Custom Logo" in the header, select a showcase style to adapt, or send their requirements directly to WhatsApp (${phone}) and email (${email}).
- Wordmark Adaptation & Proofing (48h): At checkout or on the Logo Detail page, buyers enter their brand name/wordmark. Within 48 hours of purchase, Kala Mark adapts the mark with the buyer's wordmark and uploads a proof to the "My Logos" dashboard.
- Revisions & Downloads: Inside "My Logos", buyers can submit revision notes directly on any proof before approving. Once the buyer clicks "Approve Proof", the full handover bundle (SVG, Adobe Illustrator AI, EPS, high-res PNG, Brand Color Palette, and 1-of-1 IP Transfer Certificate) unlocks for immediate download.
- Custom Logo Commissions: Customers who want a bespoke logo from scratch can click "Request Custom Logo" in the top bar for a $149 (₹11,999) studio sprint. Progress ("Brief Received" -> "Concepts" -> "Final Handover") is tracked in "My Logos".
- Currencies & Payment Methods (on Cart & Checkout):
  1. Credit/Debit Card (Visa, Mastercard, RuPay, Amex)
  2. Paytm / UPI QR (instant scan in INR or USD equivalent)
  3. PayPal
  4. Bank Transfer / NetBanking (NEFT/IMPS/RTGS): ${bankName}, IFSC: ${ifscCode}, Account Holder: ${accountHolder}, ${accountNumber}
- Customer Info & Excel Records: Studio owners and buyers can view order records in "My Logos", export customer records to Excel (.xlsx) or CSV, or connect an existing Excel workbook.
- Designers & Collaborations (Work Under Kala Mark): Designers who want to list their original logos or work under Kala Mark Studio can fill out the "Put your designs on Kala Mark & work with us" section on the Logo Shop page (or click "Designers: Work With Us" in the footer) to select sample files and email/WhatsApp their samples directly to ${email} and ${phone}.
- Direct Human Support Contact:
  - Phone / WhatsApp: ${phone}
  - Support Email: ${email}

Current Customer Session:
- Active Screen: ${context?.currentView || 'marketplace'}
- Items in Cart: ${typeof context?.cartCount === 'number' ? context.cartCount : 0}
- Currently Viewed Logo: ${context?.selectedLogoTitle || 'None selected'}

Current Catalog:
${catalogLines}

Guidelines:
1. Keep replies concise, structured, and easy to act on (2–5 short sentences or clean bullet points).
2. If the user writes in Hindi or Hinglish, reply clearly in friendly Hinglish/Hindi matching their language; otherwise reply in clear English.
3. Point the customer to the exact tab/button in Kala Mark ("Logo Shop", "Logo Detail & Mockups", "Cart & Checkout", or "My Logos") to resolve their issue.
4. Never fabricate order statuses, fake transaction confirmations, or invent unverified policies. For billing disputes, urgent UPI/NEFT verification, or custom brief escalations, share ${phone} and ${email}.`;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.post('/api/support-chat', async (req, res) => {
    const ai = getGeminiClient();
    if (!ai) {
      res.status(500).json({
        error:
          'Gemini API key is not configured. Please add GEMINI_API_KEY in Settings > Secrets.',
      });
      return;
    }

    const body = req.body as {
      messages?: ChatTurnInput[];
      context?: SupportContext;
    };

    if (!Array.isArray(body?.messages) || body.messages.length === 0) {
      res.status(400).json({ error: 'Please enter a message to send.' });
      return;
    }

    const cleanMessages = body.messages
      .filter(
        (m): m is ChatTurnInput =>
          Boolean(m) &&
          (m.role === 'user' || m.role === 'assistant') &&
          typeof m.text === 'string' &&
          m.text.trim().length > 0
      )
      .slice(-14);

    if (cleanMessages.length === 0) {
      res.status(400).json({ error: 'Message text cannot be empty.' });
      return;
    }

    const inputSteps: Array<Record<string, unknown>> = [];
    for (const msg of cleanMessages) {
      if (msg.role === 'user') {
        inputSteps.push({
          type: 'user_input',
          content: [{ type: 'text', text: msg.text.trim() }],
        });
      } else if (Array.isArray(msg.steps) && msg.steps.length > 0) {
        for (const step of msg.steps) {
          if (step && typeof step === 'object') {
            inputSteps.push(step as Record<string, unknown>);
          }
        }
      } else {
        inputSteps.push({
          type: 'model_output',
          content: [{ type: 'text', text: msg.text.trim() }],
        });
      }
    }

    try {
      const interaction = await ai.interactions.create({
        model: 'gemini-4-hydrogen',
        input: inputSteps as never,
        system_instruction: buildSystemInstruction(body.context),
        generation_config: {
          thinking_level: 'low',
        },
        store: false,
      });

      const reply = interaction.output_text?.trim();
      if (!reply) {
        res.status(502).json({
          error:
            'Support assistant returned an empty response. Please try asking again.',
        });
        return;
      }

      res.json({
        reply,
        steps: interaction.steps ?? [],
      });
    } catch (err: unknown) {
      const errorObj = err as { status?: number; message?: string };
      const status = typeof errorObj?.status === 'number' ? errorObj.status : 500;
      const rawMessage = errorObj?.message || 'Failed to reach support assistant.';

      if (status === 400 || status === 403 || /API_KEY_INVALID|PERMISSION_DENIED/i.test(rawMessage)) {
        res.status(status).json({
          error:
            'Gemini API key could not be authorized. Please verify your GEMINI_API_KEY in Settings > Secrets.',
        });
        return;
      }

      if (status === 429 || /RESOURCE_EXHAUSTED/i.test(rawMessage)) {
        res.status(429).json({
          error:
            'Support assistant is temporarily busy due to rate limits. Please retry in a moment or call +91 7828367155.',
        });
        return;
      }

      res.status(status >= 400 && status < 600 ? status : 500).json({
        error: rawMessage,
      });
    }
  });

  const isProd = process.env.NODE_ENV === 'production';
  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexPath = path.join(distDir, 'index.html');
      if (fs.existsSync(indexPath)) {
        res.sendFile(indexPath);
      } else {
        res.status(404).send('Build output not found. Run npm run build first.');
      }
    });
  }

  const port = Number(process.env.PORT) || 3000;
  app.listen(port, '0.0.0.0', () => {
    console.log(`Kala Mark server running on http://0.0.0.0:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start Kala Mark server:', err);
  process.exit(1);
});
