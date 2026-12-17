import { useEffect, useRef, useState } from 'react';
import { CartCheckoutPage } from './components/CartCheckoutPage';
import { DashboardPage } from './components/DashboardPage';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { LogoDetailPage } from './components/LogoDetailPage';
import { MarketplacePage } from './components/MarketplacePage';
import { SupportChatWidget } from './components/SupportChatWidget';
import {
  INITIAL_CART,
  INITIAL_CLIENTS,
  INITIAL_COMMISSIONS,
  INITIAL_LOGOS,
  INITIAL_ORDERS,
  INITIAL_PROFILE,
  INITIAL_PURCHASED,
  INITIAL_STUDIO_CONTACT,
} from './data/seedData';
import {
  CartItem,
  ClientRecord,
  ClientStatus,
  Currency,
  CustomCommission,
  DesignerApplication,
  DesignerStatus,
  ImportedExcelData,
  LicensingProfile,
  LogoItem,
  OrderRecord,
  PageView,
  PaymentMethod,
  PurchasedLogo,
  StudioContact,
} from './types/kalamark';

const STORAGE_KEY = 'kala_mark_studio_state_v1';

interface PersistedState {
  logos: LogoItem[];
  cart: CartItem[];
  purchasedLogos: PurchasedLogo[];
  commissions: CustomCommission[];
  orders: OrderRecord[];
  clients: ClientRecord[];
  designerApplications: DesignerApplication[];
  profile: LicensingProfile;
  studioContact: StudioContact;
  importedExcel: ImportedExcelData | null;
}

function loadInitialState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PersistedState>;
      const savedContact = parsed.studioContact;
      const mergedContact: StudioContact = {
        ...INITIAL_STUDIO_CONTACT,
        ...savedContact,
        phone:
          !savedContact?.phone || savedContact.phone === '7828367155'
            ? INITIAL_STUDIO_CONTACT.phone
            : savedContact.phone,
        receivingEmail:
          !savedContact?.receivingEmail ||
          savedContact.receivingEmail === 'messages@kalamarkstudio.com'
            ? INITIAL_STUDIO_CONTACT.receivingEmail
            : savedContact.receivingEmail,
        bankName: savedContact?.bankName || INITIAL_STUDIO_CONTACT.bankName,
        ifscCode: savedContact?.ifscCode || INITIAL_STUDIO_CONTACT.ifscCode,
        accountNumber:
          savedContact?.accountNumber ?? INITIAL_STUDIO_CONTACT.accountNumber,
        accountHolder:
          savedContact?.accountHolder || INITIAL_STUDIO_CONTACT.accountHolder,
      };
      return {
        logos: parsed.logos && parsed.logos.length > 0 ? parsed.logos : INITIAL_LOGOS,
        cart: Array.isArray(parsed.cart) ? parsed.cart : INITIAL_CART,
        purchasedLogos: Array.isArray(parsed.purchasedLogos)
          ? parsed.purchasedLogos
          : INITIAL_PURCHASED,
        commissions: Array.isArray(parsed.commissions)
          ? parsed.commissions
          : INITIAL_COMMISSIONS,
        orders: Array.isArray(parsed.orders) ? parsed.orders : INITIAL_ORDERS,
        clients: Array.isArray(parsed.clients) ? parsed.clients : INITIAL_CLIENTS,
        designerApplications: Array.isArray(parsed.designerApplications)
          ? parsed.designerApplications
          : [],
        profile: parsed.profile || INITIAL_PROFILE,
        studioContact: mergedContact,
        importedExcel: parsed.importedExcel || null,
      };
    }
  } catch {
    // Fallback to seed data if storage unavailable or corrupted
  }
  return {
    logos: INITIAL_LOGOS,
    cart: INITIAL_CART,
    purchasedLogos: INITIAL_PURCHASED,
    commissions: INITIAL_COMMISSIONS,
    orders: INITIAL_ORDERS,
    clients: INITIAL_CLIENTS,
    designerApplications: [],
    profile: INITIAL_PROFILE,
    studioContact: INITIAL_STUDIO_CONTACT,
    importedExcel: null,
  };
}

export default function App() {
  const [initial] = useState<PersistedState>(loadInitialState);

  const [currentView, setCurrentView] = useState<PageView>('marketplace');
  const [logos, setLogos] = useState<LogoItem[]>(initial.logos);
  const [selectedLogoId, setSelectedLogoId] = useState<string>(
    initial.logos[0]?.id || 'akshar-lily'
  );
  const [cart, setCart] = useState<CartItem[]>(initial.cart);
  const [purchasedLogos, setPurchasedLogos] = useState<PurchasedLogo[]>(
    initial.purchasedLogos
  );
  const [commissions, setCommissions] = useState<CustomCommission[]>(
    initial.commissions
  );
  const [orders, setOrders] = useState<OrderRecord[]>(initial.orders);
  const [clients, setClients] = useState<ClientRecord[]>(initial.clients);
  const [designerApplications, setDesignerApplications] = useState<
    DesignerApplication[]
  >(initial.designerApplications);
  const [profile, setProfile] = useState<LicensingProfile>(initial.profile);
  const [studioContact, setStudioContact] = useState<StudioContact>(
    initial.studioContact
  );
  const [importedExcel, setImportedExcel] = useState<ImportedExcelData | null>(
    initial.importedExcel
  );
  const [isCommissionModalOpen, setIsCommissionModalOpen] = useState(false);

  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  useEffect(() => {
    try {
      const stateToSave: PersistedState = {
        logos,
        cart,
        purchasedLogos,
        commissions,
        orders,
        clients,
        designerApplications,
        profile,
        studioContact,
        importedExcel,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(stateToSave));
    } catch {
      // Ignore storage quota errors
    }
  }, [
    logos,
    cart,
    purchasedLogos,
    commissions,
    orders,
    clients,
    designerApplications,
    profile,
    studioContact,
    importedExcel,
  ]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
    }, 3200);
  };

  const navigateTo = (view: PageView) => {
    setCurrentView(view);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const selectedLogo =
    logos.find((l) => l.id === selectedLogoId) || logos[0] || INITIAL_LOGOS[0];

  const addOrUpdateCartItem = (logo: LogoItem, wordmarkName: string) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.logoId === logo.id);
      if (existing) {
        return prev.map((item) =>
          item.logoId === logo.id
            ? { ...item, wordmarkName: wordmarkName || item.wordmarkName }
            : item
        );
      }
      return [
        ...prev,
        {
          logoId: logo.id,
          title: logo.title,
          categoryLabel: `${logo.categoryLabel} · 1-of-1 Exclusive`,
          priceUsd: logo.priceUsd,
          priceInr: logo.priceInr,
          imageUrl: logo.imageUrl,
          imageAlt: logo.imageAlt,
          wordmarkName: wordmarkName || logo.defaultWordmark,
        },
      ];
    });
  };

  const handleSelectLogo = (logo: LogoItem) => {
    setSelectedLogoId(logo.id);
    navigateTo('detail');
  };

  const handleAddToCartAndNavigate = (
    logo: LogoItem,
    wordmarkName: string,
    email: string
  ) => {
    addOrUpdateCartItem(logo, wordmarkName);
    if (email) {
      setProfile((prev) => ({ ...prev, email }));
    }
    showToast(`${logo.title} reserved in your cart.`);
    window.setTimeout(() => {
      navigateTo('checkout');
    }, 450);
  };

  const handleClaimFromDetail = (logo: LogoItem, wordmarkName: string) => {
    addOrUpdateCartItem(logo, wordmarkName);
    showToast(`${logo.title} added to cart with wordmark "${wordmarkName}".`);
    navigateTo('checkout');
  };

  const handleAddDailyDrop = (newLogo: LogoItem) => {
    setLogos((prev) => [newLogo, ...prev]);
    showToast(`Published "${newLogo.title}" to today's 1-of-1 drop.`);
  };

  const handleSubmitCustomCommission = (
    commissionInput: Omit<
      CustomCommission,
      'id' | 'stage' | 'estCompletion' | 'submittedDate' | 'priceUsd'
    >
  ) => {
    const newCommission: CustomCommission = {
      ...commissionInput,
      id: `comm-${Date.now()}`,
      stage: 'brief',
      estCompletion: 'Dec 31',
      submittedDate: 'Dec 17, 2026',
      priceUsd: 149,
    };
    setCommissions((prev) => [newCommission, ...prev]);
    setClients((prev) => [
      {
        id: `cli-${Date.now()}`,
        name: commissionInput.brandName,
        brandName: commissionInput.brandName,
        email: commissionInput.email,
        phone: commissionInput.phone || '',
        status: 'lead',
        notes: commissionInput.notes,
        addedDate: 'Dec 17, 2026',
      },
      ...prev,
    ]);
    showToast(`Custom brief for ${commissionInput.brandName} received!`);
  };

  const handleUpdateCartWordmark = (logoId: string, wordmarkName: string) => {
    setCart((prev) =>
      prev.map((item) =>
        item.logoId === logoId ? { ...item, wordmarkName } : item
      )
    );
  };

  const handleRemoveCartItem = (logoId: string) => {
    setCart((prev) => prev.filter((item) => item.logoId !== logoId));
  };

  const handleCompleteOrder = (params: {
    email: string;
    holderName: string;
    currency: Currency;
    paymentMethod: PaymentMethod;
    methodLabel: string;
    totalUsd: number;
    totalDisplay: string;
  }): string => {
    const orderNum = `#KM-${Math.floor(4822 + Math.random() * 900)}`;
    const soldIds = new Set(cart.map((c) => c.logoId));

    const newPurchased: PurchasedLogo[] = cart.map((item, index) => ({
      id: `pur-${Date.now()}-${index}`,
      logoId: item.logoId,
      title: item.title,
      wordmarkName: item.wordmarkName.trim() || item.title,
      orderNumber: orderNum,
      priceUsd: item.priceUsd,
      status: 'proof',
      imageUrl: item.imageUrl,
      imageAlt: item.imageAlt,
    }));

    const newOrder: OrderRecord = {
      orderNumber: orderNum,
      date: 'Dec 17, 2026',
      customerName: params.holderName,
      customerEmail: params.email,
      itemsSummary: cart.map((c) => c.title).join(', '),
      methodLabel: params.methodLabel,
      amountUsd: params.totalUsd,
      amountDisplay: params.totalDisplay,
    };

    setPurchasedLogos((prev) => [...newPurchased, ...prev]);
    setOrders((prev) => [newOrder, ...prev]);
    setClients((prev) => [
      {
        id: `cli-${Date.now()}`,
        name: params.holderName,
        brandName: params.holderName,
        email: params.email,
        phone: '',
        status: 'active',
        notes: `Order ${orderNum}: ${newOrder.itemsSummary}`,
        addedDate: 'Dec 17, 2026',
      },
      ...prev,
    ]);
    setLogos((prev) =>
      prev.map((logo) =>
        soldIds.has(logo.id) ? { ...logo, sold: true } : logo
      )
    );
    setProfile({
      email: params.email,
      entityName: params.holderName,
    });
    setCart([]);
    showToast(`Order ${orderNum} confirmed! Marks added to My Logos.`);
    return orderNum;
  };

  const handleApproveProof = (id: string) => {
    setPurchasedLogos((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, status: 'ready' } : item
      )
    );
    showToast('Proof approved! Generating SVG, AI, and EPS files.');
  };

  const handleSubmitRevision = (id: string, note: string) => {
    setPurchasedLogos((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, revisionNote: note } : item
      )
    );
    showToast('Revision note sent to Kala Mark Studio.');
  };

  const handleSaveProfile = (updated: LicensingProfile) => {
    setProfile(updated);
    showToast('Licensing profile updated.');
  };

  const handleSaveStudioContact = (updated: StudioContact) => {
    setStudioContact(updated);
    showToast(
      `Saved ${updated.receivingEmail} · ${updated.bankName} (${updated.ifscCode})`
    );
  };

  const handleAddClient = (
    clientInput: Omit<ClientRecord, 'id' | 'addedDate'>
  ) => {
    const newClient: ClientRecord = {
      ...clientInput,
      id: `cli-${Date.now()}`,
      addedDate: new Date().toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      }),
    };
    setClients((prev) => [newClient, ...prev]);
    showToast(`Added client "${clientInput.name}" (${clientInput.brandName}).`);
  };

  const handleUpdateClientStatus = (id: string, status: ClientStatus) => {
    setClients((prev) =>
      prev.map((cli) => (cli.id === id ? { ...cli, status } : cli))
    );
    showToast('Client status updated.');
  };

  const handleDeleteClient = (id: string) => {
    setClients((prev) => prev.filter((cli) => cli.id !== id));
    showToast('Client removed from directory.');
  };

  const handleSubmitDesignerApplication = (
    applicationInput: Omit<DesignerApplication, 'id' | 'status' | 'submittedDate'>
  ) => {
    const newApp: DesignerApplication = {
      ...applicationInput,
      id: `des-${Date.now()}`,
      status: 'pending',
      submittedDate: new Date().toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      }),
    };
    setDesignerApplications((prev) => [newApp, ...prev]);
    showToast(`Application from ${applicationInput.designerName} saved! Click Mail Samples to attach files.`);
  };

  const handleUpdateDesignerStatus = (id: string, status: DesignerStatus) => {
    setDesignerApplications((prev) =>
      prev.map((app) => (app.id === id ? { ...app, status } : app))
    );
    showToast('Designer application status updated.');
  };

  const handleDeleteDesignerApplication = (id: string) => {
    setDesignerApplications((prev) => prev.filter((app) => app.id !== id));
    showToast('Designer application removed.');
  };

  const handleConnectExcel = (data: ImportedExcelData) => {
    setImportedExcel(data);
    showToast(`Connected Excel sheet "${data.fileName}" (${data.rows.length} rows).`);
  };

  const handleDisconnectExcel = () => {
    setImportedExcel(null);
    showToast('Disconnected external Excel file.');
  };

  const handleJumpToJoinStudio = () => {
    setCurrentView('marketplace');
    window.setTimeout(() => {
      document.getElementById('join-studio')?.scrollIntoView({ behavior: 'smooth' });
    }, 80);
  };

  return (
    <div className="min-h-screen flex flex-col bg-light-surface text-light-on-surface font-body">
      <Header
        currentView={currentView}
        cartCount={cart.length}
        userEmail={profile.email}
        selectedLogo={selectedLogo}
        onNavigate={navigateTo}
        onOpenCommissionModal={() => {
          setIsCommissionModalOpen(true);
          if (currentView !== 'marketplace') {
            navigateTo('marketplace');
          }
        }}
      />

      {currentView === 'marketplace' && (
        <MarketplacePage
          logos={logos}
          studioContact={studioContact}
          onUpdateStudioContact={handleSaveStudioContact}
          onSelectLogo={handleSelectLogo}
          onAddToCartAndNavigate={handleAddToCartAndNavigate}
          onAddDailyDrop={handleAddDailyDrop}
          onSubmitCustomCommission={handleSubmitCustomCommission}
          onSubmitDesignerApplication={handleSubmitDesignerApplication}
          isCommissionModalOpen={isCommissionModalOpen}
          onOpenCommissionModal={() => setIsCommissionModalOpen(true)}
          onCloseCommissionModal={() => setIsCommissionModalOpen(false)}
        />
      )}

      {currentView === 'detail' && (
        <LogoDetailPage
          logo={selectedLogo}
          onClaimMark={handleClaimFromDetail}
          onBackToShop={() => navigateTo('marketplace')}
        />
      )}

      {currentView === 'checkout' && (
        <CartCheckoutPage
          cart={cart}
          defaultEmail={profile.email}
          defaultHolderName={profile.entityName}
          studioContact={studioContact}
          onUpdateWordmark={handleUpdateCartWordmark}
          onRemoveItem={handleRemoveCartItem}
          onCompleteOrder={handleCompleteOrder}
          onBrowseShop={() => navigateTo('marketplace')}
          onGoToDashboard={() => navigateTo('dashboard')}
        />
      )}

      {currentView === 'dashboard' && (
        <DashboardPage
          purchasedLogos={purchasedLogos}
          commissions={commissions}
          orders={orders}
          clients={clients}
          designerApplications={designerApplications}
          profile={profile}
          studioContact={studioContact}
          importedExcel={importedExcel}
          onApproveProof={handleApproveProof}
          onSubmitRevision={handleSubmitRevision}
          onSaveProfile={handleSaveProfile}
          onSaveStudioContact={handleSaveStudioContact}
          onAddClient={handleAddClient}
          onUpdateClientStatus={handleUpdateClientStatus}
          onDeleteClient={handleDeleteClient}
          onUpdateDesignerStatus={handleUpdateDesignerStatus}
          onDeleteDesignerApplication={handleDeleteDesignerApplication}
          onConnectExcel={handleConnectExcel}
          onDisconnectExcel={handleDisconnectExcel}
          onShowToast={showToast}
        />
      )}

      <Footer
        compact={currentView === 'checkout'}
        studioContact={studioContact}
        onJoinStudio={handleJumpToJoinStudio}
      />

      <SupportChatWidget
        currentView={currentView}
        cartCount={cart.length}
        selectedLogo={selectedLogo}
        logos={logos}
        studioContact={studioContact}
        onNavigate={navigateTo}
        onOpenCommissionModal={() => {
          setIsCommissionModalOpen(true);
          if (currentView !== 'marketplace') {
            navigateTo('marketplace');
          }
        }}
      />

      {toastMessage && (
        <div
          role="status"
          className="fixed bottom-24 right-6 z-50 bg-light-inverse-surface text-light-inverse-on-surface px-5 py-3 rounded-DEFAULT shadow-[0_8px_24px_rgba(28,28,25,0.2)] flex items-center gap-2"
        >
          <span
            className="material-symbols-outlined text-title-md text-light-inverse-primary"
            aria-hidden="true"
          >
            check_circle
          </span>
          <span className="font-body text-body-md">{toastMessage}</span>
        </div>
      )}
    </div>
  );
}
