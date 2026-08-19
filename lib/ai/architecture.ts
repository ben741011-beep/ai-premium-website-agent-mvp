import type {
  ProductInput,
  ResearchResult,
  StrategyResult,
} from "./types";

export type ArchitectureResult = {
  layout: string[];
  emphasis: string;
  trustPattern: string;
  conversionPattern: string;
};

export function buildArchitecture(
  input: ProductInput,
  research: ResearchResult,
  strategy: StrategyResult
): ArchitectureResult {
  /*
   * Business Model
   *
   * product_sales
   * service_lead
   * brand_promotion
   */

  const businessModel =
    input.businessModel ?? "brand_promotion";

  /*
   * ----------------------------------------
   * PRODUCT SALES
   * ----------------------------------------
   */

  if (businessModel === "product_sales") {
    return {
      layout: [
        "Hero",
        "Problem",
        "Transformation",
        "Benefits",
        "Features",
        "What's Included",
        "How It Works",
        "Proof",
        "Pricing",
        "FAQ",
        "Final CTA",
      ],

      emphasis:
        strategy.persuasionMode === "trust"
          ? "trust"
          : strategy.persuasionMode === "efficiency"
            ? "mechanism"
            : "product",

      trustPattern:
        strategy.trustLevel === "very_high"
          ? "proof-first"
          : strategy.trustLevel === "high"
            ? "proof-supported"
            : "light-proof",

      conversionPattern: "purchase",
    };
  }

  /*
   * ----------------------------------------
   * SERVICE LEAD
   * ----------------------------------------
   */

  if (businessModel === "service_lead") {
    return {
      layout: [
        "Hero",
        "Problem",
        "Transformation",
        "Services",
        "Portfolio",
        "Why Us",
        "Process",
        "Proof",
        "FAQ",
        "Contact / Booking",
        "Final CTA",
      ],

      emphasis:
        strategy.persuasionMode === "trust"
          ? "trust"
          : strategy.persuasionMode === "efficiency"
            ? "expertise"
            : "expertise",

      trustPattern:
        strategy.trustLevel === "very_high"
          ? "proof-first"
          : strategy.trustLevel === "high"
            ? "proof-supported"
            : "trust-building",

      conversionPattern:
        strategy.ctaMode === "booking"
          ? "book"
          : "lead",
    };
  }

  /*
   * ----------------------------------------
   * BRAND PROMOTION
   * ----------------------------------------
   */

  if (businessModel === "brand_promotion") {
    return {
      layout: [
        "Hero",
        "Trust",
        "About",
        "Services",
        "Doctor / Team",
        "Why Us",
        "Process",
        "Testimonials",
        "FAQ",
        "Location",
        "Contact / Booking",
        "Final CTA",
      ],

      emphasis:
        strategy.persuasionMode === "trust"
          ? "trust"
          : "authority",

      trustPattern:
        strategy.trustLevel === "very_high"
          ? "proof-first"
          : strategy.trustLevel === "high"
            ? "proof-supported"
            : "trust-building",

      conversionPattern:
        strategy.ctaMode === "booking"
          ? "book"
          : "contact",
    };
  }

  /*
   * ----------------------------------------
   * FALLBACK
   * ----------------------------------------
   */

  return {
    layout: [
      "Hero",
      "Problem",
      "Transformation",
      "Benefits",
      "Features",
      "How It Works",
      "Proof",
      "FAQ",
      "Final CTA",
    ],

    emphasis: "outcome",

    trustPattern: "light-proof",

    conversionPattern:
      strategy.ctaMode === "booking"
        ? "book"
        : strategy.ctaMode === "subscription"
          ? "subscribe"
          : strategy.ctaMode === "trial"
            ? "trial"
            : strategy.ctaMode === "learning"
              ? "learn"
              : "contact",
  };
}

export default buildArchitecture;
