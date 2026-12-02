import { slugifyText } from "@/lib/articles-shared";
import { services as defaultServices } from "@/lib/data";
import { ProjectContent } from "@/lib/site-defaults";

export interface ServicePillarSpec {
  slug: string;
  title: string;
  shortName: string;
  seoTitle: string;
  seoDescription: string;
  keywords: string[];
  heroSummary: string;
  outcomes: string[];
  architectureHighlights: Array<{ title: string; detail: string }>;
  deliverables: string[];
  complianceStandards: string[];
  relatedCaseStudySlugs: string[];
  relatedArticleSlugs: string[];
  faqs: Array<{ q: string; a: string }>;
  deliverySteps?: Array<{ title: string; detail: string }>;
}

export const DEVELOPMENT_SERVICE_SLUGS = ["website-development", "custom-software-development", "saas-development"] as const;

export const SERVICE_PILLARS: readonly ServicePillarSpec[] = [
  {
    slug: "website-development",
    title: "Website Development",
    shortName: "Website Development",
    seoTitle: "Website Development Company in Gujarat, India",
    seoDescription: "Factual Technologies builds business websites, ecommerce experiences and customer portals from Kutch, Gujarat. Discuss your content, integrations and launch scope.",
    keywords: ["website development", "web development company Gujarat", "business website development", "customer portal development"],
    heroSummary: "We design and develop websites for businesses that need a clear online presence, enquiries, online sales, or a customer portal. Based in Kutch, Gujarat, India, Factual Technologies brings the website, content workflow, integrations, and launch checks into one agreed scope.",
    outcomes: ["A website structured around the information your customers need", "Responsive pages that work across mobile, tablet, and desktop", "Source code and handover documentation for your business"],
    architectureHighlights: [
      { title: "Business and service websites", detail: "Present your services, work, company details and contact options with a manageable content structure. Page titles, crawlable links, canonical URLs and a sitemap are part of the implementation." },
      { title: "Ecommerce and customer portals", detail: "Connect product information, ordering, customer accounts and operational systems. We define payment, account permissions and integration requirements before choosing the architecture." },
      { title: "Performance and maintainability", detail: "Use server-rendered content where appropriate, appropriately sized images and accessible forms. Review mobile usability, loading behaviour and content ownership before launch." },
    ],
    deliverables: ["Page and navigation plan", "Responsive website implementation", "CMS or content editing workflow when required", "Enquiry forms and agreed integrations", "Technical SEO setup and launch checks", "Repository access and handover documentation"],
    complianceStandards: [],
    relatedCaseStudySlugs: ["restroone-restaurant-pos-qr-ordering-kitchen-display-saas", "jewelflows-cloud-erp-pos-for-retail-jewellers"],
    relatedArticleSlugs: [],
    deliverySteps: [
      { title: "Agree the website scope", detail: "Identify the audience, pages, content, forms and integrations. Confirm who supplies copy, photography, product data and approvals." },
      { title: "Design and build", detail: "Review the navigation and page layouts, implement the site, and test the agreed enquiry or purchase flows." },
      { title: "Launch and hand over", detail: "Check redirects, indexing settings, forms and mobile layouts. Agree hosting responsibilities, support and future content updates." },
    ],
    faqs: [
      { q: "How much does a business website cost?", a: "The estimate depends on page count, design requirements, content preparation, CMS features and integrations. Send your requirements or an existing website for review; we agree the scope and price before development. Hosting, domains and third-party services are discussed separately." },
      { q: "Can you redesign an existing website without losing its important URLs?", a: "Yes. We review the current pages and URL structure, identify content to retain, and plan redirects for URLs that change. Existing Search Console data helps guide the migration; no redesign can guarantee unchanged rankings." },
      { q: "Will we be able to update website content?", a: "If content editing is part of the scope, we provide an agreed CMS workflow and handover guidance. We decide which sections your team needs to maintain during discovery." },
      { q: "Do you work with businesses outside Kutch and Gujarat?", a: "Yes. Factual Technologies is based in Kutch, Gujarat, India and works remotely with businesses in India and internationally. Share your location, communication needs and project scope through our contact page." },
    ],
  },
  {
    slug: "custom-software-development",
    title: "Custom Software Development",
    shortName: "Custom Software",
    seoTitle: "Custom Software Development Company in India",
    seoDescription: "Build custom ERP, CRM, business applications and API integrations with Factual Technologies in Kutch, Gujarat. Scope workflows, permissions and data migration.",
    keywords: ["custom software development", "ERP development", "CRM development", "business software development India"],
    heroSummary: "When spreadsheets or disconnected tools no longer fit your operations, we build custom software around your workflows. Factual Technologies develops business applications, ERP modules, customer portals and integrations from Kutch, Gujarat, with clear boundaries for data, permissions and delivery.",
    outcomes: ["Software scoped around your actual business processes", "Connected workflows with defined permissions and data ownership", "Documented source code and an agreed rollout and support plan"],
    architectureHighlights: [
      { title: "ERP and operational workflows", detail: "Define inventory, sales, purchasing, finance or dispatch modules around your organisation's process. Agree reports, exceptions and approval steps with the people who will use the system." },
      { title: "CRM, dashboards and portals", detail: "Bring customer records, team tasks and business reporting into a focused application with appropriate access for staff, customers and administrators." },
      { title: "Integrations and modernisation", detail: "Connect existing systems through APIs, migrate agreed data, or replace one module at a time. Identify reconciliation checks and rollback requirements before a production cutover." },
    ],
    deliverables: ["Workflow and requirements specification", "Application, database and API implementation", "Role and permission design", "Agreed reports and data migration tooling", "Testing and staged rollout plan", "Source code, technical documentation and handover"],
    complianceStandards: [],
    relatedCaseStudySlugs: ["jewelflows-cloud-erp-pos-for-retail-jewellers", "sancharone-multi-branch-road-freight-erp-tms", "restroone-restaurant-pos-qr-ordering-kitchen-display-saas"],
    relatedArticleSlugs: [],
    deliverySteps: [
      { title: "Map the process", detail: "Review current tools, user roles, data, exceptions and reporting needs. Choose the first useful release rather than trying to automate every process at once." },
      { title: "Build and review in stages", detail: "Develop agreed modules, review working software with users and test integrations and permissions against realistic scenarios." },
      { title: "Migrate and operate", detail: "Validate the agreed migration, prepare users, deploy through a staged rollout and document maintenance and support responsibilities." },
    ],
    faqs: [
      { q: "Should we buy existing software or build a custom system?", a: "Existing software is often the better fit when it covers the workflow well. Custom development is worth evaluating when essential processes, integrations or access requirements cannot be met economically by existing tools. Discovery compares these options before committing to a build." },
      { q: "Can you build an ERP for our specific industry?", a: "We can scope an ERP around your modules, user roles and reporting requirements. Our published work includes jewellery retail, freight operations and restaurant workflows. The project starts with your process, data and integration needs." },
      { q: "Can you migrate data from our existing system?", a: "Data migration can be included after reviewing available exports or APIs, data quality, mapping rules and reconciliation needs. We agree what will be migrated and how it will be checked before rollout." },
      { q: "Who owns the custom software and how are costs estimated?", a: "Source ownership, repository access, milestones and handover are defined in the project agreement. The estimate depends on workflow complexity, modules, integrations, migration and support scope; we provide a scoped proposal after reviewing these requirements." },
    ],
  },
  {
    slug: "saas-development",
    title: "SaaS Development",
    shortName: "SaaS Development",
    seoTitle: "SaaS Development Company — MVPs & Multi-Tenant Software",
    seoDescription: "Factual Technologies develops SaaS MVPs and multi-tenant applications with onboarding, permissions, subscription workflows and integrations. Based in Gujarat, India.",
    keywords: ["SaaS development company", "SaaS MVP development", "multi tenant application development", "SaaS development India"],
    heroSummary: "We help founders and businesses turn a defined product workflow into a SaaS application. From Kutch, Gujarat, India, Factual Technologies scopes and builds MVPs, multi-tenant business software, onboarding, account permissions and subscription workflows around the first release your customers need.",
    outcomes: ["An MVP focused on a defined customer problem and release scope", "Tenant and permission boundaries designed before customer onboarding", "An application your team can extend with documented code and operational guidance"],
    architectureHighlights: [
      { title: "A practical first release", detail: "Define the target users, core workflow and validation criteria. Keep speculative features out of the MVP and make room for feedback from early customers." },
      { title: "Multi-tenant application design", detail: "Choose how tenant records, staff roles and customer access are separated. Test account boundaries, exports and administrative workflows as part of the implementation." },
      { title: "Subscriptions and operations", detail: "Design plan limits, billing-provider integrations and subscription lifecycle events where required. Agree deployment, backups, monitoring and support responsibilities before launch." },
    ],
    deliverables: ["MVP requirements and release milestones", "Web application, database and APIs", "Tenant onboarding and role-based access", "Subscription or payment integration when required", "Agreed application tests and deployment workflow", "Product handover and operating documentation"],
    complianceStandards: [],
    relatedCaseStudySlugs: ["jewelflows-cloud-erp-pos-for-retail-jewellers", "restroone-restaurant-pos-qr-ordering-kitchen-display-saas", "sancharone-multi-branch-road-freight-erp-tms"],
    relatedArticleSlugs: [],
    deliverySteps: [
      { title: "Define the MVP", detail: "Identify the customer, core problem, first workflows, integrations and evidence needed to evaluate the release. Agree scope before estimating milestones." },
      { title: "Build the product foundations", detail: "Implement the core application, tenant boundaries, onboarding and agreed subscriptions. Review working increments and test the critical user journeys." },
      { title: "Pilot and improve", detail: "Prepare deployment and support, onboard an agreed pilot group and use observed customer feedback to prioritise the next release." },
    ],
    faqs: [
      { q: "How long does it take to build a SaaS MVP?", a: "There is no single timeline for every MVP. Scope, integrations, design readiness, billing requirements and data migration affect the work. We agree release milestones after identifying the smallest useful product and its acceptance criteria." },
      { q: "Can you add subscriptions and payment processing?", a: "Yes, subscription and payment-provider integration can be part of the scope. We define plan limits, invoices, renewals, cancellations and webhook handling according to the chosen provider. Provider fees and eligibility are separate from development work." },
      { q: "How do you approach tenant data isolation?", a: "We choose a tenant model based on the application's requirements and enforce access on the server. Tests should cover cross-tenant access, user roles and administrative actions; backups and operational procedures are part of the deployment discussion." },
      { q: "Can you improve an existing SaaS application?", a: "Yes. We first review the codebase, deployment setup, important user journeys and current constraints, then propose a focused scope such as onboarding, integrations, performance or a new module. Access and responsibilities are agreed before work begins." },
    ],
  },
  {
    slug: "digital-product-engineering",
    title: "Digital Product Engineering",
    shortName: "Product Engineering",
    seoTitle: "Digital Product Engineering — Next.js, TypeScript & Mobile Platforms",
    seoDescription:
      "Senior full-stack TypeScript, Next.js, GraphQL, and React Native engineering pods building fast customer portals, decoupled retail platforms, and offline-first mobile software.",
    keywords: [
      "Digital Product Engineering",
      "Next.js TypeScript Agency",
      "Enterprise Client Portal Engineering",
      "Headless Commerce Re-Platforming",
      "Offline-First React Native Development",
      "Legacy Software Modernization",
    ],
    heroSummary:
      "We partner directly with product and engineering leaders to design, build, and modernize customer portals, transactional web platforms, and field-ready mobile apps inside your existing GitHub or GitLab workflows.",
    outcomes: [
      "Clean, strongly typed TypeScript codebases built directly in your repositories",
      "Automated integration suites and staging previews shipping every Friday",
      "Full source ownership, clear documentation, and runbooks handed directly to your team",
    ],
    architectureHighlights: [
      {
        title: "Modular Web Portals & GraphQL/REST APIs",
        detail:
          "Replace slow monolithic dashboards with server-rendered Next.js portals, role-scoped APIs, and predictable PostgreSQL or Redis caching strategies.",
      },
      {
        title: "Decoupled Checkout & High-Throughput Services",
        detail:
          "Extract fragile catalog, inventory, and pricing paths out of legacy monoliths into containerized Node.js and FastAPI services without downtime.",
      },
      {
        title: "Offline-First React Native Field Clients",
        detail:
          "Engineer local mutation outboxes, idempotent API replay keys, and deterministic conflict resolution so field teams keep moving offline.",
      },
    ],
    deliverables: [
      ...defaultServices[0].capabilities,
      "Automated end-to-end verification and Core Web Vitals profiling",
      "Developer onboarding documentation and zero-lock-in code handover",
    ],
    complianceStandards: ["SOC2 Type II", "OWASP ASVS", "WCAG AA Accessibility"],
    relatedCaseStudySlugs: [
      "institutional-portfolio-reporting-portal",
      "field-operations-dispatch-app",
      "headless-retail-checkout-re-platform",
    ],
    relatedArticleSlugs: ["offline-first-mobile-sync-conflict-resolution"],
    faqs: [
      {
        q: "Can you modernize part of our legacy application without a full rewrite?",
        a: "Yes. We routinely decouple highest-pain modules—such as customer reporting portals, authentication boundaries, or checkout APIs—behind clean service contracts so production traffic migrates safely in increments.",
      },
      {
        q: "How do your product engineers collaborate with internal designers and PMs?",
        a: "We work directly in your Linear or Jira boards, Slack channels, and Figma review cycles, shipping live staging URLs weekly for real product inspection.",
      },
    ],
  },
  {
    slug: "ai-systems-automation",
    title: "AI Systems & Automation",
    shortName: "AI Systems & RAG",
    seoTitle: "Enterprise AI Systems, Production RAG & Workflow Automation",
    seoDescription:
      "Build production internal AI search, permission-scoped RAG pipelines, document triage queues, and automated evaluation harnesses grounded in primary records.",
    keywords: [
      "Enterprise AI Engineering",
      "Permission-Scoped RAG Systems",
      "Production AI Search Consulting",
      "Clinical & Regulatory AI Pipelines",
      "LLM Evaluation Harness CI/CD",
      "FastAPI PyTorch AI Engineering",
    ],
    heroSummary:
      "We engineer internal AI search, regulatory citation pipelines, and triage queues where document ACLs, structured extraction schemas, and automated prompt evaluation suites protect accuracy in production.",
    outcomes: [
      "Permission-scoped retrieval enforcing user ACLs prior to vector similarity ranking",
      "Primary-source citations verified against indexed archival chunk records",
      "Deterministic CI evaluation suites catching regressions on every prompt or model update",
    ],
    architectureHighlights: [
      {
        title: "ACL-First Document Retrieval & Hybrid Indexing",
        detail:
          "Combine dense embeddings with BM25 lexical matching and strict tenant/role metadata filters so confidential records never enter unauthorized prompts.",
      },
      {
        title: "Cited Extraction & Structured Triage Queues",
        detail:
          "Pair PyTorch and FastAPI inference workers with human-in-the-loop review queues attaching bounding metadata, source filing links, and audit trails.",
      },
      {
        title: "Automated Evaluation Suites & Latency Budgets",
        detail:
          "Every model route ships with repeatable precision/recall checks, hallucination guards, and cost/latency telemetry before deployment.",
      },
    ],
    deliverables: [
      ...defaultServices[1].capabilities,
      "Primary-source citation pipeline linking claims directly to primary records",
      "Versioned golden dataset evaluation harness running in CI/CD",
    ],
    complianceStandards: ["HIPAA Cloud Controls", "SOC2 Type II", "GDPR Data Residency"],
    relatedCaseStudySlugs: [
      "regulatory-technical-knowledge-search",
      "clinical-pathology-triage-queue",
    ],
    relatedArticleSlugs: [
      "permission-scoped-rag-architecture-compliance",
      "soc2-hipaa-terraform-ci-guardrails",
    ],
    faqs: [
      {
        q: "How do you prevent enterprise RAG search from surfacing unauthorized documents?",
        a: "Every indexed chunk carries tenant and role ACL permissions filtered before similarity ranking executes, then re-verified against live caller permissions when citations resolve.",
      },
      {
        q: "Do we get locked into a single model vendor?",
        a: "No. We abstract model routing behind clean TypeScript or FastAPI interfaces with portable evaluation harnesses so you can switch open-weight, OpenAI, Anthropic, or Vertex endpoints without rewriting workflows.",
      },
    ],
  },
  {
    slug: "cloud-infrastructure-data",
    title: "Cloud Infrastructure & Data",
    shortName: "Cloud & Data",
    seoTitle: "Multi-Cloud Infrastructure, Kafka & Zero-Downtime Data Engineering",
    seoDescription:
      "Senior cloud architects delivering zero-downtime AWS and GCP migrations, partitioned Kafka pipelines, Kubernetes clusters, Terraform IaC, and SOC2/HIPAA guardrails.",
    keywords: [
      "Multi-Cloud Architecture Consulting",
      "AWS GCP Migration Engineers",
      "Kafka Event Ingestion Pipeline",
      "Kubernetes & Terraform IaC",
      "PostgreSQL Database Migration",
      "SOC2 HIPAA Cloud Architecture",
    ],
    heroSummary:
      "We migrate mission-critical workloads across AWS and GCP, replace brittle nightly batch scripts with partitioned streaming pipelines, and codify reproducible Terraform infrastructure with full observability.",
    outcomes: [
      "Zero-downtime database and streaming cutovers verified by continuous shadow parity checks",
      "Reproducible Terraform and Kubernetes manifests living in your Git repositories",
      "Automated alerting thresholds, structured audit trails, and tested rollback playbooks",
    ],
    architectureHighlights: [
      {
        title: "Partitioned Kafka & Event-Driven Ingestion",
        detail:
          "Transition fragile cron batch jobs to idempotent Kafka consumers, deterministic settlement ordering, and dead-letter topic recovery.",
      },
      {
        title: "Multi-Region AWS & GCP Infrastructure as Code",
        detail:
          "Provision Kubernetes workloads, isolated VPC subnets, least-privilege IAM roles, and automated GitHub Actions deployments cleanly with Terraform.",
      },
      {
        title: "Operations-First Monitoring & Audit Controls",
        detail:
          "Bake structured logging, Datadog/Grafana SLO dashboards, and SOC2/HIPAA compliance policies into CI pipelines from day one.",
      },
    ],
    deliverables: [
      ...defaultServices[2].capabilities,
      "Zero-downtime schema migration & dual-write reconciliation tooling",
      "Datadog/Grafana SLO monitoring dashboards and incident runbooks",
    ],
    complianceStandards: ["SOC2 Type II", "ISO 27001", "HIPAA", "GDPR"],
    relatedCaseStudySlugs: [
      "multi-cloud-event-ingestion-pipeline",
      "clinical-pathology-triage-queue",
    ],
    relatedArticleSlugs: [
      "zero-downtime-kafka-postgres-multi-cloud-migration",
      "soc2-hipaa-terraform-ci-guardrails",
    ],
    faqs: [
      {
        q: "How do you migrate active production databases without dropping transactions or settlement windows?",
        a: "We pair change-data-capture or dual-write pipelines with shadow parity validation checks and idempotent consumer keys before shifting traffic in small reversible increments.",
      },
      {
        q: "Will our internal SRE or platform team be able to manage the Terraform modules afterwards?",
        a: "Yes. We write straightforward, documented Terraform modules using your existing state backend and CI workflows—never opaque proprietary wrappers.",
      },
    ],
  },
];

export interface CaseStudyArchitectureDetail {
  slug: string;
  challenge: string;
  solutionArchitecture: string[];
  outcomes: string[];
  pillarSlug: string;
  timelineLabel: string;
}

const ARCHITECTURAL_DETAILS_BY_SLUG: Record<string, CaseStudyArchitectureDetail> = {
  "regulatory-technical-knowledge-search": {
    slug: "regulatory-technical-knowledge-search",
    challenge:
      "Analysts had to cross-reference thousands of technical specifications and regulatory compliance filings manually, while earlier prototype LLM tools lacked permission filtering and invented unverified clause citations.",
    solutionArchitecture: [
      "Built an ingestion pipeline indexing normalized document chunks, section headings, revision timestamps, and role ACL metadata in vector + relational storage.",
      "Implemented FastAPI retrieval APIs enforcing caller group permissions prior to dense + lexical hybrid ranking.",
      "Added deterministic answer validation requiring every generated sentence to map directly to primary source chunk identifiers.",
      "Established CI evaluation suites testing retrieval precision and citation integrity across every prompt or schema modification.",
    ],
    outcomes: [
      "Verifiable click-through citations linking directly to source filings",
      "Zero unauthorized document exposure across multi-team roles",
      "Repeatable regression eval suite integrated into repository CI",
    ],
    pillarSlug: "ai-systems-automation",
    timelineLabel: "8-week embedded build",
  },
  "institutional-portfolio-reporting-portal": {
    slug: "institutional-portfolio-reporting-portal",
    challenge:
      "Institutional stakeholders relied on an aging manual export tool that suffered slow quarterly statement rendering and inconsistent permission checks across fund holdings breakdowns.",
    solutionArchitecture: [
      "Engineered a TypeScript and Next.js client reporting portal backed by cleanly typed GraphQL resolvers.",
      "Structured holdings aggregations and statement exports with strict tenant isolation and role-based audit logging.",
      "Added automated integration tests covering quarterly portfolio rollups and PDF statement generation pipelines.",
    ],
    outcomes: [
      "Unified TypeScript web portal replacing manual legacy exports",
      "Automated quarterly statement workflows with consistent audit checks",
      "Maintainable GraphQL API schemas handed over with full test coverage",
    ],
    pillarSlug: "digital-product-engineering",
    timelineLabel: "10-week modernization sprint",
  },
  "multi-cloud-event-ingestion-pipeline": {
    slug: "multi-cloud-event-ingestion-pipeline",
    challenge:
      "Nightly batch ingestion across financial settlement feeds struggled with volume spikes and single-cloud failure modes, risking delayed daily settlement completion.",
    solutionArchitecture: [
      "Designed partitioned Apache Kafka ingestion topics keyed deterministically per settlement entity.",
      "Deployed Kubernetes worker services spanning AWS and GCP infrastructure managed end-to-end via Terraform modules.",
      "Built shadow parity validators and idempotent upsert keys so cutover verification confirmed 100% balance match before retiring legacy batch cron jobs.",
    ],
    outcomes: [
      "Continuous multi-region AWS and GCP event ingestion",
      "Zero dropped or duplicated settlement windows across live cutover",
      "Full Terraform IaC and Grafana observability runbooks transferred internally",
    ],
    pillarSlug: "cloud-infrastructure-data",
    timelineLabel: "12-week cross-cloud migration",
  },
  "field-operations-dispatch-app": {
    slug: "field-operations-dispatch-app",
    challenge:
      "Field technicians regularly lost mobile connectivity inside equipment facilities, causing lost inspection checklists and synchronization conflicts when schedules changed mid-route.",
    solutionArchitecture: [
      "Authored an offline-first React Native client backed by a durable FIFO local command queue and TypeScript domain state machines.",
      "Implemented idempotent server sync endpoints with field-level merge precedence between dispatcher updates and technician job completions.",
      "Separated background media uploads from critical schedule status updates to maintain fast responsiveness on weak uplinks.",
    ],
    outcomes: [
      "Reliable offline job execution and inspection capture",
      "Predictable automatic reconciliation when connectivity resumes",
      "Clean TypeScript client architecture aligned with internal backend APIs",
    ],
    pillarSlug: "digital-product-engineering",
    timelineLabel: "9-week mobile delivery",
  },
  "clinical-pathology-triage-queue": {
    slug: "clinical-pathology-triage-queue",
    challenge:
      "Clinical laboratories lacked automated prioritization across incoming pathology workloads, requiring specialists to review high-urgency files sequentially without attached imaging context.",
    solutionArchitecture: [
      "Built a PyTorch inference pipeline and FastAPI triage queue routing incoming reports inside HIPAA-aligned cloud subnets.",
      "Attached structured imaging metadata and traceable scoring evidence directly inside the specialist review workbench.",
      "Encoded least-privilege IAM boundaries, KMS encryption, and immutable access logging in Terraform infrastructure.",
    ],
    outcomes: [
      "Prioritized review ordering highlighting urgent pathology cases immediately",
      "Contextual imaging metadata surfaced in one clinical workspace",
      "HIPAA-aligned access audit logs and isolated VPC deployment",
    ],
    pillarSlug: "ai-systems-automation",
    timelineLabel: "10-week regulated AI build",
  },
  "headless-retail-checkout-re-platform": {
    slug: "headless-retail-checkout-re-platform",
    challenge:
      "Peak promotional traffic saturated a tightly coupled monolithic store, making independent scaling of catalog reads and payment checkout workflows fragile.",
    solutionArchitecture: [
      "Decoupled high-throughput product catalog and inventory reads onto Redis-cached Node.js microservices behind clean REST boundaries.",
      "Delivered a containerized Next.js storefront and isolated checkout flow able to scale independently during seasonal peaks.",
      "Verified parity and latency under simulated checkout load in staging prior to progressive traffic shift.",
    ],
    outcomes: [
      "Independent horizontal scaling across catalog, inventory, and checkout",
      "Containerized Node.js, Redis, and Next.js deployment topology",
      "Staged zero-downtime transition off monolithic checkout coupling",
    ],
    pillarSlug: "digital-product-engineering",
    timelineLabel: "10-week re-platform",
  },
};

/** Finds a Service Pillar cleanly by slug. */
export function getServicePillarBySlug(slug: string): ServicePillarSpec | undefined {
  return SERVICE_PILLARS.find((p) => p.slug === slug);
}

/** Resolves a service card title cleanly to its dedicated pillar page path. */
export function getServicePillarHref(serviceTitle: string): string {
  const lower = (serviceTitle || "").toLowerCase();
  if (lower.includes("ai") || lower.includes("automation")) {
    return "/services/ai-systems-automation";
  }
  if (lower.includes("cloud") || lower.includes("data") || lower.includes("infra")) {
    return "/services/cloud-infrastructure-data";
  }
  return "/services/digital-product-engineering";
}

/** Deterministic slug for any portfolio case study item. */
export function getCaseStudySlug(project: Pick<ProjectContent, "title">): string {
  return slugifyText(project.title);
}

/** Returns architectural breakdown metadata for any seeded or CMS-created case study. */
export function getCaseStudyDetail(project: ProjectContent): CaseStudyArchitectureDetail {
  const slug = getCaseStudySlug(project);
  const exact = ARCHITECTURAL_DETAILS_BY_SLUG[slug];
  if (exact) return exact;

  const fallbackPillar =
    project.category === "ai"
      ? "ai-systems-automation"
      : project.category === "cloud"
      ? "cloud-infrastructure-data"
      : "digital-product-engineering";

  return {
    slug,
    challenge: project.description,
    solutionArchitecture: [
      `Architected inside the client's existing repositories using ${project.tags.slice(0, 4).join(", ") || "modular production components"}.`,
      "Structured automated test suites, staging parity checks, and clean observability from early sprints.",
      "Delivered comprehensive documentation and direct team handover with zero proprietary runtime lock-in.",
    ],
    outcomes: [
      project.metrics || "Verified production release",
      "100% client-owned code and infrastructure configuration",
    ],
    pillarSlug: fallbackPillar,
    timelineLabel: "Embedded production engagement",
  };
}
