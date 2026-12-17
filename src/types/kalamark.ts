export type PageView = 'marketplace' | 'detail' | 'checkout' | 'dashboard';

export type LogoCategory = 'today' | 'bilingual' | 'botanical' | 'geometric' | 'typographic';

export type Currency = 'USD' | 'INR';

export type PaymentMethod = 'card' | 'upi' | 'paypal' | 'netbanking';

export type SurfaceMode = 'white' | 'cream' | 'dark';

export interface LogoItem {
  id: string;
  markCode: string;
  title: string;
  categories: LogoCategory[];
  categoryLabel: string;
  priceUsd: number;
  priceInr: number;
  description: string;
  imageUrl: string;
  imageAlt: string;
  badgeText?: string;
  badgeTone?: 'secondary' | 'neutral';
  featuredSpan?: 'col-2' | 'col-3' | 'col-1';
  defaultWordmark: string;
  sold?: boolean;
}

export interface CartItem {
  logoId: string;
  title: string;
  categoryLabel: string;
  priceUsd: number;
  priceInr: number;
  imageUrl: string;
  imageAlt: string;
  wordmarkName: string;
}

export interface PurchasedLogo {
  id: string;
  logoId: string;
  title: string;
  wordmarkName: string;
  orderNumber: string;
  priceUsd: number;
  status: 'ready' | 'proof';
  imageUrl: string;
  imageAlt: string;
  revisionNote?: string;
}

export interface CustomCommission {
  id: string;
  brandName: string;
  email: string;
  phone?: string;
  style?: string;
  slot?: string;
  palette?: string;
  notes: string;
  stage: 'brief' | 'concepts' | 'final';
  estCompletion: string;
  submittedDate: string;
  priceUsd: number;
}

export interface OrderRecord {
  orderNumber: string;
  date: string;
  customerName?: string;
  customerEmail?: string;
  customerPhone?: string;
  itemsSummary: string;
  methodLabel: string;
  amountUsd: number;
  amountDisplay: string;
}

export interface LicensingProfile {
  email: string;
  entityName: string;
}

export interface StudioContact {
  phone: string;
  receivingEmail: string;
  bankName: string;
  ifscCode: string;
  accountNumber: string;
  accountHolder: string;
}

export interface ImportedExcelData {
  fileName: string;
  sheetName: string;
  lastSynced: string;
  headers: string[];
  rows: Record<string, string | number>[];
}

export type ClientStatus = 'lead' | 'proposal' | 'active' | 'delivered';

export interface ClientRecord {
  id: string;
  name: string;
  brandName: string;
  email: string;
  phone: string;
  status: ClientStatus;
  notes?: string;
  addedDate: string;
}

export type DesignerStatus = 'pending' | 'shortlisted' | 'onboarded';

export interface DesignerApplication {
  id: string;
  designerName: string;
  email: string;
  phone?: string;
  specialty: string;
  portfolioUrl?: string;
  sampleFileNames: string[];
  notes: string;
  status: DesignerStatus;
  submittedDate: string;
}

export interface BrandMockup {
  id: string;
  title: string;
  spec: string;
  imageUrl: string;
  imageAlt: string;
}
