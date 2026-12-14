import { normalizeSiteUrl } from './seo';
import { getCaseStudySlug } from './seo-pillars';

export interface ProductSpec {
  slug: string;
  name: string;
  category: string;
  title: string;
  description: string;
  audience: string;
  image: string;
  imageAlt: string;
  imageCaption: string;
  workflows: {title: string; description: string}[];
  demoChecklist: string[];
  faqs: {q: string; a: string}[];
  website?: string;
  demoEvidence?: {
    observedOn: string;
    title: string;
    summary: string;
    image: {src: string; alt: string; width: number; height: number; caption: string};
    steps: {title: string; detail: string}[];
    verificationLimit: string;
  };
}

// Editorial catalogue, independent of CMS portfolio entries.
export const PRODUCTS: ProductSpec[] = [
  {
    slug: 'sancharone', name: 'SancharOne', category: 'Transport management software',
    title: 'Transport Management Software for Road Freight | SancharOne',
    description: 'SancharOne brings consignment and LR tracking, multi-branch freight operations, godown stock, trip settlements and GST billing into one cloud transport ERP.',
    audience: 'Roadlines, fleet operators and transport businesses coordinating freight across branches and GST registrations.',
    website: 'https://sancharone.com/',
    image: '/projects/sancharone-dashboard.png',
    imageAlt: 'SancharOne dashboard showing branches, consignments in transit and e-way bill alerts',
    imageCaption: 'Product dashboard example: branch operations, consignments and e-way bill alerts. Displayed figures are screen content, not customer performance results.',
    demoEvidence: {
      observedOn: '2026-12-02',
      title: 'Booking a consignment and finding the saved LR',
      summary: 'We entered a labelled demonstration booking in SancharOne, saved it and retrieved the generated LR through Consignment Enquiry. This checks a working booking-to-lookup path rather than only the presence of entry fields.',
      image: {src: '/products/demo-2026-12-02/sancharone-booked.jpg', alt: 'SancharOne enquiry result for newly saved demo consignment JPR26CN000019 in Booked status and not billed yet', width: 1050, height: 340, caption: 'Actual demo result, 2 December 2026. The new LR is Booked, not billed and not delivered. The region capture excludes party details and tax identifiers. The ₹500 freight is fictional test data, not a software price or customer transaction.'},
      steps: [
        {title: 'Enter a representative freight booking', detail: 'Our clearly labelled demo used a Jaipur-to-Chennai route, sample packaged goods, 10 units at 5 kg each and fictional freight of ₹500 with payment set to To be billed. The form calculated 50 kg and exposed separate invoice-reference, packing, package, quantity and charged-weight fields.'},
        {title: 'Save, then retrieve the generated LR', detail: 'Saving produced LR JPR26CN000019. We searched that number in Consignment Enquiry and confirmed the new record, 50 kg item weight, test reference and Booked movement entry. Payment showed Not billed yet, POD showed Not delivered and the document section had no subsequent transport documents.'},
        {title: 'Keep booking, delivery and document completion distinct', detail: 'We also inspected an older demo LR containing Booked, Loaded, In transit and Delivered history with linked manifest, challan, unloading, freight bill and receipt records. It showed delivery, payment and POD attachment separately. Those older events were inspected, not performed in this test.'},
      ],
      verificationLimit: 'Booking creation and saved-record lookup were exercised. We did not dispatch or deliver the new consignment, upload a POD, generate an e-way bill or post a freight bill or payment. No physical goods moved, and demo events are not customer delivery or savings results.',
    },
    workflows: [
      {title: 'Consignment and LR tracking', description: 'Follow consignments through the LR lifecycle in a shared transport system. LR means lorry receipt: the consignment record used by road freight teams. Review a representative booking-to-delivery process during a walkthrough.'},
      {title: 'Multi-branch transport operations', description: 'Organise road freight operations across branches and GST registrations in one cloud transport ERP. Review the branch structure against your own booking and destination offices.'},
      {title: 'Godown stock', description: 'Keep warehouse and godown stock records alongside transport operations. Ask to follow a consignment through the relevant stock and branch screens using a representative freight movement.'},
      {title: 'Trips and settlements', description: 'Track trips and their settlements alongside consignments. Review the settlement records your accounts team needs before selecting a configuration.'},
      {title: 'E-way bill monitoring', description: 'Monitor e-way bill status as part of freight operations. Automatic government-portal generation and specific external integrations should be confirmed separately.'},
      {title: 'GST billing and accounts', description: 'Use GST billing, double-entry accounts and custom report building alongside freight records. Evaluate the reports with your accountant and confirm required exports during discovery.'},
    ],
    demoChecklist: ['Trace one LR through your booking, branch and delivery process.', 'Review a trip settlement alongside billing and accounts records.', 'Show how your branches and GST registrations would be configured.', 'Check migration, exports and staff access requirements.'],
    faqs: [
      {q: 'Who is SancharOne built for?', a: 'SancharOne is a cloud transport ERP and TMS for roadlines and fleet operators managing road freight across branches. It combines consignment tracking, trips, godown stock and accounting workflows.'},
      {q: 'Does SancharOne track LRs and consignments?', a: 'Yes. Consignment and LR lifecycle tracking is part of the product, alongside multi-branch operations. Bring a sample booking-to-delivery workflow to a walkthrough.'},
      {q: 'Does it include e-way bill generation or GPS tracking?', a: 'E-way bill monitoring is documented. Automatic generation, GPS tracking and specific external integrations are not confirmed here; ask the team to demonstrate any integration you require.'},
      {q: 'How much does SancharOne cost?', a: 'Request a quote for your branches, users, configuration and onboarding requirements. No public price or free trial is promised on this page.'},
    ],
  },
  {
    slug: 'jewelflows', name: 'JewelFlows', category: 'Jewellery software',
    title: 'Jewellery Software for Billing & Inventory | JewelFlows',
    description: 'JewelFlows connects jewellery POS and GST billing with barcode and HUID stock, weight and purity records, karigar job work and retail shop operations.',
    audience: 'Retail jewellery businesses that need billing, stock, customer and shop-floor records connected in one cloud platform.',
    website: 'https://jewelflows.com',
    image: '/projects/jewelflows-showcase.png',
    imageAlt: 'Illustrative JewelFlows retail workspace with sample sales and jewellery weight and purity records',
    imageCaption: 'Illustrative retail workspace with sample data. This explains the product concept; it is not a customer result or an operational dashboard capture.',
    demoEvidence: {
      observedOn: '2026-12-02',
      title: 'Creating and reopening a jewellery Quick Bill draft',
      summary: 'We entered a clearly labelled sample gold-ring bill, reviewed its weight, selected purity, making charge and tax summary, then saved and reopened the draft. No payment was recorded and the bill was not issued.',
      image: {src: '/products/demo-2026-12-02/jewelflows-saved-draft.jpg', alt: 'Saved JewelFlows demo draft with sample gold ring, 22K purity, 8.500 gross weight, 8.300 net weight and example bill totals', width: 1660, height: 380, caption: 'Actual saved demo draft, 2 December 2026. Customer and item names are deliberately labelled FT DEMO. Rates, charges and tax settings are fictional inputs for this walkthrough, not current metal rates, a price quote or tax guidance. No payment was recorded.'},
      steps: [
        {title: 'Enter a jewellery-specific sample line', detail: 'We used 8.500 g gross weight and 0.200 g stone weight; the form calculated 8.300 g net. For this demonstration we selected 22K gold, entered a fictional pure-metal rate of ₹14,000 per gram and a fixed making charge of ₹1,000, with zero wastage and other charges.'},
        {title: 'Review the bill before committing a payment', detail: 'The selected example produced a subtotal of ₹107,516.67. The review showed ₹3,225.50 tax under its selected 3% setting and a grand total of ₹110,742.17, with ₹0 paid. This describes the configured demo output, not a general statement about how every jewellery transaction must be taxed.'},
        {title: 'Save Draft and check what survived reopening', detail: 'Save Draft created QB-12. Reopening its detail screen confirmed Draft status, the labelled item, 22K purity, gross and net weights, the ₹1,000 making charge and the same totals, with no payment rows. The separate stock register and Sales Counter were inspected, but no tagged-stock sale was completed.'},
      ],
      verificationLimit: 'One configured bill calculation and draft save/retrieval were exercised. We did not issue the bill, collect a payment, complete a tagged-stock sale, resave the reopened editor or verify downstream accounting. This is not a complete billing-system validation or customer result.',
    },
    workflows: [
      {title: 'Jewellery POS and GST billing', description: 'Handle counter sales and invoices with jewellery stock context. Quick Bills support ad-hoc weight, purity and wastage calculations for transactions needing a different flow from scanning a tagged item.'},
      {title: 'Barcode, HUID, weight and purity', description: 'Keep item identity, HUID, weight and purity alongside barcode stock records. Review a tagged piece and its movement history when evaluating inventory software for your showroom.'},
      {title: 'Shop-entered metal rates', description: 'Use the shop’s saved gold and silver rates in billing. Rates are entered by the owner; an automatic market-price feed is not promised here.'},
      {title: 'Karigar and bullion workflows', description: 'Track karigar job work and fine-weight bullion vault records. Review how your business records material issued, work returned and associated balances during a demo.'},
      {title: 'Customers, repairs and schemes', description: 'Manage retail saving schemes, EMIs and repair challans alongside customer records. Review the collection and repair workflows needed by your shop.'},
      {title: 'Reporting and mobile access', description: 'Use Cash Book reconciliation, accounting reports and an Android companion with the same shop records. WhatsApp catalogue storefronts support sharing jewellery with customers.'},
    ],
    demoChecklist: ['Follow a tagged item from stock lookup into a jewellery bill.', 'Review weight, purity, wastage and the saved shop rate in a Quick Bill.', 'Walk through a repair or karigar job matching your shop process.', 'Confirm edition, staff permissions, opening-stock import and accounting exports.'],
    faqs: [
      {q: 'What does JewelFlows jewellery software include?', a: 'JewelFlows brings POS and GST billing, barcode/HUID stock, weight and purity records, karigar job work, repairs and retail customer workflows into a connected cloud platform.'},
      {q: 'Can jewellery billing and inventory stay connected?', a: 'Yes. JewelFlows combines counter billing and barcode stock records. A demo should show a tagged item and how the sales and stock records relate.'},
      {q: 'Are gold and silver rates updated automatically?', a: 'The shop owner enters the daily gold and silver rates used by the shop. An automatic market-rate feed is not promised here.'},
      {q: 'Is there a mobile companion?', a: 'JewelFlows has an Android companion for shop-floor workflows using the same shop records. Confirm the actions and permissions your staff need during a walkthrough.'},
      {q: 'What does setup cost and how is existing stock moved?', a: 'Ask for a quote and an opening-stock migration review for your edition, users and records. Pricing, import scope, training and support should be agreed before onboarding.'},
    ],
  },
  {
    slug: 'restroone', name: 'RestroOne', category: 'Restaurant POS software',
    title: 'Restaurant POS Software, QR Ordering & KDS | RestroOne',
    description: 'RestroOne connects restaurant POS billing, QR table ordering, floor plans and kitchen display workflows with recipe stock, day closing and operational reports.',
    audience: 'Restaurant teams coordinating counter billing, dining tables and kitchen preparation, with inventory and outlet reporting in the same hospitality platform.',
    website: 'https://restroone.tech/',
    image: '/projects/restroone-kds.png',
    imageAlt: 'RestroOne kitchen display with station filters and placed, accepted, preparing and ready order columns',
    imageCaption: 'Kitchen display example: orders organised by station and preparation stage. The order and timing shown are screen content, not a service-speed claim.',
    demoEvidence: {
      observedOn: '2026-12-02',
      title: 'From a QR table order to kitchen-ready and recipe stock',
      summary: 'We used the table’s QR ordering page as a guest, submitted one clearly labelled demo dish and processed that ticket through the staff kitchen display. We then checked the guest’s status and an ingredient stock movement tied to the same ticket.',
      image: {src: '/products/demo-2026-12-02/restroone-ready.jpg', alt: 'RestroOne kitchen display showing labelled demo ticket GF-01/1 with Aloo Paratha in the Ready column', width: 1920, height: 925, caption: 'Actual demo result, 2 December 2026. GF-01/1 is our labelled FT DEMO ticket in Ready. Other existing tickets were left untouched. Ticket ages and counts are demo screen content, not a kitchen-speed or customer-performance claim.'},
      steps: [
        {title: 'Order from the guest’s table menu', detail: 'We opened Table 1’s QR menu, added one Aloo Paratha, reviewed the ₹140 demo menu total and entered a name and kitchen note identifying it as a software demonstration. Send to the kitchen created order GF-01/1. No mobile number, card details or payment were entered.'},
        {title: 'Process the same ticket in the kitchen', detail: 'The staff all-stations view showed GF-01/1 with the same dish and demo note. We advanced only that ticket through Accepted, Preparing and Ready. Reopening the guest order page confirmed Ready there too. Existing orders were not changed, and the test table was not settled.'},
        {title: 'Reconcile an ingredient against its recipe', detail: 'The demo recipe used 0.015 kg of butter per portion. Main Store butter was 120.000 kg before processing and 119.985 kg after Ready. Its stock ledger recorded Kitchen Consumption of −0.015 kg with reason GF-01/1 — Aloo Paratha. That verifies one recipe-linked deduction under this outlet’s configured timing.'},
      ],
      verificationLimit: 'Guest ordering, kitchen transitions to Ready, guest status and one ingredient deduction were exercised. We did not mark the dish served, settle or pay the table, print a KOT, run day closing or test delivery integrations. This was a software demo without food service; no speed, wastage or profit outcome is inferred.',
    },
    workflows: [
      {title: 'Restaurant POS billing', description: 'Handle counter billing in a hospitality platform with GST billing support. Bring a representative bill to review the tax and payment workflow your restaurant needs.'},
      {title: 'QR table ordering', description: 'Connect QR table ordering with restaurant operations. Evaluate the guest journey and order handling during a demonstration, alongside your counter and table workflow.'},
      {title: 'Floor plans and tables', description: 'Use interactive floor plans alongside table operations. Review how your dining areas and tables would be represented before configuring the restaurant.'},
      {title: 'Kitchen display and KOT workflow', description: 'A multi-station Kitchen Display System organises orders through placed, accepted, preparing and ready stages. KDS means kitchen display system; KOT means kitchen order ticket. Confirm printers and hardware compatibility separately.'},
      {title: 'Recipe and ingredient stock', description: 'Recipe and bill-of-materials stock control connects menu preparation with inventory requirements. Review your recipes, ingredient units and opening stock during setup planning.'},
      {title: 'Day closing and reports', description: 'Bring guest CRM, automated day closing and operational reports into the same platform. Tally export is documented; this is not a promise of live two-way Tally synchronisation.'},
    ],
    demoChecklist: ['Follow one order from a table or counter into the kitchen and bill.', 'Review station routing and order status on the kitchen display.', 'Use a sample recipe to check ingredient units and stock requirements.', 'Check day closing, Tally export, outlet access and printer requirements.'],
    faqs: [
      {q: 'What does RestroOne restaurant software include?', a: 'RestroOne combines counter POS billing, QR table ordering, interactive floor plans and a multi-station kitchen display with recipe stock, guest CRM, day closing and reports.'},
      {q: 'Does it include QR ordering and a kitchen display?', a: 'Yes. QR table ordering and a real-time multi-station Kitchen Display System are part of the product. The kitchen display organises orders by preparation stage.'},
      {q: 'Can RestroOne export to Tally?', a: 'Tally export is documented. Confirm the export format and your accountant’s workflow; live two-way Tally synchronisation is not promised here.'},
      {q: 'Does it work offline and connect to delivery aggregators?', a: 'RestroOne is described as a cloud SaaS and PWA. Offline operation and specific delivery-aggregator integrations have not been verified here. Ask for a demonstration if either is essential.'},
      {q: 'Which RestroOne plan includes tables and the kitchen display?', a: 'The official site lists Starter, Restaurant and Chain plans. Dine-in tables and Kitchen/KDS are listed in Restaurant and Chain, not Starter. Check the official pricing page for current prices, limits and trial terms before choosing.'},
    ],
  },
];

export function getProduct(slug: string): ProductSpec | undefined {
  return PRODUCTS.find(p => p.slug === slug);
}

export function getProductInquiryMessage(slug: string): string {
  const product = getProduct(slug);
  return product ? `I would like a ${product.name} walkthrough.\n\nOur business and locations:\nCurrent workflow or software:\nWhat we need to see in the demo:\n` : '';
}

/** Matches a portfolio project title to its catalog product using a case-insensitive word-boundary prefix. */
export function findProductForProject(projectTitle: string): ProductSpec | undefined {
  const normalized = (projectTitle || '').trim();
  if (!normalized) return undefined;
  return PRODUCTS.find((product) => {
    const escapedName = product.name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return new RegExp(`^${escapedName}(?:\\b|\\s|—|-|:|$)`, 'i').test(normalized);
  });
}

/** Resolves the published case-study path for a catalog product when a matching CMS project exists. */
export function getPublishedProductCase(product: ProductSpec, projects: {title: string}[]): string | undefined {
  const project = projects.find((p) => findProductForProject(p.title)?.slug === product.slug);
  return project ? `/work/${getCaseStudySlug(project)}` : undefined;
}

export function buildProductJsonLd(product: ProductSpec) {
  const sameAs = [product.website].filter((url): url is string => Boolean(url));
  return {
    '@context': 'https://schema.org', '@type': 'SoftwareApplication',
    '@id': normalizeSiteUrl(`/products/${product.slug}#software`),
    name: product.name, description: product.description,
    url: normalizeSiteUrl(`/products/${product.slug}`),
    ...(sameAs.length > 0 ? { sameAs } : {}),
    applicationCategory: 'BusinessApplication', operatingSystem: 'Web',
    featureList: product.workflows.map(w => w.title),
    image: normalizeSiteUrl(product.image),
    ...(product.demoEvidence ? {screenshot: normalizeSiteUrl(product.demoEvidence.image.src)} : {}),
    provider: {'@type': 'Organization', name: 'Factual Technologies', url: normalizeSiteUrl('/')},
  };
}
