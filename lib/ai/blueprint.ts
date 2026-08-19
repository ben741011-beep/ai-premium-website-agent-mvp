import type {
  ProductInput,
  ResearchResult,
  StrategyResult,
  WebsiteBlueprint,
} from "./types";

export function buildBlueprint(
  input: ProductInput,
  research: ResearchResult,
  strategy: StrategyResult
): WebsiteBlueprint {
  const audience =
    research.audience ||
    input.audience ||
    "目標使用者";

  const outcome =
    strategy.desiredOutcome ||
    strategy.promise ||
    input.description;

  /*
   * Product Sales + Digital Product
   *
   * 例如：
   * - PDF 樂譜
   * - 電子書
   * - 課程
   * - 模板
   * - 素材包
   * - 數位下載產品
   *
   * 這類產品的核心不是「服務流程」，
   * 而是讓使用者：
   *
   * 看見產品
   * → 預覽產品
   * → 確認價值
   * → 購買
   * → 取得商品
   */
  const isDigitalProduct =
    input.businessModel === "product_sales" &&
    strategy.productType === "digital_product";

  /*
   * 一般商品銷售
   */
  const isProductSales =
    input.businessModel === "product_sales";

  /*
   * 數位商品網站
   */
  if (isDigitalProduct) {
    return {
      sections: [
        "Hero",
        "Problem",
        "Transformation",
        "Audio Preview",
        "Product Preview",
        "Benefits",
        "Features",
        "What's Included",
        "How It Works",
        "Proof",
        "Pricing",
        "FAQ",
        "Final CTA",
      ],

      heroGoal:
        `讓${audience}在第一眼理解這個數位產品是為誰設計，以及購買後可以得到什麼結果。`,

      problemGoal:
        `讓${audience}認出自己目前遇到的問題，並理解為什麼這個產品可以幫助他們。`,

      transformationGoal:
        `清楚展示從目前狀態到${outcome}之間的轉變。`,

      benefitGoal:
        "把產品功能轉化成使用者真正關心的成果、體驗與生活價值。",

      featureGoal:
        "用具體的產品內容、規格與特色證明產品不是空泛承諾。",

      mechanismGoal:
        "讓訪客清楚理解購買後會得到什麼、如何使用，以及如何開始。",

      trustGoal:
        "透過真實產品預覽、試聽、案例、使用成果與具體內容降低購買疑慮。",

      objectionGoal:
        "處理價格、產品內容、品質、適用程度、使用方式、購買後取得方式等主要疑慮。",

      ctaGoal:
        "讓訪客在確認產品價值與內容後，直接進入購買流程。",
    };
  }

  /*
   * 一般商品銷售
   *
   * 例如：
   * - 食品
   * - 實體商品
   * - 一般電商商品
   */
  if (isProductSales) {
    return {
      sections: [
        "Hero",
        "Problem",
        "Transformation",
        "Benefits",
        "Features",
        "Product Preview",
        "How It Works",
        "Proof",
        "Pricing",
        "FAQ",
        "Final CTA",
      ],

      heroGoal:
        `讓${audience}在第一眼理解產品是什麼，以及購買後可以得到什麼結果。`,

      problemGoal:
        `讓${audience}認出自己目前的需求，並理解為什麼這個產品值得考慮。`,

      transformationGoal:
        `清楚展示從目前狀態到${outcome}之間的轉變。`,

      benefitGoal:
        "把產品特色轉化成使用者真正關心的體驗與價值。",

      featureGoal:
        "用具體產品特色、規格與內容證明產品價值。",

      mechanismGoal:
        "讓訪客快速理解產品如何使用，以及購買後會得到什麼。",

      trustGoal:
        "透過產品細節、真實圖片、使用者評價與實際成果建立信任。",

      objectionGoal:
        "處理價格、品質、適用對象、產品差異與購買風險等主要疑慮。",

      ctaGoal:
        "讓訪客在理解產品價值後，直接進入購買流程。",
    };
  }

  /*
   * Service Lead
   *
   * 例如：
   * - 診所
   * - 顧問
   * - 設計師
   * - 教練
   * - 接案服務
   */
  if (input.businessModel === "service_lead") {
    return {
      sections: [
        "Hero",
        "Problem",
        "Transformation",
        "Benefits",
        "Services",
        "Portfolio",
        "Why Us",
        "Process",
        "Proof",
        "FAQ",
        "Final CTA",
      ],

      heroGoal:
        `讓${audience}在第一眼理解這項服務適合誰，以及可以得到什麼結果。`,

      problemGoal:
        `讓${audience}認出自己目前遇到的問題，並理解為什麼需要專業協助。`,

      transformationGoal:
        `清楚展示從目前狀態到${outcome}之間的轉變。`,

      benefitGoal:
        "把服務內容轉化成客戶真正關心的成果與價值。",

      featureGoal:
        "用具體服務內容證明服務不是空泛承諾。",

      mechanismGoal:
        "用簡單明確的流程說明客戶如何開始，以及服務如何進行。",

      trustGoal:
        "透過案例、作品、客戶成果、專業經驗與具體細節建立信任。",

      objectionGoal:
        "處理價格、效果、適用對象、服務流程與合作風險等主要疑慮。",

      ctaGoal:
        "讓訪客在建立信任後，只需要進行一個明確的聯絡或預約動作。",
    };
  }

  /*
   * Brand Promotion
   */
  return {
    sections: [
      "Hero",
      "Problem",
      "Transformation",
      "Benefits",
      "Features",
      "Trust",
      "Testimonials",
      "FAQ",
      "Final CTA",
    ],

    heroGoal:
      `讓${audience}在第一眼理解品牌代表什麼，以及可以得到什麼價值。`,

    problemGoal:
      `讓${audience}認出自己目前的需求，並理解為什麼這個品牌值得關注。`,

    transformationGoal:
      `清楚展示從目前狀態到${outcome}之間的轉變。`,

    benefitGoal:
      "把品牌特色轉化成使用者真正關心的價值。",

    featureGoal:
      "用具體內容與特色證明品牌主張。",

    mechanismGoal:
      "用簡單、容易理解的方式說明品牌如何提供價值。",

    trustGoal:
      "透過品牌故事、案例、評價與具體證明建立信任。",

    objectionGoal:
      "處理使用者對品牌、產品、服務與選擇的主要疑慮。",

    ctaGoal:
      "讓訪客在理解品牌價值後完成下一步。",
  };
}
