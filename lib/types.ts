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
  };

  benefits: {
    title: string;
    description: string;
  }[];

  features: {
    title: string;
    description: string;
  }[];

  socialProof: string[];

  pricing: {
    label: string;
    price: string;
    description: string;
    cta: string;
  };

  faq: {
    question: string;
    answer: string;
  }[];

  finalCta: {
    title: string;
    description: string;
    cta: string;
  };
};
