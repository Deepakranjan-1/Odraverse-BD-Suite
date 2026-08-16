/**
 * Odraverse BD Suite - Default Data & Presets
 */

const DEFAULT_COMPANY = {
  name: "Odraverse",
  legalName: "ODRAVERSE MEDIA & TECH LLP",
  tagline: "Creative . Digital . Development . AI . Growth",
  address: "Patharagadia, Bhubaneswar",
  cityState: "Bhubaneswar, Odisha",
  fullAddress: "Patharagadia, Bhubaneswar, Odisha",
  phones: ["+91 9114350201", "+91 7873647330", "+91 9938965598"],
  phoneFormatted: "+91 9114350201, +91 7873647330",
  allPhonesFormatted: "+91 9114350201, +91 7873647330, +91 9938965598",
  email: "hello@odraverse.com",
  website: "www.odraverse.com",
  websiteFull: "https://odraverse.com",
  gstin: "21AABCO1234C1Z8",
  pan: "AABCO1234C",
  bankDetails: {
    accountName: "ODRAVERSE MEDIA & TECH LLP",
    bankName: "HDFC Bank",
    accountNumber: "50200088991234",
    ifscCode: "HDFC0001234",
    branch: "Patia Branch, Bhubaneswar",
    upiId: "odraverse@hdfcbank"
  }
};

const CO_FOUNDERS = [
  {
    id: "krutibandhu",
    name: "Krutibandhu Bhol",
    role: "Co-founder, Creative & AI Head",
    sectionTitle: "Prepared By",
    sigFont: "'Caveat', cursive",
    sigSvg: "assets/sig_krutibandhu.svg",
    enabled: true
  },
  {
    id: "deepak",
    name: "Deepak Ranjan Sahoo",
    role: "Co-founder & Branding Head",
    sectionTitle: "Managed By",
    sigFont: "'Caveat', cursive",
    sigSvg: "assets/sig_deepak.svg",
    enabled: true
  },
  {
    id: "ashish",
    name: "Ashish Kumar Dawada",
    role: "Co-founder & Development Head",
    sectionTitle: "Approved By",
    sigFont: "'Caveat', cursive",
    sigSvg: "assets/sig_ashish.svg",
    enabled: true
  }
];

const SERVICE_CATALOG = [
  {
    id: "srv-dm",
    name: "Digital Marketing",
    defaultRate: "12999/Monthly",
    category: "Marketing",
    description: "End-to-end performance marketing, campaign management, lead generation & ad operations."
  },
  {
    id: "srv-gc",
    name: "Graphics and Content (Only Animated Content)",
    defaultRate: "5000/Monthly",
    category: "Design",
    description: "Creative visual design, brand graphics, 2D animations, motion posters & carousels."
  },
  {
    id: "srv-re",
    name: "Reel Edits",
    defaultRate: "500 Per Reel",
    category: "Video",
    description: "High-retention vertical short-form video editing with sound effects, captions & transitions."
  },
  {
    id: "srv-em",
    name: "Email Marketing",
    defaultRate: "5000/Monthly",
    category: "Marketing",
    description: "Newsletter sequence design, drip automations, segmentation & conversion copy."
  },
  {
    id: "srv-yt",
    name: "Full YouTube Video Edits",
    defaultRate: "1000 Per min",
    category: "Video",
    description: "Long-form YouTube video editing, color grading, motion graphics, thumbnails & sound mastering."
  },
  {
    id: "srv-fc",
    name: "Festival Content",
    defaultRate: "12000/year",
    category: "Content",
    description: "Year-round festive campaign calendar, greetings, custom brand post packs for all major festivals."
  },
  {
    id: "srv-web",
    name: "Full-Stack Custom Website Development",
    defaultRate: "29999 Flat",
    category: "Development",
    description: "Ultra-fast modern website with responsive UI/UX, SEO setup, lead capture & CMS integration."
  },
  {
    id: "srv-ai",
    name: "Custom AI Assistant & Workflow Automation",
    defaultRate: "19999 Flat",
    category: "AI",
    description: "Intelligent chatbot development, automated lead scoring, CRM webhook triggers & AI agents."
  },
  {
    id: "srv-branding",
    name: "Complete Brand Identity & Guidelines Suite",
    defaultRate: "14999 Flat",
    category: "Branding",
    description: "Logo suite, typography system, brand color psychology, stationary & social media guidelines."
  },
  {
    id: "srv-seo",
    name: "Search Engine Optimization (SEO & SERP Ranking)",
    defaultRate: "8500/Monthly",
    category: "Marketing",
    description: "On-page, technical SEO, keyword research, backlink acquisition & monthly ranking reports."
  }
];

const DEFAULT_TERMS_QUOTATION = [
  "Valid for 7 days from issue. 80% advance required to begin.",
  "Balance 20% due before final delivery. Advance is non-refundable once started.",
  "Covers only the listed services. Extra work or revisions beyond 2 rounds are charged separately.",
  "Timelines depend on timely client approvals/content. Third-party costs (domain, hosting, plugins, APIs, licenses, ads, etc.) excluded unless stated.",
  "Deliverables and ownership transfer only after full payment. Accepting this quotation implies acceptance of these terms."
];

const DEFAULT_TERMS_INVOICE = [
  "Payment is due within 7 days from the invoice issuance date.",
  "Please transfer amount directly to the bank account or UPI specified below.",
  "Please mention the Invoice Number in the transaction remarks/notes.",
  "Tax is charged in accordance with Indian GST regulations where applicable.",
  "In case of delayed payment beyond 15 days, a late interest of 1.5% per month may apply."
];

const INITIAL_CLIENTS = [
  {
    id: "client-001",
    name: "Santosh Kumar Dhal",
    company: "Urban Yatra",
    address: "Soubhagya Nagar, Bhubaneswar",
    phone: "+91 9437534567",
    email: "info@urbanyatra.com",
    gstin: "",
    createdAt: "2026-07-20T10:00:00.000Z"
  },
  {
    id: "client-002",
    name: "Priyanka Mishra",
    company: "Zenith Tech Labs",
    address: "Infocity, Chandrasekharpur, Bhubaneswar",
    phone: "+91 9861001234",
    email: "priyanka@zenithtech.in",
    gstin: "21ABCDE1234F1Z5",
    createdAt: "2026-08-01T11:30:00.000Z"
  },
  {
    id: "client-003",
    name: "Rajesh Mohanty",
    company: "Royale Heritage Resort",
    address: "Marine Drive, Puri, Odisha",
    phone: "+91 7008123456",
    email: "bookings@royaleheritage.com",
    gstin: "21AAACH7890B1ZV",
    createdAt: "2026-08-05T09:15:00.000Z"
  }
];

const INITIAL_DOCUMENTS = [
  {
    id: "doc-quo-001",
    type: "quotation",
    docNumber: "A012",
    subject: "Branding & Identity: Travel Consultant",
    date: "2026-07-24",
    validUntil: "2026-07-30",
    status: "Accepted",
    client: {
      id: "client-001",
      name: "Santosh Kumar Dhal",
      company: "Urban Yatra",
      address: "Soubhagya Nagar, Bhubaneswar",
      phone: "+91 9437534567",
      email: "info@urbanyatra.com"
    },
    items: [
      { id: "itm-1", description: "Digital Marketing", price: "12999/Monthly" },
      { id: "itm-2", description: "Graphics and Content (Only Animated Content)", price: "5000/Monthly" },
      { id: "itm-3", description: "Reel Edits", price: "500 Per Reel" },
      { id: "itm-4", description: "Email Marketing", price: "5000/Monthly" },
      { id: "itm-5", description: "Full YouTube Video Edits", price: "1000 Per min" },
      { id: "itm-6", description: "Festival Content", price: "12000/year" }
    ],
    terms: [...DEFAULT_TERMS_QUOTATION],
    signatories: [...CO_FOUNDERS],
    createdAt: "2026-07-24T10:00:00.000Z",
    updatedAt: "2026-07-24T10:00:00.000Z"
  },
  {
    id: "doc-inv-001",
    type: "invoice",
    docNumber: "INV-2026-089",
    subject: "Monthly Marketing & Creative Retainer - August 2026",
    date: "2026-08-01",
    validUntil: "2026-08-08",
    dueDate: "2026-08-08",
    status: "Paid",
    client: {
      id: "client-001",
      name: "Santosh Kumar Dhal",
      company: "Urban Yatra",
      address: "Soubhagya Nagar, Bhubaneswar",
      phone: "+91 9437534567",
      email: "info@urbanyatra.com"
    },
    items: [
      { id: "itm-101", description: "Digital Marketing Retainer (Aug 2026)", price: "12,999" },
      { id: "itm-102", description: "Graphics & Animated Content (Month of August)", price: "5,000" },
      { id: "itm-103", description: "Email Marketing Campaigns Setup & Execution", price: "5,000" },
      { id: "itm-104", description: "Reel Production & Editing (10 Reels Package)", price: "5,000" }
    ],
    subtotal: "27,999",
    discount: "0",
    taxRate: "0",
    taxAmount: "0",
    totalAmount: "27,999",
    advancePaid: "27,999",
    balanceDue: "0",
    terms: [...DEFAULT_TERMS_INVOICE],
    signatories: [...CO_FOUNDERS],
    createdAt: "2026-08-01T11:00:00.000Z",
    updatedAt: "2026-08-01T11:00:00.000Z"
  }
];
