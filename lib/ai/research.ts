import type { ProductInput, ResearchResult } from "./types";
import { generateWithGemini } from "./gemini";

function splitList(
  value?: string | string[],
): string[] {
  if (Array.isArray(value)) {
    return value
      .map(x => x.trim())
      .filter(Boolean);
  }

  if (!value) {
    return [];
  }

  return value
    .split(/\r?\n|[,，]/)
    .map(x => x.trim())
    .filter(Boolean);
}

function fallbackResearch(input: ProductInput): ResearchResult {
  const category = input.category || "General";
  const audience = input.audience || "潛在客戶";

  const benefits = splitList(input.benefits);
  const features = splitList(input.features);

  return {
    audience,

    category,

    positioning:
      input.description ||
      `${input.productName} 為 ${audience} 提供更具體、容易理解且能實際執行的解決方案。`,

    painPoints: [
      `目前缺乏真正符合${audience}需求的解決方案`,
      "不知道該如何選擇適合自己的產品或服務",
      "擔心購買後無法得到預期效果",
      "缺乏足夠資訊判斷這個產品是否值得購買",
    ],

    desires:
      benefits.length > 0
        ? benefits
        : [
            "更有效率地解決目前遇到的問題",
            "獲得清楚且實際的成果",
            "降低選擇與執行上的負擔",
            "找到值得信任且適合自己的方案",
          ],

    objections: [
      "價格是否值得",
      "是否真的適合自己",
      "和其他選項相比有什麼不同",
      "購買後是否真的能得到預期結果",
    ],

    buyingTriggers: [
      "目前的問題開始影響生活、工作或學習",
      "找到一個看起來值得信任的解決方案",
      "希望更快、更簡單地得到結果",
      "看到具體成果、案例或其他人的使用經驗",
    ],

    competitiveAngle:
      features.length > 0
        ? `強調 ${features.join(
            "、"
          )} 如何轉化成客戶真正能感受到的成果，而不是只比較功能數量。`
        : "強調產品帶來的實際成果、使用體驗與適用情境，而不是只比較價格或功能數量。",
  };
}

function extractJson(text: string): unknown {
  const cleaned = text
    .trim()
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();

  try {
    return JSON.parse(cleaned);
  } catch {
    const start = cleaned.indexOf("{");
    const end = cleaned.lastIndexOf("}");

    if (start >= 0 && end > start) {
      try {
        return JSON.parse(cleaned.slice(start, end + 1));
      } catch {
        throw new Error(
          "Gemini returned text containing invalid JSON."
        );
      }
    }

    throw new Error(
      "Gemini did not return valid JSON."
    );
  }
}

function isStringArray(
  value: unknown
): value is string[] {
  return (
    Array.isArray(value) &&
    value.length > 0 &&
    value.every(
      (item) =>
        typeof item === "string" &&
        item.trim().length > 0
    )
  );
}

function isResearchResult(
  value: unknown
): value is ResearchResult {
  if (!value || typeof value !== "object") {
    return false;
  }

  const data =
    value as Record<string, unknown>;

  return (
    typeof data.audience === "string" &&
    data.audience.trim().length > 0 &&

    typeof data.category === "string" &&
    data.category.trim().length > 0 &&

    typeof data.positioning === "string" &&
    data.positioning.trim().length > 0 &&

    isStringArray(data.painPoints) &&

    isStringArray(data.desires) &&

    isStringArray(data.objections) &&

    isStringArray(data.buyingTriggers) &&

    typeof data.competitiveAngle === "string" &&
    data.competitiveAngle.trim().length > 0
  );
}

function buildResearchPrompt(
  input: ProductInput
): string {
  return `
你是一名高階 Website Conversion Strategist。

你的任務不是單純描述產品，而是分析產品與目標客戶，
建立後續 AI Website Agent 可以直接使用的市場研究資料。

你必須根據以下產品資料進行「產品專屬」分析。

====================
產品資料
====================

產品名稱：
${input.productName}

產品描述：
${input.description}

目標客群：
${input.audience}

價格：
${input.price || "未提供"}

分類：
${input.category || "未提供"}

功能：
${input.features || "未提供"}

產品利益：
${input.benefits || "未提供"}

社會證明：
${input.proof || "未提供"}

品牌語氣：
${input.tone || "未提供"}

網站目標：
${input.goal || "Sell"}

====================
分析要求
====================

請深入分析：

1. 這個產品真正適合誰。
2. 這群人在購買前最在意什麼。
3. 他們目前遇到的具體問題。
4. 他們真正想得到的結果。
5. 他們為什麼可能不購買。
6. 哪些情境最容易促成購買。
7. 產品應該如何與競爭者區隔。

重要：

- 不可以使用泛用模板。
- 不可以只重複產品描述。
- 每一項都必須與產品本身有直接關聯。
- 必須考慮價格、功能、利益、使用情境與目標客群。
- 不可以虛構不存在的功能。
- 不可以虛構不存在的案例。
- 不可以虛構新的客戶數據。
- 如果資料不足，請使用合理但保守的推論。
- 所有輸出必須使用繁體中文。
- 不要使用簡體中文。
- 不要使用英文句子，產品名稱除外。
- 必須輸出有效 JSON。
- 不要輸出 Markdown。
- 不要輸出 JSON 以外的任何文字。

====================
輸出格式
====================

{
  "audience": "最具體的目標客群描述",

  "category": "產品分類",

  "positioning": "一句具體、清楚且產品專屬的市場定位",

  "painPoints": [
    "具體痛點1",
    "具體痛點2",
    "具體痛點3",
    "具體痛點4"
  ],

  "desires": [
    "具體需求或渴望1",
    "具體需求或渴望2",
    "具體需求或渴望3",
    "具體需求或渴望4"
  ],

  "objections": [
    "可能阻礙購買的疑慮1",
    "可能阻礙購買的疑慮2",
    "可能阻礙購買的疑慮3",
    "可能阻礙購買的疑慮4"
  ],

  "buyingTriggers": [
    "促使客戶購買的具體情境1",
    "促使客戶購買的具體情境2",
    "促使客戶購買的具體情境3",
    "促使客戶購買的具體情境4"
  ],

  "competitiveAngle": "具體說明這個產品應該如何與競爭對手區隔"
}

再次確認：

只輸出 JSON。
所有一般文字使用繁體中文。
不要輸出 Markdown。
`;
}

async function geminiResearch(
  input: ProductInput
): Promise<ResearchResult> {
  const prompt =
    buildResearchPrompt(input);

  const text =
    await generateWithGemini(prompt);

  if (!text || !text.trim()) {
    throw new Error(
      "Gemini returned an empty response."
    );
  }

  const parsed =
    extractJson(text);

  if (!isResearchResult(parsed)) {
    console.error(
      "Invalid Gemini ResearchResult:",
      parsed
    );

    throw new Error(
      "Gemini response does not match ResearchResult schema."
    );
  }

  return parsed;
}

export async function researchProduct(
  input: ProductInput
): Promise<ResearchResult> {
  if (!process.env.GEMINI_API_KEY) {
    console.warn(
      "GEMINI_API_KEY is not configured. Using fallback research."
    );

    return fallbackResearch(input);
  }

  try {
    return await geminiResearch(input);
  } catch (error) {
    console.error(
      "Gemini Research failed. Using fallback.",
      error
    );

    return fallbackResearch(input);
  }
}

export async function runResearch(
  input: ProductInput
): Promise<ResearchResult> {
  return researchProduct(input);
}