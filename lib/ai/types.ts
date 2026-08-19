export type BusinessModel =
  | "product_sales"
  | "service_lead"
  | "brand_promotion";

export type ConversionGoal =
  | "purchase"
  | "booking"
  | "lead"
  | "contact"
  | "visit";

export type ProductInput = {
  productName: string;
  description: string;
  audience: string;

  productPreview?: {
    title: string;
    audioUrl?: string;
    sheetUrl?: string;
  }[];

  price?: string;
  category?: string;

  features?: string | string[];
  benefits?: string | string[];

  proof?: string;
  tone?: string;
  goal?: string;

  /*
   * Customer conversion URL
   *
   * Product Sales:
   *   checkout / product page
   *
   * Service Lead:
   *   booking / inquiry page
   *
   * Brand Promotion:
   *   contact / booking / LINE / form
   */
  ctaUrl?: string;
  inquiryUrl?: string;

  businessModel: BusinessModel;
  conversionGoal: ConversionGoal;
};

export type ResearchResult = {
  audience: string;
  category: string;

  positioning: string;

  painPoints: string[];
  desires: string[];
  objections: string[];
  buyingTriggers: string[];

  competitiveAngle: string;
};

export type StrategyResult = {
  positioning: string;
  promise: string;
  mechanism: string;
  differentiation: string;

  audience: string;
  coreProblem: string;
  desiredOutcome: string;

  proofStrategy: string;
  objectionStrategy: string;

  conversionStrategy: string[];
  funnel: string[];

  heroMode?:
    | "outcome"
    | "pain_to_outcome"
    | "mechanism"
    | "trust"
    | "problem_first"
    | "product_first"
    | "value_first"
    | "result_first";

  benefitMode:
    | "transformation"
    | "problem_solution"
    | "feature_outcome"
    | "lifestyle";

  ctaMode:
    | "purchase"
    | "booking"
    | "learning"
    | "subscription"
    | "trial";

  trustLevel:
    | "low"
    | "medium"
    | "high"
    | "very_high";

  priceSensitivity:
    | "low"
    | "medium"
    | "high";

  productType:
    | "education"
    | "saas"
    | "professional_service"
    | "ecommerce"
    | "digital_product"
    | "custom_service"
    | "unknown";

  persuasionMode:
    | "transformation"
    | "efficiency"
    | "trust"
    | "convenience"
    | "aspiration"
    | "value";
};

export type WebsiteSection =
  | "Hero"
  | "Problem"
  | "Transformation"
  | "Benefits"
  | "Features"
  | "Product Preview"
  | "Audio Preview"
  | "What's Included"
  | "How It Works"
  | "Services"
  | "Portfolio"
  | "Process"
  | "Why Us"
  | "Team"
  | "Testimonials"
  | "Trust"
  | "Clinic Introduction"
  | "Environment"
  | "Location"
  | "Pricing"
  | "Proof"
  | "FAQ"
  | "Final CTA";

export type WebsiteBlueprint = {
  sections: WebsiteSection[];

  heroGoal: string;
  problemGoal: string;
  transformationGoal: string;

  benefitGoal: string;
  featureGoal: string;
  mechanismGoal: string;

  trustGoal: string;
  objectionGoal: string;
  ctaGoal: string;
};

export interface ProductTrack {
  id: string;
  title: string;
  description?: string;
  difficulty?: string;
  duration?: string;
  previewAudioUrl?: string;
}

export interface ProductIncludedItem {
  title: string;
  description: string;
}

export interface CopyItem {
  title: string;
  description: string;
}

export interface FAQItem {
  question: string;
  answer: string;
}

export interface CopyResult {
  heroTitle: string;
  heroDescription: string;
  primaryCta: string;

  benefits: CopyItem[];
  features: CopyItem[];

  socialProof: string[];

  faq: FAQItem[];

  finalTitle: string;
  finalDescription: string;
  finalCta: string;
}

export type ProductPreviewItem = {
  title: string;
  description?: string;
  audioUrl?: string;
  sheetUrl?: string;
  previewImageUrl?: string;
};

export type ProductPreview = {
  title: string;
  description?: string;
  items: ProductPreviewItem[];
};

export type WebsiteSpec = {
  brand: {
    name: string;
    category: string;
  };

  theme: {
    style: string;
    background: string;
    foreground: string;
    accent: string;
  };

  hero: {
    eyebrow: string;
    title: string;
    description: string;
    cta: string;
    ctaUrl?: string;
  };

  productPreview?: ProductPreview;

  trackPricing?: {
    enabled: boolean;
    unitPrice: number;
    currency: string;
  };

  benefits: CopyItem[];

  features: CopyItem[];

  socialProof: string[];

  pricing: {
    label: string;
    price: string;
    description: string;
    cta: string;
    ctaUrl?: string;
  };

  faq: FAQItem[];

  finalCta: {
    title: string;
    description: string;
    cta: string;
    ctaUrl?: string;
  };

  secondaryPath?: {
    title: string;
    description: string;
    cta: string;
    ctaUrl?: string;
  };
};

export type LaunchAssetType =
  | "sales_page"
  | "service_page"
  | "brand_page"
  | "purchase_cta"
  | "booking_cta"
  | "contact_cta"
  | "lead_form"
  | "pricing"
  | "proof"
  | "faq"
  | "product_summary"
  | "service_summary"
  | "brand_summary";

export interface LaunchAsset {
  type: LaunchAssetType;
  title: string;
  description: string;
  cta?: string;
}

export type LaunchPackage = {
  businessModel: BusinessModel;

  conversionGoal: ConversionGoal;

  positioning: {
    headline: string;
    promise: string;
    audience: string;
    differentiation: string;
  };

  primaryOffer: {
    name: string;
    description: string;
    price: string;
    cta: string;
  };

  assets: LaunchAsset[];

  launchChecklist: string[];

  recommendedChannels: string[];

  nextActions: string[];
};

export type CopyEngineInput = {
  input: ProductInput;
  research?: ResearchResult;
  strategy?: StrategyResult;
  blueprint?: WebsiteBlueprint;
};

export type AgentRun = {
  input: ProductInput;

  research: ResearchResult;

  strategy: StrategyResult;

  blueprint: WebsiteBlueprint;

  copy: CopyResult;

  website: WebsiteSpec;

  architecture?: {
    layout: string[];
    emphasis: string;
    trustPattern: string;
    conversionPattern: string;
  };

  stageOutputs?: {
    customerInsights: {
      audience: string;
      painPoints: string[];
      desires: string[];
      objections: string[];
      buyingTriggers: string[];
      competitiveAngle: string;
    };
    positioningPromise: {
      positioning: string;
      promise: string;
      mechanism: string;
      differentiation: string;
    };
    copyBlocks: {
      heroTitle: string;
      heroDescription: string;
      benefits: CopyItem[];
      faq: FAQItem[];
    };
    websiteSpec: WebsiteSpec;
  };

  launchPackage?: LaunchPackage;
};

