import {
  BrandMockup,
  CartItem,
  ClientRecord,
  CustomCommission,
  LicensingProfile,
  LogoItem,
  OrderRecord,
  PurchasedLogo,
  StudioContact,
} from '../types/kalamark';

export const UPI_QR_URL =
  'https://lh3.googleusercontent.com/aida/ALJJyrB9P1nYBU7uQgh1W8xyT_YZ-gTNGCz4u9pey7eP0i9ryqQ3Y0A81KSZ5Wx9sQEZ4DqDOgq8eAxN8-eQ5Enpe-5DC6tFNp03uSPrbMf5z34P0l_IqR0vVkWN92mEo_iCzYkE0lj-WT1meN4ELjeVI6mtKyr1ptLUJeozrOBNJg_aGgUQ6OquzURpK0OVpBmLaH8igOEZFqnhO3MtEAajGAMcDLESWqUGgnMsJyA6z_HLBDkorSSO93LZtA';

export const FALLBACK_LOGO_URL =
  'https://lh3.googleusercontent.com/aida/ALJJyrCY4EQZvuMIQG1VcMZ5pi_QpPpkKlunpL0N0iqw4OwOK_BthCJoVAaCrDfGlo1aLH1eMAE3o6g8nWO1Q_G-hI5Pf7kq1Je_3_CxZreDFQAMSCOVsE8WIgF3MvWVaJbRrdMoM8Pp18ij_fKsVZOIgp9MwwAkG8IK7KIoV7M5k-tFV-op663Jdfj6bbAI-ZBFo4Dt_CTbRC2lzSlY2t2vP1tzE0NqyPGPgh2ANCarp7WAREBq9T_-mS9u86Pv';

export const INITIAL_LOGOS: LogoItem[] = [
  {
    id: 'akshar-lily',
    markCode: 'KM-042',
    title: 'Akshar & Lily',
    categories: ['today', 'bilingual', 'botanical'],
    categoryLabel: 'Bilingual · Botanical',
    priceUsd: 49,
    priceInr: 3999,
    description:
      'Devanagari-to-Latin ribbon mark framed by golden jaali geometry and painted crimson lilies. Ideal for cultural ateliers, tea houses, or bilingual publishing.',
    imageUrl:
      'https://lh3.googleusercontent.com/aida/ALJJyrB6ae1AHJXg2OVkfH1kW4DfnjnRtICaw4Rl97S54kk9sJcrk2AE_Ghx-NxRZsuSrXxRcktH09-DgXBVxZfRYEIsigNqKIFkDzp8YhTYNmP3fDtet-wM4Np903n2AKDEaE-gIFLZASttJP2sdRcK6bkhI2GTNC-pE1zPUSaxPchsR3YhxSkOGqugaenp1kErpn5cDUnKwOzy_VnG_AN43GQy3C3G-DftdqQZ3J2GRdh8oEfWwjnusHemNxk',
    imageAlt:
      'Akshar & Lily bilingual Devanagari and Latin A logo with red lilies and golden lattice',
    badgeText: 'New Today · 1-of-1',
    badgeTone: 'secondary',
    featuredSpan: 'col-2',
    defaultWordmark: 'Akshar Botanicals',
  },
  {
    id: 'saffron-lotus',
    markCode: 'KM-043',
    title: 'Saffron Lotus',
    categories: ['today', 'botanical', 'geometric'],
    categoryLabel: 'Botanical · Geometric',
    priceUsd: 39,
    priceInr: 2999,
    description:
      'Balanced saffron lotus geometry crafted for conscious apothecaries, herbal tea houses, and wellness studios. Sold strictly once.',
    imageUrl:
      'https://lh3.googleusercontent.com/aida/ALJJyrCY4EQZvuMIQG1VcMZ5pi_QpPpkKlunpL0N0iqw4OwOK_BthCJoVAaCrDfGlo1aLH1eMAE3o6g8nWO1Q_G-hI5Pf7kq1Je_3_CxZreDFQAMSCOVsE8WIgF3MvWVaJbRrdMoM8Pp18ij_fKsVZOIgp9MwwAkG8IK7KIoV7M5k-tFV-op663Jdfj6bbAI-ZBFo4Dt_CTbRC2lzSlY2t2vP1tzE0NqyPGPgh2ANCarp7WAREBq9T_-mS9u86Pv',
    imageAlt: 'Saffron Lotus geometric botanical logo mark',
    badgeText: 'New Today · 1-of-1',
    badgeTone: 'secondary',
    featuredSpan: 'col-1',
    defaultWordmark: 'Lotus Tea House',
  },
  {
    id: 'solstice-arch',
    markCode: 'KM-038',
    title: 'Solstice Arch',
    categories: ['geometric'],
    categoryLabel: 'Geometric',
    priceUsd: 29,
    priceInr: 2399,
    description:
      'Minimalist sun and archway silhouette engineered for architectural studios, hospitality brands, and boutique desert stays.',
    imageUrl:
      'https://lh3.googleusercontent.com/aida/ALJJyrCZ-BotWlBA6lYDv9a8W5K8kkoiIM9U73j1qU5RuNMfwMIVmasW0haeVVPswxihBfAwPuNP7EfcSbwFWbLcRg3IenoR95-XEw6lp4bz3661yFmjlYxc-REa-Ctg82yumhvBUg-dwdyXyUQPUSLzamk_awFG2gTlLUB-O01eTOF3XK96f5LxDggiqHQS9fsEDxve_3TgIjB4LeDPTFRIEmodwWxhC6SRq2mTS-7CdCPuARvx4mBrXHyzrVqn',
    imageAlt: 'Solstice Arch minimalist sun and archway logo',
    featuredSpan: 'col-1',
    defaultWordmark: 'Solstice Studio',
  },
  {
    id: 'kora-monogram',
    markCode: 'KM-035',
    title: 'Kora Monogram',
    categories: ['typographic'],
    categoryLabel: 'Typographic',
    priceUsd: 35,
    priceInr: 2899,
    description:
      'Interlocking K and M typographic ligature with crisp hairline balance, ideal for bespoke tailoring, leathercraft, and design houses.',
    imageUrl:
      'https://lh3.googleusercontent.com/aida/ALJJyrCb-uBfmkb_sbIyHbAy5ebDhcCPaLOD8zo2ZbQ6jlA3oOZ6o3BP1iuqeE8SjJQsiWS_At1hPwNJsOdqVfF1zOusQBMZYmzgkVVP-OxPBLIRVb5koE3K9LNJh14bpRs6qUiPD-tkyHnDN2IZ0ikWBkkMT49F8oCHSJdtFMYJ4WlczOjRhCwexE53NR6LANis5T_HUlDqjVZkon61lpJ-eXLx1Ho9IcEdJMeqbwws1ZvOg3Liat8AV2rD1peTLQ',
    imageAlt: 'Kora Monogram interlocking K and M typographic logo',
    featuredSpan: 'col-1',
    defaultWordmark: 'Kora Atelier',
  },
  {
    id: 'chai-botanica',
    markCode: 'KM-031',
    title: 'Chai Botanica',
    categories: ['botanical'],
    categoryLabel: 'Botanical',
    priceUsd: 45,
    priceInr: 3699,
    description:
      'Cardamom pod and tea leaf circular emblem steeped in artisanal warmth for specialty beverage founders and spice merchants.',
    imageUrl:
      'https://lh3.googleusercontent.com/aida/ALJJyrDE0PMPmpDkc3zE-yJbdNiAq_0ZTC4jpCI-HwWX4QBSrZYkNgoTeNq2WCKiC4Dg__c_iUYkEyE7skIRTX_D-06geRGx7m_ozk41NltMG4NDSsReOZGUOzZfBmVokfhXvbInDu6LgAYkTq1g0MWhVGoG-thCQgXWG-cFayrZ5MeDR_FFv5R0DcK69p7AWw9dosDiTi3swyzDOLTucc2XGQXBOfkYBsMBLCnHeRCBKRDtu-FhJPFCnaSL_AqKDg',
    imageAlt: 'Chai Botanica cardamom and tea leaf circular emblem',
    featuredSpan: 'col-1',
    defaultWordmark: 'Chai Botanica',
  },
  {
    id: 'amber-press',
    markCode: 'KM-029',
    title: 'Amber Press',
    categories: ['geometric', 'typographic'],
    categoryLabel: 'Geometric · Typographic',
    priceUsd: 59,
    priceInr: 4899,
    description:
      'Symmetrical nib-and-folio diamond mark crafted for independent publishers, journals, and boutique bookstores.',
    imageUrl:
      'https://lh3.googleusercontent.com/aida/ALJJyrDlliCwp-p0Zi-KGityJ9nQjzieMMv-OiiMJg8SUE_oU7J8laUdrh3zUzB5PA_KDtpsqcIZ01XSwcbYPftYSywWoz2JskV28aaAtrhZqdom7Im3A-DBCJjgfmyRVtwPQyA2nraI2vbaDZhkQoU8x8zD9pAg7XnKqH_E5dyN-lfAH6dHwThzgH9-msEbrUQRlyYlw08ioOJmUDPa0pYsOzJEjBwLQLemINEkvHjbpG31jiHuntEYarWpNkA',
    imageAlt: 'Amber Press geometric book and nib diamond emblem',
    badgeText: 'Editorial Pick',
    badgeTone: 'neutral',
    featuredSpan: 'col-3',
    defaultWordmark: 'Amber Press',
  },
];

export const BRAND_MOCKUPS: BrandMockup[] = [
  {
    id: 'packaging',
    title: 'Product Packaging',
    spec: 'Print-ready CMYK',
    imageUrl:
      'https://lh3.googleusercontent.com/aida/ALJJyrDm2w73OHHPFn9o0O-cjLqh04MwCD0B-xsZ5rPqW-7oPJ-IbjqOjYuCgJptyywuDEIgR1I8F9MYEwlOjRRFyGdWTvx8A32lZKXc8ETV8knbiervOjCxiNU8Ie1jKEMSuOW4hCJaxRJvfmFbk437CFa1I9tXajR8VtnK_o-ZJQN3iEJABwqDOOxlS6d-ih8OKICh6onSd_nS5Jx6fcntH2rXGA3PqKWPo3GWABxuaiPgXeo-QWKdqnf7mMc',
    imageAlt: 'Warm cream and terracotta packaging box mockup',
  },
  {
    id: 'signage',
    title: 'Storefront Signage',
    spec: 'Scalable Vector',
    imageUrl:
      'https://lh3.googleusercontent.com/aida/ALJJyrDehaLil1NrkLg4fy6S838qUYKG_fQQ0PEqhNXpUpSUROFw1bIh_e2dzVnfdbjuWtDJLzXbyg_zDeC1ePGQaJTKqyActQSaFmeoJa2YUnQv8t_oh-gNDUG68LI5MHckP6kbYEI8tRV9jhv3ym4WDKpXkwfVb6MBgRP_1vp_XyCvZVCxrmUb6vLd5SCnuDnYGmMWrhuZqjHbc57yVrMn-oq79g9hFU-ntAFcKQa04jY5wqvTBz-7hyJD',
    imageAlt: 'Boutique storefront hanging metal sign mockup',
  },
  {
    id: 'stationery',
    title: 'Business Stationery',
    spec: '300 DPI + SVG',
    imageUrl:
      'https://lh3.googleusercontent.com/aida/ALJJyrDZhn6_BJ08L8iatNyH0vrPukvdhJOVYRb179PSZNcBSqkBhCHrHfZ0gTVH4ZswWJFe_hHOJv6f0b_I-M1oGzmZtVZe6ghc3sGLUZcJKfkoHpYU9jMuFHr3JAUQkMqT6NbKL9_WKZVx9QzdwCEbeQTn9AIhh97aqfE4UqGCE6LmkKyFX7V3ZF3nk6kPnJ9shxsvxAdggNtfWyEMpPs4CC7OaDV_oO5pY683SxL1yuN0dk15jjlcl9K1qsfkTzs',
    imageAlt: 'Cotton paper business cards on natural linen',
  },
];

export const INITIAL_CART: CartItem[] = [
  {
    logoId: 'akshar-lily',
    title: 'Akshar & Lily',
    categoryLabel: 'Bilingual · Botanical · 1-of-1 Exclusive',
    priceUsd: 49,
    priceInr: 3999,
    imageUrl: INITIAL_LOGOS[0].imageUrl,
    imageAlt: 'Akshar & Lily bilingual logo mark',
    wordmarkName: 'Akshar Botanicals',
  },
  {
    logoId: 'saffron-lotus',
    title: 'Saffron Lotus',
    categoryLabel: 'Botanical · Geometric · 1-of-1 Exclusive',
    priceUsd: 39,
    priceInr: 2999,
    imageUrl: INITIAL_LOGOS[1].imageUrl,
    imageAlt: 'Saffron Lotus geometric botanical logo',
    wordmarkName: '',
  },
];

export const INITIAL_PURCHASED: PurchasedLogo[] = [
  {
    id: 'pur-1',
    logoId: 'akshar-lily',
    title: 'Akshar & Lily',
    wordmarkName: 'Akshar Botanicals',
    orderNumber: '#KM-4821',
    priceUsd: 49,
    status: 'ready',
    imageUrl: INITIAL_LOGOS[0].imageUrl,
    imageAlt: 'Akshar & Lily exclusive logo',
  },
  {
    id: 'pur-2',
    logoId: 'saffron-lotus',
    title: 'Saffron Lotus',
    wordmarkName: 'Lotus Tea House',
    orderNumber: '#KM-4821',
    priceUsd: 39,
    status: 'proof',
    imageUrl: INITIAL_LOGOS[1].imageUrl,
    imageAlt: 'Saffron Lotus exclusive logo',
  },
];

export const INITIAL_COMMISSIONS: CustomCommission[] = [
  {
    id: 'comm-1',
    brandName: 'Kaveri Botanicals',
    email: 'founder@brand.com',
    style: 'Botanical / Organic',
    slot: 'Afternoon (2 PM – 5 PM IST)',
    palette: 'Crimson & Gold',
    notes: 'Concept review for artisanal botanical brand.',
    stage: 'concepts',
    estCompletion: 'Dec 24',
    submittedDate: 'Dec 12, 2026',
    priceUsd: 149,
  },
];

export const INITIAL_ORDERS: OrderRecord[] = [
  {
    orderNumber: '#KM-4821',
    date: 'Dec 17, 2026',
    customerName: 'Akshar Botanicals LLC',
    customerEmail: 'founder@brand.com',
    itemsSummary: 'Akshar & Lily, Saffron Lotus',
    methodLabel: 'Card •••• 3456',
    amountUsd: 88,
    amountDisplay: '$88',
  },
  {
    orderNumber: '#KM-4790',
    date: 'Dec 12, 2026',
    customerName: 'Kaveri Botanicals',
    customerEmail: 'founder@brand.com',
    itemsSummary: 'Custom Identity Sprint (Kaveri)',
    methodLabel: 'UPI · okaxis',
    amountUsd: 149,
    amountDisplay: '$149',
  },
];

export const INITIAL_PROFILE: LicensingProfile = {
  email: 'founder@brand.com',
  entityName: 'Akshar Botanicals LLC',
};

export const INITIAL_STUDIO_CONTACT: StudioContact = {
  phone: '+91 7828367155',
  receivingEmail: 'hellos.kalamark@gmail.com',
  bankName: 'Bank of Baroda',
  ifscCode: 'BARB0VILWES',
  accountNumber: '',
  accountHolder: 'Kala Mark Studio',
};

export const INITIAL_CLIENTS: ClientRecord[] = [
  {
    id: 'cli-1',
    name: 'Aarav Mehta',
    brandName: 'Akshar Botanicals LLC',
    email: 'founder@brand.com',
    phone: '+91 9820011223',
    status: 'delivered',
    notes: 'Purchased Akshar & Lily + Saffron Lotus',
    addedDate: 'Dec 17, 2026',
  },
  {
    id: 'cli-2',
    name: 'Nandini Rao',
    brandName: 'Kaveri Botanicals',
    email: 'nandini@kaveritea.in',
    phone: '+91 9845022334',
    status: 'active',
    notes: 'Custom $149 sprint — concept review',
    addedDate: 'Dec 12, 2026',
  },
];
