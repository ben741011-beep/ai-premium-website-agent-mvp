import type {
  LaunchPackage,
  ProductInput,
  ResearchResult,
  StrategyResult,
  WebsiteBlueprint,
  CopyResult,
  WebsiteSpec,
} from "./types";

import type {
  ArchitectureResult,
} from "./architecture";

import {
  classifyBusinessModel,
} from "./business-model";


/**
 * 建立 AI Product Launch Package
 *
 * Launch Package 不只是網站，
 * 而是將：
 *
 * Business Model
 * Positioning
 * Offer
 * Website
 * Conversion Assets
 * Launch Checklist
 * Marketing Channels
 *
 * 組合成一個完整上市包。
 */
export function buildLaunchPackage(
  input: ProductInput,
  research: ResearchResult,
  strategy: StrategyResult,
  architecture: ArchitectureResult,
  blueprint: WebsiteBlueprint,
  copy: CopyResult,
  website: WebsiteSpec
): LaunchPackage {

  /*
   * ---------------------------------------------------------
   * 1. Business Model
   * ---------------------------------------------------------
   */

  const classification =
    classifyBusinessModel(input);

  const businessModel =
    input.businessModel ||
    classification.businessModel;

  const conversionGoal =
    input.conversionGoal ||
    classification.conversionGoal;


  /*
   * ---------------------------------------------------------
   * 2. Positioning
   * ---------------------------------------------------------
   */

  const positioning = {
    headline:
      strategy.positioning ||
      copy.heroTitle,

    promise:
      strategy.promise ||
      strategy.desiredOutcome ||
      copy.heroDescription,

    audience:
      strategy.audience ||
      research.audience ||
      input.audience,

    differentiation:
      strategy.differentiation ||
      research.competitiveAngle ||
      "建立清楚且容易理解的市場差異化。",
  };


  /*
   * ---------------------------------------------------------
   * 3. Primary Offer
   * ---------------------------------------------------------
   */

  let offerDescription =
    website.pricing.description;

  let offerPrice =
    input.price ||
    website.pricing.price;

  let offerCta =
    website.pricing.cta ||
    copy.primaryCta;


  /*
   * Product Sales
   *
   * 直接購買產品。
   */

  if (
    businessModel ===
    "product_sales"
  ) {
    offerDescription =
      input.description ||
      website.pricing.description;

    offerPrice =
      input.price ||
      website.pricing.price;

    offerCta =
      copy.primaryCta ||
      "立即購買";
  }


  /*
   * Service Lead
   *
   * 專業服務通常先諮詢 / 預約。
   */

  if (
    businessModel ===
    "service_lead"
  ) {
    offerDescription =
      strategy.desiredOutcome ||
      strategy.promise ||
      input.description;

    offerPrice =
      input.price ||
      "洽詢方案";

    offerCta =
      copy.primaryCta ||
      "立即諮詢";
  }


  /*
   * Brand Promotion
   *
   * 品牌型網站不假裝自己
   * 有固定商品價格。
   */

  if (
    businessModel ===
    "brand_promotion"
  ) {
    offerDescription =
      strategy.promise ||
      strategy.positioning ||
      input.description;

    offerPrice =
      input.price ||
      "歡迎洽詢";

    offerCta =
      copy.primaryCta ||
      "立即聯絡";
  }


  const primaryOffer = {
    name:
      input.productName,

    description:
      offerDescription,

    price:
      offerPrice,

    cta:
      offerCta,
  };


  /*
   * ---------------------------------------------------------
   * 4. Launch Assets
   * ---------------------------------------------------------
   *
   * 不同 Business Model
   * 產生不同的上市素材。
   */

  const assets = [];


  /*
   * PRODUCT SALES
   */

  if (
    businessModel ===
    "product_sales"
  ) {

    assets.push({
      type: "sales_page" as const,

      title:
        "產品銷售頁",

      description:
        "以產品價值、特色、成果與購買理由為核心的完整銷售頁。",

      cta:
        copy.primaryCta,
    });

    assets.push({
      type: "purchase_cta" as const,

      title:
        "購買 CTA",

      description:
        "將訪客導向直接購買產品。",

      cta:
        copy.primaryCta,
    });

    assets.push({
      type: "pricing" as const,

      title:
        "產品價格區塊",

      description:
        "清楚呈現產品價格與購買價值。",

      cta:
        copy.primaryCta,
    });

    assets.push({
      type: "product_summary" as const,

      title:
        "產品摘要",

      description:
        `${input.productName}：${input.description}`,
    });
  }


  /*
   * SERVICE LEAD
   */

  if (
    businessModel ===
    "service_lead"
  ) {

    assets.push({
      type: "service_page" as const,

      title:
        "服務介紹頁",

      description:
        "以服務價值、流程、專業能力與案例建立諮詢意願。",

      cta:
        copy.primaryCta,
    });

    assets.push({
      type: "booking_cta" as const,

      title:
        "預約 CTA",

      description:
        "將訪客導向預約或初步諮詢。",

      cta:
        copy.primaryCta,
    });

    assets.push({
      type: "lead_form" as const,

      title:
        "潛在客戶表單",

      description:
        "收集有意願客戶的基本需求與聯絡方式。",
    });

    assets.push({
      type: "service_summary" as const,

      title:
        "服務摘要",

      description:
        `${input.productName}：${input.description}`,
    });
  }


  /*
   * BRAND PROMOTION
   */

  if (
    businessModel ===
    "brand_promotion"
  ) {

    assets.push({
      type: "brand_page" as const,

      title:
        "品牌介紹頁",

      description:
        "建立品牌印象、專業信任與訪客認同。",

      cta:
        copy.primaryCta,
    });

    assets.push({
      type: "contact_cta" as const,

      title:
        "聯絡 CTA",

      description:
        "讓有需求的訪客快速聯絡品牌。",

      cta:
        copy.primaryCta,
    });

    assets.push({
      type: "brand_summary" as const,

      title:
        "品牌摘要",

      description:
        `${input.productName}：${input.description}`,
    });
  }


  /*
   * ---------------------------------------------------------
   * 5. 共用 Assets
   * ---------------------------------------------------------
   */

  assets.push({
    type: "proof" as const,

    title:
      "信任證明",

    description:
      strategy.proofStrategy ||
      "使用案例、成果、專業背景或客戶證明降低決策風險。",
  });


  assets.push({
    type: "faq" as const,

    title:
      "常見問題",

    description:
      strategy.objectionStrategy ||
      "處理訪客在購買、預約或聯絡前的主要疑慮。",
  });


  /*
   * ---------------------------------------------------------
   * 6. Launch Checklist
   * ---------------------------------------------------------
   */

  const launchChecklist: string[] = [
    "確認品牌名稱與基本資訊",
    "確認目標客群",
    "確認主要產品或服務",
    "確認核心價值主張",
    "確認主要 CTA",
    "確認價格或詢價方式",
    "補充真實案例與證明",
    "確認 FAQ",
    "確認手機版網站",
    "確認 CTA 可以正常操作",
  ];


  if (
    businessModel ===
    "product_sales"
  ) {
    launchChecklist.push(
      "確認付款流程",
      "確認商品交付方式",
      "確認購買成功頁",
      "確認退款與售後資訊"
    );
  }


  if (
    businessModel ===
    "service_lead"
  ) {
    launchChecklist.push(
      "確認預約流程",
      "確認詢問表單",
      "確認聯絡方式",
      "確認潛在客戶通知流程"
    );
  }


  if (
    businessModel ===
    "brand_promotion"
  ) {
    launchChecklist.push(
      "確認品牌介紹",
      "確認營業時間",
      "確認地點與交通資訊",
      "確認聯絡方式"
    );
  }


  /*
   * ---------------------------------------------------------
   * 7. Recommended Channels
   * ---------------------------------------------------------
   */

  const recommendedChannels: string[] = [];


  if (
    businessModel ===
    "product_sales"
  ) {
    recommendedChannels.push(
      "Google Search",
      "Instagram",
      "Facebook",
      "YouTube",
      "Email"
    );
  }


  if (
    businessModel ===
    "service_lead"
  ) {
    recommendedChannels.push(
      "Google Search",
      "Instagram",
      "Facebook",
      "YouTube",
      "LINE"
    );
  }


  if (
    businessModel ===
    "brand_promotion"
  ) {
    recommendedChannels.push(
      "Google Search",
      "Google Maps",
      "Instagram",
      "Facebook",
      "LINE"
    );
  }


  /*
   * ---------------------------------------------------------
   * 8. Next Actions
   * ---------------------------------------------------------
   */

  const nextActions: string[] = [
    "確認網站內容",
    "確認品牌視覺",
    "補充真實 Proof",
    "設定主要 CTA",
    "部署網站",
  ];


  if (
    businessModel ===
    "product_sales"
  ) {
    nextActions.push(
      "串接付款系統",
      "建立商品交付流程",
      "開始第一波產品推廣"
    );
  }


  if (
    businessModel ===
    "service_lead"
  ) {
    nextActions.push(
      "串接預約或表單",
      "設定 Lead 通知",
      "開始取得第一批詢問"
    );
  }


  if (
    businessModel ===
    "brand_promotion"
  ) {
    nextActions.push(
      "建立 Google Business Profile",
      "確認地圖與聯絡資訊",
      "開始品牌曝光"
    );
  }


  /*
   * ---------------------------------------------------------
   * 9. Return Launch Package
   * ---------------------------------------------------------
   */

  return {
    businessModel,

    conversionGoal,

    positioning,

    primaryOffer,

    assets,

    launchChecklist,

    recommendedChannels,

    nextActions,
  };
}


export default buildLaunchPackage;
