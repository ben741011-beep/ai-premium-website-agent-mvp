import type {
  AgentRun,
  ProductInput,
  WebsiteSpec,
} from "./types";

import {
  classifyBusinessModel,
} from "./business-model";

import {
  researchProduct,
} from "./research";

import {
  buildStrategy,
} from "./strategy";

import {
  buildArchitecture,
} from "./architecture";

import {
  buildBlueprint,
} from "./blueprint";

import {
  writeCopy,
} from "./copy";

import {
  buildLaunchPackage,
} from "./launch-package";

import {
  SITE_CONFIG,
} from "../site-config";


export async function generateWebsite(
  input: ProductInput
): Promise<AgentRun> {

  /*
   * =========================================================
   * 1. BUSINESS MODEL
   * =========================================================
   */

  const businessModelResult =
    classifyBusinessModel(input);

  const businessModel =
    input.businessModel ||
    businessModelResult.businessModel;

  const conversionGoal =
    input.conversionGoal ||
    businessModelResult.conversionGoal;


  const classifiedInput: ProductInput = {
    ...input,

    businessModel,

    conversionGoal,
  };


  /*
   * =========================================================
   * 2. RESEARCH
   * =========================================================
   */

  const research =
    await researchProduct(
      classifiedInput
    );


  /*
   * =========================================================
   * 3. STRATEGY
   * =========================================================
   */

  const strategy =
    buildStrategy(
      classifiedInput,
      research
    );


  /*
   * =========================================================
   * 4. ARCHITECTURE
   * =========================================================
   */

  const architecture =
    buildArchitecture(
      classifiedInput,
      research,
      strategy
    );


  /*
   * =========================================================
   * 5. BLUEPRINT
   * =========================================================
   */

  const blueprint =
    buildBlueprint(
      classifiedInput,
      research,
      strategy
    );


  /*
   * =========================================================
   * 6. COPY
   * =========================================================
   */

  const copy =
    writeCopy({
      input: classifiedInput,
      research,
      strategy,
      blueprint,
    });


  /*
   * =========================================================
   * 7. WEBSITE
   * =========================================================
   */

  const benefitItems =
    copy.benefits.map(
      (item) => ({
        title: item.title,
        description: item.description,
      })
    );


  const featureItems =
    copy.features.map(
      (item) => ({
        title: item.title,
        description: item.description,
      })
    );

  const trackCount =
    classifiedInput.productPreview?.length || 0;

  const usePerTrackPricing =
    SITE_CONFIG.enablePerTrackPricing &&
    businessModel === "product_sales" &&
    trackCount > 1;


  const website: WebsiteSpec = {
    brand: {
      name:
        classifiedInput.productName,

      category:
        research.category ||
        classifiedInput.category ||
        "General",
    },


    theme: {
      style:
        classifiedInput.tone ||
        "Premium",

      background:
        "#f7f7f5",

      foreground:
        "#111111",

      accent:
        "#111111",
    },


    hero: {
      eyebrow:
        classifiedInput.category ||
        research.category ||
        "PREMIUM EXPERIENCE",
    
      title:
        copy.heroTitle,
    
      description:
        copy.heroDescription,
    
      cta:
        copy.primaryCta,
    
      ctaUrl:
        classifiedInput.ctaUrl || "",
    },

    productPreview:
      classifiedInput.productPreview?.length
        ? {
            title: "試聽",
            description: "購買前先聽聽看。",
            items:
              classifiedInput.productPreview.map(
                (item) => ({
                  title: item.title,
                  audioUrl: item.audioUrl,
                  sheetUrl: item.sheetUrl,
                })
              ),
          }
        : undefined,

    trackPricing:
      usePerTrackPricing
        ? {
            enabled: true,
            unitPrice:
              SITE_CONFIG.defaultTrackUnitPrice,
            currency:
              SITE_CONFIG.pricingCurrency,
          }
        : undefined,

    benefits:
      benefitItems,


    features:
      featureItems,


    socialProof:
      copy.socialProof,


    pricing: {
      label:
        usePerTrackPricing
          ? "Per Track"
          : businessModel ===
            "product_sales"
          ? "Price"
          : "Investment",

      price:
        usePerTrackPricing
          ? `${SITE_CONFIG.pricingCurrency}${SITE_CONFIG.defaultTrackUnitPrice} / 首`
          : classifiedInput.price ||
            "Contact us",

      description:
        usePerTrackPricing
          ? "可自由勾選想要的曲目，系統會依首數計算總金額。"
          : businessModel ===
            "product_sales"
          ? "立即取得產品，開始使用。"
          : "了解適合你的方案，開始下一步。",

      cta:
        copy.primaryCta,

      ctaUrl:
        classifiedInput.ctaUrl || "",
    },


    faq:
      copy.faq,

    finalCta: {
      title:
        copy.finalTitle,
    
      description:
        copy.finalDescription,
    
      cta:
        copy.finalCta,
    
      ctaUrl:
        classifiedInput.ctaUrl || "",
    },

    secondaryPath:
      businessModel ===
      "product_sales"
        ? {
            title: "想要客製化版本？",
            description:
              "如果你想指定曲目、調性或難度，可以先詢問客製化改編。",
            cta: "詢問客製化",
            ctaUrl:
              classifiedInput.inquiryUrl ||
              classifiedInput.ctaUrl ||
              "",
          }
        : {
            title: "需要更貼近你的方案？",
            description:
              "先告訴我們你的情境與需求，我們會提供更合適的建議。",
            cta: "先詢問需求",
            ctaUrl:
              classifiedInput.inquiryUrl ||
              classifiedInput.ctaUrl ||
              "",
          },
  };


  /*
   * =========================================================
   * 8. LAUNCH PACKAGE
   * =========================================================
   *
   * Website 不再是最終輸出。
   *
   * Launch Package 才是完整產品上市輸出。
   */

  const launchPackage =
    buildLaunchPackage(
      classifiedInput,
      research,
      strategy,
      architecture,
      blueprint,
      copy,
      website
    );


  /*
   * =========================================================
   * 9. AGENT RUN
   * =========================================================
   */

  return {
    input:
      classifiedInput,

    research,

    strategy,

    blueprint,

    copy,

    website,

    architecture,

    stageOutputs: {
      customerInsights: {
        audience: research.audience,
        painPoints: research.painPoints,
        desires: research.desires,
        objections: research.objections,
        buyingTriggers: research.buyingTriggers,
        competitiveAngle: research.competitiveAngle,
      },

      positioningPromise: {
        positioning: strategy.positioning,
        promise: strategy.promise,
        mechanism: strategy.mechanism,
        differentiation: strategy.differentiation,
      },

      copyBlocks: {
        heroTitle: copy.heroTitle,
        heroDescription: copy.heroDescription,
        benefits: copy.benefits,
        faq: copy.faq,
      },

      websiteSpec: website,
    },

    launchPackage,
  };
}
