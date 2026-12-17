import * as XLSX from 'xlsx';
import {
  ClientRecord,
  CustomCommission,
  DesignerApplication,
  ImportedExcelData,
  OrderRecord,
  PurchasedLogo,
  StudioContact,
} from '../types/kalamark';

export interface CustomerWorkbookPayload {
  orders: OrderRecord[];
  commissions: CustomCommission[];
  purchasedLogos: PurchasedLogo[];
  clients?: ClientRecord[];
  designerApplications?: DesignerApplication[];
  studioContact: StudioContact;
  importedExcel: ImportedExcelData | null;
}

export function buildCustomerSummaryRows(payload: CustomerWorkbookPayload) {
  const orderRows = payload.orders.map((ord) => ({
    RecordType: 'Order',
    Reference: ord.orderNumber,
    Date: ord.date,
    CustomerName: ord.customerName || 'Customer',
    Email: ord.customerEmail || '',
    Phone: ord.customerPhone || '',
    ItemsOrBrief: ord.itemsSummary,
    PaymentMethod: ord.methodLabel,
    Amount: ord.amountDisplay,
    AmountUSD: ord.amountUsd,
    ReceivingBank: `${payload.studioContact.bankName} (${payload.studioContact.ifscCode})`,
  }));

  const inquiryRows = payload.commissions.map((comm) => ({
    RecordType: 'Custom Inquiry',
    Reference: comm.id,
    Date: comm.submittedDate,
    CustomerName: comm.brandName,
    Email: comm.email,
    Phone: comm.phone || '',
    ItemsOrBrief: [comm.style, comm.slot, comm.palette, comm.notes]
      .filter(Boolean)
      .join(' · '),
    PaymentMethod: 'Custom Sprint',
    Amount: `$${comm.priceUsd}`,
    AmountUSD: comm.priceUsd,
    ReceivingBank: `${payload.studioContact.bankName} (${payload.studioContact.ifscCode})`,
  }));

  const clientRows = (payload.clients || []).map((cli) => ({
    RecordType: 'Client',
    Reference: cli.id,
    Date: cli.addedDate,
    CustomerName: `${cli.name} (${cli.brandName})`,
    Email: cli.email,
    Phone: cli.phone,
    ItemsOrBrief: cli.notes || `Stage: ${cli.status}`,
    PaymentMethod: cli.status.toUpperCase(),
    Amount: '—',
    AmountUSD: 0,
    ReceivingBank: `${payload.studioContact.bankName} (${payload.studioContact.ifscCode})`,
  }));

  const designerRows = (payload.designerApplications || []).map((app) => ({
    RecordType: 'Designer Applicant',
    Reference: app.id,
    Date: app.submittedDate,
    CustomerName: app.designerName,
    Email: app.email,
    Phone: app.phone || '',
    ItemsOrBrief: `${app.specialty}${
      app.sampleFileNames.length > 0
        ? ` · Samples: ${app.sampleFileNames.join(', ')}`
        : ''
    }${app.notes ? ` · ${app.notes}` : ''}`,
    PaymentMethod: app.status.toUpperCase(),
    Amount: '—',
    AmountUSD: 0,
    ReceivingBank: `${payload.studioContact.bankName} (${payload.studioContact.ifscCode})`,
  }));

  return [...orderRows, ...inquiryRows, ...clientRows, ...designerRows];
}

export function exportCustomerExcel(payload: CustomerWorkbookPayload): void {
  const wb = XLSX.utils.book_new();

  const allCustomersSheet = XLSX.utils.json_to_sheet(
    buildCustomerSummaryRows(payload)
  );
  XLSX.utils.book_append_sheet(wb, allCustomersSheet, 'All Customer Info');

  const ordersSheet = XLSX.utils.json_to_sheet(
    payload.orders.map((ord) => ({
      OrderNumber: ord.orderNumber,
      Date: ord.date,
      CustomerName: ord.customerName || '',
      CustomerEmail: ord.customerEmail || '',
      CustomerPhone: ord.customerPhone || '',
      Items: ord.itemsSummary,
      PaymentMethod: ord.methodLabel,
      Amount: ord.amountDisplay,
      AmountUSD: ord.amountUsd,
    }))
  );
  XLSX.utils.book_append_sheet(wb, ordersSheet, 'Customer Orders');

  const inquiriesSheet = XLSX.utils.json_to_sheet(
    payload.commissions.map((comm) => ({
      SubmittedDate: comm.submittedDate,
      BrandOrCustomer: comm.brandName,
      Email: comm.email,
      Phone: comm.phone || '',
      Style: comm.style || '',
      ConsultationSlot: comm.slot || '',
      PaletteAndIndustry: comm.palette || '',
      Notes: comm.notes,
      Stage: comm.stage,
      EstCompletion: comm.estCompletion,
      PriceUSD: comm.priceUsd,
    }))
  );
  XLSX.utils.book_append_sheet(wb, inquiriesSheet, 'Custom Inquiries');

  const logosSheet = XLSX.utils.json_to_sheet(
    payload.purchasedLogos.map((logo) => ({
      OrderNumber: logo.orderNumber,
      LogoTitle: logo.title,
      WordmarkName: logo.wordmarkName,
      PriceUSD: logo.priceUsd,
      Status: logo.status === 'ready' ? 'Files Ready' : 'Proof Review',
      RevisionNote: logo.revisionNote || '',
    }))
  );
  XLSX.utils.book_append_sheet(wb, logosSheet, 'Purchased Logos');

  if (payload.clients && payload.clients.length > 0) {
    const clientsSheet = XLSX.utils.json_to_sheet(
      payload.clients.map((cli) => ({
        AddedDate: cli.addedDate,
        ClientName: cli.name,
        BrandOrCompany: cli.brandName,
        Email: cli.email,
        Phone: cli.phone,
        Status: cli.status,
        Notes: cli.notes || '',
      }))
    );
    XLSX.utils.book_append_sheet(wb, clientsSheet, 'Client Directory');
  }

  if (payload.designerApplications && payload.designerApplications.length > 0) {
    const designersSheet = XLSX.utils.json_to_sheet(
      payload.designerApplications.map((app) => ({
        SubmittedDate: app.submittedDate,
        DesignerName: app.designerName,
        Email: app.email,
        Phone: app.phone || '',
        Specialty: app.specialty,
        PortfolioURL: app.portfolioUrl || '',
        SampleFiles: app.sampleFileNames.join(', '),
        Notes: app.notes,
        Status: app.status,
      }))
    );
    XLSX.utils.book_append_sheet(wb, designersSheet, 'Designer Applications');
  }

  if (payload.importedExcel && payload.importedExcel.rows.length > 0) {
    const linkedSheet = XLSX.utils.json_to_sheet(payload.importedExcel.rows);
    XLSX.utils.book_append_sheet(wb, linkedSheet, 'Connected Excel Sheet');
  }

  const fileName = payload.importedExcel?.fileName?.endsWith('.xlsx')
    ? payload.importedExcel.fileName
    : 'KalaMark_Customer_Info.xlsx';

  XLSX.writeFile(wb, fileName);
}

export function exportCustomerCsv(payload: CustomerWorkbookPayload): void {
  const sheet = XLSX.utils.json_to_sheet(buildCustomerSummaryRows(payload));
  const csv = XLSX.utils.sheet_to_csv(sheet);
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'KalaMark_Customer_Info.csv';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export async function parseCustomerExcelFile(
  file: File
): Promise<ImportedExcelData> {
  const buffer = await file.arrayBuffer();
  const workbook = XLSX.read(buffer, { type: 'array' });
  const firstSheetName = workbook.SheetNames[0];
  const worksheet = workbook.Sheets[firstSheetName];
  const rows = XLSX.utils.sheet_to_json<Record<string, string | number>>(
    worksheet,
    { defval: '' }
  );
  const headers =
    rows.length > 0
      ? Object.keys(rows[0])
      : [];

  return {
    fileName: file.name,
    sheetName: firstSheetName,
    lastSynced: new Date().toLocaleString(),
    headers,
    rows,
  };
}
