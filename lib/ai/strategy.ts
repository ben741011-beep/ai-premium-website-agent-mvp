import type { ProductInput, ResearchResult, StrategyResult } from "./types";

/**
 * Conversion Model
 *
 * 不把任何特定網站當成固定模板，
 * 而是將高轉換網站背後的說服方式抽象化。
 */
export type ConversionArchetype =
  | "lifestyle"
  | "authority"
  | "product"
  | "service"
  | "hybrid";

export type ConversionWeights = {
  emotion: number;
  authority: number;
  proof: number;
  education: number;
  productValue: number;
  urgency: number;
};

export type ConversionModel = {
  primary: ConversionArchetype;
  secondary: ConversionArchetype;
  weights: ConversionWeights;
};

/**
 * Strategy 判斷用的內部分類
 */
type Goal =
  | "purchase"
  | "booking"
  | "learning"
  | "subscription"
  | "contact"
  | "application"
  | "unknown";

type TrustLevel = "low" | "medium" | "high";
type PriceSensitivity = "low" | "medium" | "high";

type ProductType =
  | "ecommerce"
  | "digital_product"
  | "education"
  | "healthcare"
  | "professional_service"
  | "creative_service"
  | "saas"
  | "subscription"
  | "consulting"
  | "local_service"
  | "service"
  | "unknown";

type PersuasionMode =
  | "transformation"
  | "authority"
  | "trust"
  | "efficiency"
  | "value"
  | "experience";

/**
 * 將任意輸入安全轉成字串。
 */
function toText(value: unknown): string {
  if (Array.isArray(value)) {
    return value.join("\n");
  }

  if (typeof value === "string") {
    return value;
  }

  if (value == null) {
    return "";
  }

  return String(value);
}

/**
 * 將文字轉成 lowercase，
 * 同時保留中文內容。
 */
function normalize(value: unknown): string {
  return toText(value).trim().toLowerCase();
}

/**
 * 判斷文字是否包含任一關鍵字。
 */
function containsAny(text: string, keywords: string[]): boolean {
  return keywords.some((keyword) => text.includes(keyword));
}

/**
 * 取得使用者目標。
 */
function detectPrimaryGoal(input: ProductInput): Goal {
  const rawGoal = normalize(input.goal);

  if (
    containsAny(rawGoal, [
      "purchase",
      "buy",
      "購買",
      "買",
      "付款",
      "下單",
      "訂購",
    ])
  ) {
    return "purchase";
  }

  if (
    containsAny(rawGoal, [
      "booking",
      "book",
      "預約",
      "掛號",
      "預訂",
    ])
  ) {
    return "booking";
  }

  if (
    containsAny(rawGoal, [
      "learning",
      "learn",
      "學習",
      "課程",
      "學會",
    ])
  ) {
    return "learning";
  }

  if (
    containsAny(rawGoal, [
      "subscription",
      "subscribe",
      "訂閱",
      "會員",
    ])
  ) {
    return "subscription";
  }

  if (
    containsAny(rawGoal, [
      "application",
      "apply",
      "申請",
      "報名",
    ])
  ) {
    return "application";
  }

  if (
    containsAny(rawGoal, [
      "contact",
      "聯絡",
      "諮詢",
      "詢問",
    ])
  ) {
    return "contact";
  }

  return "unknown";
}

/**
 * 判斷產品類型。
 */
function detectProductType(
  input: ProductInput,
  research: ResearchResult
): ProductType {
  const text = normalize(
    [
      input.productName,
      input.description,
      input.category,
      input.audience,
      research.category,
      research.positioning,
    ].join(" ")
  );

  const goal = detectPrimaryGoal(input);

  if (
    containsAny(text, [
      "中醫",
      "診所",
      "醫療",
      "醫師",
      "牙醫",
      "物理治療",
      "治療",
      "復健",
    ])
  ) {
    return "healthcare";
  }

  if (
    containsAny(text, [
      "saas",
      "軟體",
      "軟件",
      "app",
      "software",
      "platform",
      "平台",
      "系統",
    ])
  ) {
    return "saas";
  }

  if (
    containsAny(text, [
      "訂閱",
      "subscription",
      "會員",
      "membership",
      "monthly",
      "月費",
    ]) ||
    goal === "subscription"
  ) {
    return "subscription";
  }

  if (
    containsAny(text, [
      "樂譜",
      "電子書",
      "ebook",
      "模板",
      "template",
      "下載",
      "digital product",
      "數位產品",
      "數位商品",
      "pdf",
      "檔案",
    ])
  ) {
    return "digital_product";
  }

  if (
    containsAny(text, [
      "課程",
      "教學",
      "教材",
      "學習",
      "訓練",
      "workshop",
      "course",
      "lesson",
      "鋼琴",
      "老師",
      "教練",
    ])
  ) {
    return "education";
  }

  if (
    containsAny(text, [
      "室內設計",
      "設計公司",
      "裝潢",
      "裝修",
      "建築",
      "攝影",
      "婚攝",
      "婚禮",
      "品牌設計",
      "網站設計",
      "行銷公司",
    ])
  ) {
    return "creative_service";
  }

  if (
    containsAny(text, [
      "律師",
      "法律",
      "會計",
      "會計師",
      "顧問",
      "consulting",
      "consultant",
      "b2b",
      "專業服務",
    ])
  ) {
    return "professional_service";
  }

  if (
    containsAny(text, [
      "健身",
      "美容",
      "美髮",
      "寵物",
      "清潔",
      "按摩",
      "餐廳",
      "民宿",
      "旅遊",
      "診所",
    ])
  ) {
    return "local_service";
  }

  if (
    goal === "booking" ||
    goal === "contact" ||
    goal === "application"
  ) {
    return "service";
  }

  if (
    goal === "purchase" &&
    containsAny(text, [
      "商品",
      "產品",
      "電商",
      "shop",
      "store",
      "commerce",
    ])
  ) {
    return "ecommerce";
  }

  return "unknown";
}

/**
 * 判斷信任要求。
 *
 * 高風險／專業領域需要更強的 Authority + Proof。
 */
function detectTrustLevel(
  productType: ProductType,
  input: ProductInput,
  research: ResearchResult
): TrustLevel {
  const text = normalize(
    [
      input.productName,
      input.description,
      input.category,
      input.proof,
      research.category,
      research.positioning,
    ].join(" ")
  );

  if (
    productType === "healthcare" ||
    productType === "professional_service" ||
    containsAny(text, [
      "醫療",
      "法律",
      "律師",
      "醫師",
      "治療",
      "安全",
      "風險",
    ])
  ) {
    return "high";
  }

  if (
    productType === "creative_service" ||
    productType === "consulting" ||
    productType === "education" ||
    containsAny(text, [
      "專業",
      "老師",
      "教練",
      "顧問",
      "經驗",
      "案例",
      "作品",
    ])
  ) {
    return "medium";
  }

  return "low";
}

/**
 * 判斷價格敏感度。
 */
function detectPriceSensitivity(
  input: ProductInput,
  research: ResearchResult
): PriceSensitivity {
  const text = normalize(
    [
      input.price,
      input.description,
      research.positioning,
      research.competitiveAngle,
      ...research.objections,
    ].join(" ")
  );

  if (
    containsAny(text, [
      "免費",
      "免費的",
      "便宜",
      "划算",
      "價格",
      "費用",
      "預算",
      "高價",
      "昂貴",
      "990",
      "千元",
    ])
  ) {
    return "medium";
  }

  if (
    containsAny(text, [
      "高單價",
      "高端",
      "奢華",
      "精品",
      "premium",
      "luxury",
      "投資",
    ])
  ) {
    return "low";
  }

  return "medium";
}

/**
 * 判斷 Conversion Archetype。
 *
 * Lifestyle:
 *   情境、理想生活、感受、結果
 *
 * Authority:
 *   專業、資格、經驗、可信度、證明
 *
 * Product:
 *   產品價值、功能、效益、價格
 *
 * Service:
 *   服務流程、案例、客製化、諮詢
 *
 * Hybrid:
 *   沒有單一 dominant model
 */
function detectConversionModel(
  input: ProductInput,
  research: ResearchResult,
  productType: ProductType,
  trustLevel: TrustLevel
): ConversionModel {
  const text = normalize(
    [
      input.productName,
      input.description,
      input.audience,
      input.category,
      input.proof,
      input.tone,
      research.positioning,
      research.competitiveAngle,
      ...research.painPoints,
      ...research.desires,
      ...research.objections,
      ...research.buyingTriggers,
    ].join(" ")
  );

  let lifestyle = 0;
  let authority = 0;
  let product = 0;
  let service = 0;

  /**
   * Lifestyle signals
   */
  if (
    containsAny(text, [
      "生活",
      "理想",
      "喜歡",
      "享受",
      "體驗",
      "幸福",
      "舒適",
      "美好",
      "風格",
      "夢想",
      "家",
      "成果",
      "改變",
    ])
  ) {
    lifestyle += 3;
  }

  if (research.desires.length >= 3) {
    lifestyle += 2;
  }

  if (research.buyingTriggers.length >= 2) {
    lifestyle += 1;
  }

  /**
   * Authority signals
   */
  if (
    containsAny(text, [
      "專業",
      "醫師",
      "醫療",
      "律師",
      "顧問",
      "老師",
      "教練",
      "資格",
      "證照",
      "經驗",
      "團隊",
      "專家",
      "安全",
      "療效",
      "診斷",
    ])
  ) {
    authority += 5;
  }

  if (trustLevel === "high") {
    authority += 4;
  } else if (trustLevel === "medium") {
    authority += 2;
  }

  if (research.objections.length >= 3) {
    authority += 1;
  }

  /**
   * Product signals
   */
  if (
    productType === "ecommerce" ||
    productType === "digital_product" ||
    productType === "saas" ||
    productType === "subscription"
  ) {
    product += 6;
  }

  if (
    containsAny(text, [
      "產品",
      "功能",
      "價格",
      "購買",
      "方案",
      "下載",
      "樂譜",
      "模板",
      "軟體",
      "商品",
    ])
  ) {
    product += 2;
  }

  /**
   * Service signals
   */
  if (
    productType === "service" ||
    productType === "creative_service" ||
    productType === "professional_service" ||
    productType === "local_service" ||
    productType === "consulting"
  ) {
    service += 6;
  }

  if (
    containsAny(text, [
      "服務",
      "客製",
      "諮詢",
      "預約",
      "案例",
      "作品",
      "流程",
      "團隊",
      "到府",
      "專案",
    ])
  ) {
    service += 2;
  }

  /**
   * Education 特殊處理：
   * 教育通常是 Product + Lifestyle 的混合，
   * 但如果高度依賴老師資格／專業，則提高 Authority。
   */
  if (productType === "education") {
    product += 3;
    lifestyle += 3;

    if (
      containsAny(text, [
        "名師",
        "專業教師",
        "老師經歷",
        "教學經驗",
        "證照",
        "學歷",
      ])
    ) {
      authority += 3;
    }
  }

  const scores = {
    lifestyle,
    authority,
    product,
    service,
  };

  const sorted = Object.entries(scores).sort((a, b) => b[1] - a[1]);

  const first = sorted[0];
  const second = sorted[1];

  const primaryScore = first[1];
  const secondaryScore = second[1];

  /**
   * 如果第一、第二名非常接近，
   * 不強迫網站只使用單一模型。
   */
  const isHybrid =
    primaryScore > 0 &&
    secondaryScore > 0 &&
    primaryScore - secondaryScore <= 1;

  const primary = (
    isHybrid ? "hybrid" : first[0]
  ) as ConversionArchetype;

  const secondary = (
    isHybrid ? first[0] : second[0]
  ) as ConversionArchetype;

  /**
   * 將分數轉換成 0～1 權重。
   */
  const maxScore = Math.max(
    lifestyle,
    authority,
    product,
    service,
    1
  );

  const weights: ConversionWeights = {
    emotion: clamp(
      lifestyle / maxScore
    ),
    authority: clamp(
      authority / maxScore
    ),
    proof: clamp(
      (authority + trustLevelScore(trustLevel)) /
        (maxScore + 3)
    ),
    education: clamp(
      productType === "education"
        ? 0.9
        : containsAny(text, [
            "教學",
            "學習",
            "方法",
            "指南",
          ])
        ? 0.7
        : 0.3
    ),
    productValue: clamp(
      product / maxScore
    ),
    urgency: clamp(
      containsAny(text, [
        "限時",
        "立即",
        "名額",
        "截止",
        "優惠",
        "表演",
        "急",
      ])
        ? 0.8
        : 0.2
    ),
  };

  return {
    primary,
    secondary,
    weights,
  };
}

function trustLevelScore(level: TrustLevel): number {
  if (level === "high") return 3;
  if (level === "medium") return 2;
  return 1;
}

function clamp(value: number): number {
  return Math.max(0, Math.min(1, Number(value.toFixed(2))));
}

/**
 * 判斷說服模式。
 */
function detectPersuasionMode(
  productType: ProductType,
  trustLevel: TrustLevel,
  conversionModel: ConversionModel,
  primaryGoal: Goal
): PersuasionMode {
  if (
    conversionModel.primary === "authority" ||
    trustLevel === "high"
  ) {
    return "authority";
  }

  if (conversionModel.primary === "lifestyle") {
    return "experience";
  }

  if (
    productType === "saas" ||
    productType === "consulting" ||
    primaryGoal === "subscription"
  ) {
    return "efficiency";
  }

  if (
    conversionModel.primary === "product" &&
    conversionModel.weights.productValue >= 0.7
  ) {
    return "value";
  }

  if (
    conversionModel.primary === "hybrid" ||
    conversionModel.secondary === "lifestyle"
  ) {
    return "transformation";
  }

  return "transformation";
}

/**
 * 建立主要結果。
 */
function detectDesiredOutcome(
  input: ProductInput,
  research: ResearchResult,
  primaryGoal: Goal
): string {
  if (research.desires.length > 0) {
    return research.desires[0];
  }

  if (research.positioning) {
    return research.positioning;
  }

  if (primaryGoal === "booking") {
    return "找到適合自己的服務方案";
  }

  if (primaryGoal === "learning") {
    return "學會並實際應用所學內容";
  }

  if (primaryGoal === "purchase") {
    return "獲得產品帶來的核心成果";
  }

  return input.description || input.productName;
}

/**
 * 建立核心問題。
 */
function detectCoreProblem(
  input: ProductInput,
  research: ResearchResult
): string {
  if (research.painPoints.length > 0) {
    return research.painPoints[0];
  }

  if (research.objections.length > 0) {
    return research.objections[0];
  }

  return (
    input.description ||
    `使用者目前還無法順利達成「${input.productName}」所提供的結果。`
  );
}

/**
 * Proof Strategy。
 */
function buildProofStrategy(
  input: ProductInput,
  research: ResearchResult,
  trustLevel: TrustLevel
): string {
  const proof = toText(input.proof).trim();

  if (proof) {
    return proof;
  }

  if (research.objections.length > 0) {
    if (trustLevel === "high") {
      return "使用專業資格、案例、具體成果與第三方證明降低決策風險。";
    }

    return "使用真實案例、使用者成果與具體產品細節降低購買疑慮。";
  }

  return "使用具體成果、案例與產品細節建立信任。";
}

/**
 * Objection Strategy。
 */
function buildObjectionStrategy(
  research: ResearchResult,
  priceSensitivity: PriceSensitivity
): string {
  const objections = research.objections
    .filter(Boolean)
    .map((item) => toText(item).trim())
    .filter(Boolean);

  if (objections.length === 0) {
    return "透過清楚的價值、使用方式、適用對象與成果說明降低決策阻力。";
  }

  const prefix =
    priceSensitivity === "high"
      ? "優先處理價格與價值疑慮，再"
      : "針對主要購買疑慮，";

  return (
    prefix +
    objections.slice(0, 4).join("；")
  );
}

/**
 * 建立 Conversion Strategy。
 */
function buildConversionStrategy(
  conversionModel: ConversionModel,
  primaryGoal: Goal,
  trustLevel: TrustLevel
): string[] {
  const result: string[] = [];

  if (
    conversionModel.primary === "lifestyle" ||
    conversionModel.secondary === "lifestyle"
  ) {
    result.push("先讓訪客看見理想結果與使用情境");
    result.push("用 Problem 與 Transformation 建立情緒共鳴");
  }

  if (
    conversionModel.primary === "authority" ||
    conversionModel.secondary === "authority"
  ) {
    result.push("清楚呈現專業能力與可信任理由");
    result.push("使用案例、資格、成果與 Proof 降低風險");
  }

  if (
    conversionModel.primary === "product" ||
    conversionModel.secondary === "product"
  ) {
    result.push("清楚說明產品價值與核心功能");
    result.push("把 Features 轉換成使用者 Benefits");
  }

  if (
    conversionModel.primary === "service" ||
    conversionModel.secondary === "service"
  ) {
    result.push("說明服務流程與使用者如何開始");
    result.push("透過案例與成果降低諮詢門檻");
  }

  if (primaryGoal === "purchase") {
    result.push("讓價格與價值在決策前清楚可理解");
    result.push("CTA 聚焦單一購買行動");
  }

  if (primaryGoal === "booking") {
    result.push("降低預約前的不確定感");
    result.push("CTA 聚焦預約或諮詢");
  }

  if (primaryGoal === "learning") {
    result.push("降低學習門檻並清楚呈現學習成果");
  }

  if (trustLevel === "high") {
    result.push("避免過度承諾，優先建立可信度與安全感");
  }

  return dedupe(result);
}

/**
 * 建立 Funnel。
 */
function buildFunnel(
  conversionModel: ConversionModel,
  primaryGoal: Goal
): string[] {
  const funnel: string[] = [
    "Hero：快速讓訪客理解自己是不是目標使用者，以及可以得到什麼結果",
  ];

  if (
    conversionModel.primary === "lifestyle" ||
    conversionModel.secondary === "lifestyle"
  ) {
    funnel.push(
      "Problem：用真實情境讓訪客產生「這就是我」的認同"
    );

    funnel.push(
      "Transformation：展示使用前後的差異與理想結果"
    );
  } else {
    funnel.push(
      "Problem：說明目前方法的限制與使用者正在面對的問題"
    );

    funnel.push(
      "Transformation：展示採用新方法後可以得到的結果"
    );
  }

  funnel.push(
    "Benefits：把產品或服務轉化成使用者真正關心的價值"
  );

  funnel.push(
    "Features：用具體功能、服務或方法證明價值如何實現"
  );

  funnel.push(
    "How It Works：降低理解與開始使用的門檻"
  );

  if (
    conversionModel.primary === "authority" ||
    conversionModel.secondary === "authority"
  ) {
    funnel.push(
      "Proof：透過專業、案例、成果與評價建立信任"
    );
  } else {
    funnel.push(
      "Proof：透過真實案例、使用者成果與具體細節建立信任"
    );
  }

  funnel.push(
    "FAQ：處理最後的價格、適合對象、效果與風險疑慮"
  );

  if (primaryGoal === "booking") {
    funnel.push(
      "Final CTA：引導訪客預約或開始諮詢"
    );
  } else if (primaryGoal === "contact") {
    funnel.push(
      "Final CTA：引導訪客聯絡或提出需求"
    );
  } else if (primaryGoal === "learning") {
    funnel.push(
      "Final CTA：引導訪客開始學習"
    );
  } else {
    funnel.push(
      "Final CTA：重新聚焦核心結果並完成下一步"
    );
  }

  return funnel;
}

/**
 * 建立 Strategy Result
 *
 * 這是整個 Agent 的「決策層」。
 *
 * 注意：
 * Strategy 不負責寫最後的網站文案。
 * 它只負責決定：
 *
 * - 給誰
 * - 解決什麼
 * - 得到什麼
 * - 為什麼相信
 * - 如何說服
 * - 網站應該偏哪種 Conversion Model
 */
export function buildStrategy(
  input: ProductInput,
  research: ResearchResult
): StrategyResult {
  const primaryGoal = detectPrimaryGoal(input);

  const productType = detectProductType(
    input,
    research
  );

  const trustLevel = detectTrustLevel(
    productType,
    input,
    research
  );

  const priceSensitivity = detectPriceSensitivity(
    input,
    research
  );

  const conversionModel = detectConversionModel(
    input,
    research,
    productType,
    trustLevel
  );

  const persuasionMode = detectPersuasionMode(
    productType,
    trustLevel,
    conversionModel,
    primaryGoal
  );

  const audience =
    research.audience ||
    input.audience ||
    "對此產品或服務有需求的目標使用者";

  const coreProblem = detectCoreProblem(
    input,
    research
  );

  const desiredOutcome = detectDesiredOutcome(
    input,
    research,
    primaryGoal
  );

  const proofStrategy = buildProofStrategy(
    input,
    research,
    trustLevel
  );

  const objectionStrategy = buildObjectionStrategy(
    research,
    priceSensitivity
  );

  const positioning =
    research.positioning ||
    input.description ||
    input.productName;

  const promise =
    desiredOutcome ||
    positioning;

  const mechanism =
    input.description ||
    positioning;

  const differentiation =
    research.competitiveAngle ||
    "以更清楚、更容易理解的方式解決目標使用者的核心問題。";

  const conversionStrategy =
    buildConversionStrategy(
      conversionModel,
      primaryGoal,
      trustLevel
    );

  const funnel =
    buildFunnel(
      conversionModel,
      primaryGoal
    );

  /**
   * StrategyResult 的額外欄位透過型別交集處理。
   *
   * 這些欄位是目前 Agent 其他模組會使用的核心策略訊號。
   */
  return {
    positioning,
    promise,
    mechanism,
    differentiation,

    audience,
    coreProblem,
    desiredOutcome,

    proofStrategy,
    objectionStrategy,

    conversionStrategy,
    funnel,

    heroMode:
      conversionModel.primary === "lifestyle"
        ? "pain_to_outcome"
        : conversionModel.primary === "authority"
        ? "authority_first"
        : conversionModel.primary === "product"
        ? "value_first"
        : "pain_to_outcome",

    benefitMode:
      conversionModel.primary === "authority"
        ? "proof"
        : conversionModel.primary === "product"
        ? "value"
        : "transformation",

    ctaMode:
      primaryGoal === "booking"
        ? "booking"
        : primaryGoal === "learning"
        ? "learning"
        : primaryGoal === "subscription"
        ? "subscription"
        : "purchase",

    trustLevel,
    priceSensitivity,
    productType,
    persuasionMode,

    /**
     * 新增的 Reference Model。
     *
     * Emma Home / CCKC 不直接存在於程式裡，
     * 而是透過這組抽象權重表達。
     */
    conversionModel,
  } as StrategyResult;
}

/**
 * Alias
 *
 * 某些舊程式可能使用 generateStrategy。
 */
export const generateStrategy = buildStrategy;

function dedupe(items: string[]): string[] {
  return Array.from(
    new Set(
      items
        .map((item) => item.trim())
        .filter(Boolean)
    )
  );
}