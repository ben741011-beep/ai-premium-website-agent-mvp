import type {
  BusinessModel,
  ConversionGoal,
  ProductInput,
} from "./types";

export type BusinessModelResult = {
  businessModel: BusinessModel;
  conversionGoal: ConversionGoal;
  confidence: number;
  reason: string;
};

function textOf(input: ProductInput): string {
  return [
    input.productName,
    input.description,
    input.audience,
    input.category,
    input.features,
    input.benefits,
    input.goal,
  ]
    .flat()
    .filter(Boolean)
    .join(" ")
    .toLowerCase();
}

function hasAny(text: string, keywords: string[]): boolean {
  return keywords.some((keyword) => text.includes(keyword));
}

export function classifyBusinessModel(
  input: ProductInput
): BusinessModelResult {
  const text = textOf(input);

  /*
   * ① Product Sales
   *
   * 有明確商品、價格，主要目標是直接購買。
   */
  const productSignals = [
    "樂譜",
    "電子書",
    "模板",
    "課程",
    "教材",
    "商品",
    "產品",
    "軟體",
    "下載",
    "數位產品",
    "數位商品",
    "digital",
    "product",
    "shop",
    "購買",
    "價格",
    "price",
  ];

  if (
    input.price ||
    hasAny(text, productSignals)
  ) {
    return {
      businessModel: "product_sales",
      conversionGoal: "purchase",
      confidence: 0.9,
      reason:
        "偵測到明確商品或價格資訊，主要轉換目標為直接購買。",
    };
  }

  /*
   * ② Brand / Promotion
   *
   * 高辨識度的品牌／到店／醫療類型
   * 必須優先於一般「服務」關鍵字。
   */
  const brandSignals = [
    "中醫",
    "診所",
    "牙醫",
    "醫院",
    "美容",
    "美髮",
    "餐廳",
    "咖啡廳",
    "工作室",
    "店家",
    "門市",
    "品牌",
    "診療",
    "治療",
    "到店",
    "預約看診",
  ];

  if (hasAny(text, brandSignals)) {
    return {
      businessModel: "brand_promotion",
      conversionGoal: "booking",
      confidence: 0.9,
      reason:
        "偵測到以品牌、專業信任與到店服務為核心的商業模式。",
    };
  }

  /*
   * ③ Service / Lead
   *
   * 專業服務，需要先諮詢、報價或預約。
   */
  const serviceSignals = [
    "室內設計",
    "設計師",
    "裝修",
    "工程",
    "顧問",
    "律師",
    "會計師",
    "攝影",
    "婚攝",
    "建築",
    "教練",
    "諮詢",
    "顧問服務",
    "專業服務",
    "預約",
    "報價",
    "服務",
  ];

  if (hasAny(text, serviceSignals)) {
    return {
      businessModel: "service_lead",
      conversionGoal: "booking",
      confidence: 0.85,
      reason:
        "偵測到專業服務與諮詢型商業模式，主要轉換目標為預約或取得潛在客戶。",
    };
  }

  /*
   * ④ Default
   *
   * 沒有足夠資訊時，不猜測成商品。
   */
  return {
    businessModel: "brand_promotion",
    conversionGoal: "contact",
    confidence: 0.4,
    reason:
      "目前資訊不足以判斷直接銷售或專業服務，因此先採用品牌宣傳模式。",
  };
}
export default classifyBusinessModel;
