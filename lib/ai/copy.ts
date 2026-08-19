import type {
  CopyEngineInput,
  CopyItem,
  CopyResult,
  FAQItem,
  ProductInput,
  ResearchResult,
  StrategyResult,
} from "./types";

type IndustryProfile =
  | "generic"
  | "music_education"
  | "design_service"
  | "healthcare_service";

function detectIndustryProfile(
  input: ProductInput,
  research?: ResearchResult,
  strategy?: StrategyResult
): IndustryProfile {
  const text = clean(
    [
      input.productName,
      input.description,
      input.category,
      input.features,
      input.benefits,
      research?.category,
      research?.positioning,
      strategy?.productType,
    ]
      .flat()
      .filter(Boolean)
      .join(" ")
  ).toLowerCase();

  const hasAny = (keywords: string[]): boolean =>
    keywords.some((keyword) => text.includes(keyword));

  if (
    hasAny([
      "樂譜",
      "鋼琴",
      "流行歌",
      "動漫",
      "教學",
      "課程",
      "數位鋼琴",
      "music",
      "lesson",
      "digital_product",
      "education",
    ])
  ) {
    return "music_education";
  }

  if (
    hasAny([
      "室內設計",
      "設計",
      "裝修",
      "裝潢",
      "品牌設計",
      "網站設計",
      "creative_service",
    ])
  ) {
    return "design_service";
  }

  if (
    hasAny([
      "診所",
      "中醫",
      "牙醫",
      "醫療",
      "治療",
      "healthcare",
    ])
  ) {
    return "healthcare_service";
  }

  return "generic";
}

function isMusicEducation(
  input: ProductInput,
  research?: ResearchResult,
  strategy?: StrategyResult
): boolean {
  return (
    detectIndustryProfile(
      input,
      research,
      strategy
    ) === "music_education"
  );
}

function isDesignService(
  input: ProductInput,
  research?: ResearchResult,
  strategy?: StrategyResult
): boolean {
  return (
    detectIndustryProfile(
      input,
      research,
      strategy
    ) === "design_service"
  );
}

function isEducationLike(
  input: ProductInput,
  research?: ResearchResult,
  strategy?: StrategyResult
): boolean {
  if (
    isMusicEducation(
      input,
      research,
      strategy
    )
  ) {
    return true;
  }

  const text = clean(
    [
      input.productName,
      input.description,
      input.category,
      research?.category,
      strategy?.productType,
    ]
      .filter(Boolean)
      .join(" ")
  ).toLowerCase();

  return (
    text.includes("課程") ||
    text.includes("教學") ||
    text.includes("education")
  );
}

function toList(value?: string | string[]): string[] {
  if (Array.isArray(value)) {
    return value
      .map((item) => item.trim())
      .filter(Boolean);
  }

  if (typeof value === "string") {
    return value
      .split(/\r?\n|[,，]/)
      .map((item) => item.trim())
      .filter(Boolean);
  }

  return [];
}

function clean(value: string): string {
  return value
    .replace(/\s+/g, " ")
    .replace(/([。！？])\1+/g, "$1")
    .trim();
}

function polishPunctuation(
  value: string
): string {
  return clean(value)
    .replace(/\s+([，。！？；：])/g, "$1")
    .replace(/([，。！？；：])\s+/g, "$1")
    .replace(/[，,]+。/g, "。")
    .replace(/。+[，,]/g, "。")
    .replace(/([，。！？；：])\1+/g, "$1")
    .replace(/^[，。！？；：\s]+/g, "")
    .trim();
}

function normalizeCopyItem(
  item: CopyItem
): CopyItem {
  return {
    title: polishPunctuation(item.title),
    description: polishPunctuation(item.description),
  };
}

function normalizeFaqItem(
  item: FAQItem
): FAQItem {
  return {
    question: polishPunctuation(item.question),
    answer: polishPunctuation(item.answer),
  };
}

function removePunctuation(value: string): string {
  return clean(value)
    .replace(/[。！？]+$/u, "")
    .trim();
}

function unique(values: string[]): string[] {
  return Array.from(
    new Set(
      values
        .map(clean)
        .filter(Boolean)
    )
  );
}

function limitText(
  value: string,
  maxLength = 42
): string {
  const text = clean(value);

  if (text.length <= maxLength) {
    return text;
  }

  return `${text.slice(0, maxLength)}…`;
}

function getAudience(
  input: ProductInput,
  research?: ResearchResult
): string {
  return (
    research?.audience ||
    input.audience ||
    "適合你的目標使用者"
  );
}

function normalizeAudiencePhrase(
  value: string
): string {
  return clean(value)
    .replace(/^專為/u, "")
    .replace(/[。！？!?,，]+$/u, "")
    .trim();
}

function getOutcome(
  input: ProductInput,
  research?: ResearchResult,
  strategy?: StrategyResult
): string {
  return (
    strategy?.desiredOutcome ||
    research?.desires?.[0] ||
    strategy?.promise ||
    toList(input.benefits)[0] ||
    input.description ||
    input.productName
  );
}

function getMechanism(
  input: ProductInput,
  strategy?: StrategyResult
): string {
  return (
    strategy?.mechanism ||
    input.description ||
    "透過簡單有效的方法，幫助你一步步得到想要的結果。"
  );
}

function getPositioning(
  input: ProductInput,
  research?: ResearchResult,
  strategy?: StrategyResult
): string {
  return (
    research?.positioning ||
    strategy?.positioning ||
    input.description ||
    `專為${getAudience(input, research)}設計。`
  );
}

function getCta(
  strategy?: StrategyResult
): string {
  switch (strategy?.ctaMode) {
    case "booking":
      return "立即預約";

    case "learning":
      return "開始學習";

    case "subscription":
      return "立即訂閱";

    case "trial":
      return "立即體驗";

    case "purchase":
    default:
      return "立即購買";
  }
}

/**
 * 產生 Hero 標題
 *
 * 原則：
 * 1. 不直接把長篇 promise 放進 Hero
 * 2. 優先使用產品本身的結果
 * 3. 控制長度
 * 4. 根據 heroMode 決定語氣
 */
function buildHeroTitle(
  input: ProductInput,
  research?: ResearchResult,
  strategy?: StrategyResult
): string {
  const productName = clean(input.productName);
  const audience = getAudience(input, research);
  const outcome = removePunctuation(
    getOutcome(input, research, strategy)
  );

  switch (strategy?.heroMode) {
    case "problem_first": {
      const problem = removePunctuation(
        strategy?.coreProblem ||
          research?.painPoints?.[0] ||
          ""
      );

      if (problem) {
        return limitText(problem);
      }

      return limitText(
        `別再被${productName}卡住`
      );
    }

    case "product_first": {
      return limitText(productName);
    }

    case "value_first": {
      if (research?.positioning) {
        return buildShortValueTitle(
          input,
          research,
          strategy
        );
      }

      return limitText(outcome);
    }

    case "result_first":
    default: {
      return buildResultTitle(
        input,
        research,
        strategy,
        outcome,
        audience
      );
    }
  }
}

function buildPainToOutcomeTitle(
  problem: string,
  outcome: string
): string {
  if (
    problem.includes("難度過高") ||
    problem.includes("看不懂") ||
    problem.includes("彈不出來")
  ) {
    return "別再看著樂譜，卻彈不出喜歡的歌";
  }

  if (
    problem.includes("枯燥") ||
    problem.includes("沒有興趣")
  ) {
    return "別再練不喜歡的歌，學你真正想彈的";
  }

  return limitText(
    outcome,
    36
  );
}

function buildMechanismTitle(
  input: ProductInput,
  research?: ResearchResult,
  strategy?: StrategyResult
): string {
  if (
    isMusicEducation(
      input,
      research,
      strategy
    )
  ) {
    return "簡單樂譜，搭配影片一步步學";
  }

  if (
    isEducationLike(
      input,
      research,
      strategy
    )
  ) {
    return "一步一步學會真正想學的";
  }

  const mechanism = removePunctuation(
    getMechanism(
      input,
      strategy
    )
  );

  return limitText(
    mechanism,
    36
  );
}

function buildResultTitle(
  input: ProductInput,
  research: ResearchResult | undefined,
  strategy: StrategyResult | undefined,
  outcome: string,
  audience: string
): string {
  const productName = clean(input.productName);

  const benefits = toList(input.benefits);

  const firstBenefit = benefits[0];

  if (
    isMusicEducation(
      input,
      research,
      strategy
    ) &&
    firstBenefit
  ) {
    return "喜歡的歌，現在就能自己彈";
  }

  if (
    isEducationLike(
      input,
      research,
      strategy
    )
  ) {
    return limitText(
      `學會${removePunctuation(outcome)}`
    );
  }

  if (
    isDesignService(
      input,
      research,
      strategy
    )
  ) {
    return limitText(
      `讓${removePunctuation(outcome)}`
    );
  }

  if (firstBenefit) {
    return limitText(firstBenefit);
  }

  if (strategy?.promise) {
    const promise = removePunctuation(
      strategy.promise
    );

    if (promise.length <= 28) {
      return promise;
    }
  }

  return limitText(
    `為${audience}打造的${productName}`
  );
}

function buildShortValueTitle(
  input: ProductInput,
  research?: ResearchResult,
  strategy?: StrategyResult
): string {
  if (
    isMusicEducation(
      input,
      research,
      strategy
    )
  ) {
    return "把喜歡的歌，變成你彈得出的旋律";
  }

  if (
    isEducationLike(
      input,
      research,
      strategy
    )
  ) {
    return "用更簡單的方法，學會真正想學的";
  }

  if (
    isDesignService(
      input,
      research,
      strategy
    )
  ) {
    return "讓空間，真正成為你想要的樣子";
  }

  const benefits = toList(input.benefits);

  if (benefits[0]) {
    return limitText(
      benefits[0]
    );
  }

  return limitText(
    `為${getAudience(input, research)}設計`
  );
}

function buildHeroDescription(
  input: ProductInput,
  research?: ResearchResult,
  strategy?: StrategyResult
): string {
  const mechanism = removePunctuation(
    getMechanism(
      input,
      strategy
    )
  );

  const audience = normalizeAudiencePhrase(
    getAudience(
      input,
      research
    )
  );

  const positioning = removePunctuation(
    getPositioning(
      input,
      research,
      strategy
    )
  );

  if (
    strategy?.heroMode === "mechanism"
  ) {
    return limitText(
      `${mechanism}。`,
      100
    );
  }

  if (
    strategy?.heroMode === "trust" &&
    input.proof
  ) {
    return limitText(
      `${positioning}。${input.proof}。`,
      100
    );
  }

  const audienceSentence =
    audience.endsWith("設計") ||
    audience.endsWith("打造")
      ? `${audience}。`
      : `專為${audience}設計。`;

  return limitText(
    `${audienceSentence}${mechanism}。`,
    100
  );
}

function buildBenefits(
  input: ProductInput,
  research?: ResearchResult,
  strategy?: StrategyResult
): CopyItem[] {
  const benefits = unique(
    toList(input.benefits)
  ).slice(0, 4);

  if (benefits.length) {
    const rows = benefits.map((benefit) => ({
      title: createBenefitTitle(benefit),
      description:
        buildBenefitDescription(
          benefit,
          input,
          research,
          strategy
        ),
    }));

    return dedupeBenefitTitles(rows);
  } 

  const desires = unique(
    research?.desires ?? []
  ).slice(0, 4);

  if (desires.length) {
    const rows = desires.map((desire) => ({
      title: createBenefitTitle(
        desire
      ),
      description:
        buildBenefitDescription(
          desire,
          input,
          research,
          strategy
        ),
    }));

    return dedupeBenefitTitles(
      rows
    ).map((item) =>
      diversifyBenefitCopy(
        item,
        input,
        research
      )
    );
  }

  return [
    {
      title: "更快得到結果",
      description:
        "把重要步驟整理清楚，減少摸索與不必要的時間成本。",
    },
    {
      title: "更容易開始",
      description:
        "降低第一次使用或學習時的門檻，讓你更容易採取行動。",
    },
    {
      title: "更符合實際需求",
      description:
        "從目標使用者真正需要的結果出發，而不是只堆疊功能。",
    },
    {
      title: "讓成果更容易持續",
      description:
        "把方法融入日常，讓一次性的體驗變成可以持續累積的成果。",
    },
  ];
}

function diversifyBenefitCopy(
  item: CopyItem,
  input: ProductInput,
  research?: ResearchResult
): CopyItem {
  const title = removePunctuation(
    item.title
  );

  const description = removePunctuation(
    item.description
  );

  if (
    !title ||
    !description ||
    title !== description
  ) {
    return item;
  }

  return {
    ...item,
    description: limitText(
      `${description}，讓${getAudience(
        input,
        research
      )}更容易在實際情境中用得上。`,
      90
    ),
  };
}

function deriveTitleFromDescription(
  description: string
): string {
  const sentence = removePunctuation(
    description
  );

  const firstClause = sentence
    .split(/[，,。]/)
    .map((part) => part.trim())
    .find((part) => part.length >= 6);

  if (!firstClause) {
    return "";
  }

  return limitText(
    firstClause,
    24
  );
}

function dedupeBenefitTitles(
  items: CopyItem[]
): CopyItem[] {
  const used = new Set<string>();

  return items.map((item, index) => {
    const baseTitle = clean(
      item.title
    );

    if (!used.has(baseTitle)) {
      used.add(baseTitle);
      return item;
    }

    const descriptionTitle =
      deriveTitleFromDescription(
        item.description
      );

    if (
      descriptionTitle &&
      !used.has(descriptionTitle)
    ) {
      used.add(descriptionTitle);
      return {
        ...item,
        title: descriptionTitle,
      };
    }

    const fallbackTitle = `重點優勢 ${index + 1}`;
    used.add(fallbackTitle);

    return {
      ...item,
      title: fallbackTitle,
    };
  });
}

function buildBenefitDescription(
  benefit: string,
  input: ProductInput,
  research?: ResearchResult,
  strategy?: StrategyResult
): string {
  const normalized = removePunctuation(
    benefit
  );

  if (
    normalized.includes("15 分鐘")
  ) {
    return "利用零碎時間練習，降低每天開始的負擔，讓進步更容易持續。";
  }

  if (
    normalized.includes("不用") &&
    normalized.includes("摸索")
  ) {
    return "把容易卡關的地方整理清楚，搭配明確的引導，減少自己反覆猜測的時間。";
  }

  if (
    normalized.includes("自己選")
  ) {
    return "從自己真正喜歡的內容開始，讓練習或使用過程更有動力。";
  }

  if (
    normalized.includes("更快")
  ) {
    return `透過${removePunctuation(
      getMechanism(input, strategy)
    )}，讓你更容易朝目標前進。`;
  }

  if (
    isMusicEducation(
      input,
      research,
      strategy
    )
  ) {
    return "從簡單易懂的內容開始，搭配實際示範，降低學習時的摸索成本。";
  }

  return limitText(
    `${normalized}，讓${getAudience(
      input,
      research
    )}更容易得到想要的結果。`,
    90
  );
}

function createBenefitTitle(
  value: string
): string {
  const text = removePunctuation(value)
    .replace(/^在不/u, "不")
    .replace(/^在/u, "")
    .replace(/^希望能/, "")
    .replace(/^希望/, "")
    .replace(/^渴望/, "")
    .replace(/^想要/, "")
    .replace(/^期盼/, "")
    .trim();

  if (text.length <= 24) {
    return text;
  }

  // 常見的利益句型 → 取前面的核心結果
  const patterns = [
    /^(.*?)(?:，|,)(?:在|並|並能|還能|也能)/,
    /^(.*?)(?:，|,)(?:讓|即可|就能|因此)/,
    /^(.*?)(?:，|,)(?:不用|不需要)/,
    /^(.*?)(?:，|,)(?:減少|降低|避免|省去|免去)/,
  ];

  for (const pattern of patterns) {
    const match = text.match(pattern);

    if (match?.[1]) {
      const title = match[1].trim();

      if (title.length >= 6 && title.length <= 24) {
        return title;
      }
    }
  }

  const firstClause = text
    .split(/[，,。]/)
    .map((part) => part.trim())
    .find((part) => part.length >= 6 && part.length <= 24);

  if (firstClause) {
    return firstClause;
  }

  // 如果沒有適合的斷點，不再硬切文字
  // 改用通用利益標題
  return "更容易達成你想要的結果";
}

function buildFeatures(
  input: ProductInput,
  research?: ResearchResult,
  strategy?: StrategyResult
): CopyItem[] {
  const features = unique(
    toList(input.features)
  ).slice(0, 6);

  if (features.length) {
    return features.map((feature) => ({
      title: limitText(
        feature,
        24
      ),
      description:
        buildFeatureDescription(
          feature,
          input,
          research,
          strategy
        ),
    }));
  }

  return [
    {
      title: "完整產品內容",
      description:
        "把完成目標所需要的重要內容集中整理，減少自行搜尋與比較的時間。",
    },
    {
      title: "清楚使用方式",
      description:
        "用簡單明確的步驟降低理解成本，讓第一次使用也能快速開始。",
    },
    {
      title: "針對目標使用者設計",
      description:
        `根據${getAudience(
          input,
          research
        )}的實際需求規劃內容與流程。`,
    },
  ];
}

function buildFeatureDescription(
  feature: string,
  input: ProductInput,
  research?: ResearchResult,
  strategy?: StrategyResult
): string {
  const value = removePunctuation(
    feature
  );

  if (
    value.includes("樂譜") ||
    isMusicEducation(
      input,
      research,
      strategy
    )
  ) {
    return "提供可以直接使用的樂譜內容，讓你不必另外搜尋或整理素材。";
  }

  if (
    value.includes("影片")
  ) {
    return "透過實際示範看見操作方式，比單靠文字或圖片更容易理解。";
  }

  if (
    value.includes("分段")
  ) {
    return "把完整內容拆成容易消化的步驟，降低一次學習大量內容的負擔。";
  }

  if (
    value.includes("初學者") ||
    value.includes("簡易")
  ) {
    return "降低第一次接觸時的難度，讓沒有深厚基礎的人也能比較容易開始。";
  }

  return limitText(
    `${value}，讓整體使用流程更簡單。`,
    90
  );
}

function buildSocialProof(
  input: ProductInput,
  research?: ResearchResult
): string[] {
  const proof: string[] = [];

  if (input.proof) {
    proof.push(
      clean(input.proof)
    );
  }

  const researchProof: string[] = [];

  proof.push(
    ...researchProof
  );

  return unique(
    proof
  ).slice(0, 4);
}

function buildFaq(
  input: ProductInput,
  research?: ResearchResult,
  strategy?: StrategyResult
): FAQItem[] {
  const rows: FAQItem[] = [
    {
      question: "這適合誰？",
      answer:
        `主要適合${getAudience(
          input,
          research
        )}。`,
    },
    {
      question: "我可以得到什麼？",
      answer:
        `${removePunctuation(
          getOutcome(
            input,
            research,
            strategy
          )
        )}。`,
    },
    {
      question: "它是怎麼運作的？",
      answer:
        `${removePunctuation(
          getMechanism(
            input,
            strategy
          )
        )}。`,
    },
  ];

  if (input.price) {
    rows.push({
      question: "價格是多少？",
      answer:
        `目前價格為 ${input.price}。`,
    });
  }

  const objections =
    research?.objections ?? [];

  const objectionFaqs =
    objections
      .slice(0, 2)
      .map(
        (
          objection
        ): FAQItem => ({
          question:
            convertObjectionToQuestion(
              objection
            ),
          answer:
            buildObjectionAnswer(
              objection,
              input,
              research,
              strategy
            ),
        })
      );

  rows.push(
    ...objectionFaqs
  );

  return rows.slice(0, 6);
}

function convertObjectionToQuestion(
  objection: string
): string {
  const text =
    removePunctuation(
      objection
    );

  if (
    text.includes("免費")
  ) {
    return "網路上有免費的替代方案，為什麼還需要購買？";
  }

  if (
    text.includes("零起點") ||
    text.includes("沒有基礎") ||
    text.includes("初學者")
  ) {
    return "完全沒有基礎也可以使用嗎？";
  }

  if (
    text.includes("影片") ||
    text.includes("自己")
  ) {
    return "如果使用時遇到問題，可以自己完成嗎？";
  }

  if (
    text.includes("15") ||
    text.includes("時間") ||
    text.includes("沒時間")
  ) {
    return "平常沒有很多時間，也適合嗎？";
  }

  if (
    text.includes("價格") ||
    text.includes("費用") ||
    text.includes("990")
  ) {
    return "為什麼值得這個價格？";
  }

  return limitText(
    `如果${text}，該怎麼辦？`,
    42
  );
}

function buildObjectionAnswer(
  objection: string,
  input: ProductInput,
  research?: ResearchResult,
  strategy?: StrategyResult
): string {
  const text =
    removePunctuation(
      objection
    );

  if (
    text.includes("免費")
  ) {
    return (
      removePunctuation(
        strategy?.differentiation ||
          "產品將重要內容、使用方法與實際成果整理在一起，降低自行搜尋與摸索的成本。"
      ) + "。"
    );
  }

  if (
    text.includes("零起點") ||
    text.includes("沒有基礎") ||
    text.includes("初學者")
  ) {
    return "內容會以容易理解與執行的方式設計，並搭配清楚的示範與步驟，降低第一次使用的門檻。";
  }

  if (
    text.includes("影片") ||
    text.includes("自己")
  ) {
    return "透過示範與分段內容，讓使用者可以反覆觀看與對照，減少需要自己摸索的地方。";
  }

  if (
    text.includes("15") ||
    text.includes("時間") ||
    text.includes("沒時間")
  ) {
    return "設計成可以利用零碎時間進行，不需要一次投入長時間，實際進度仍會依個人的基礎與練習狀況而不同。";
  }

  if (
    input.price &&
    (
      text.includes("價格") ||
      text.includes("費用") ||
      text.includes("990")
    )
  ) {
    return `目前價格為 ${input.price}，內容包含${toList(
      input.features
    ).slice(0, 3).join("、") || "完整的產品內容"}。`;
  }

  return "透過清楚的產品內容、使用方式與成果資訊，降低購買前的不確定感。";
}

function buildFinalTitle(
  input: ProductInput,
  research?: ResearchResult,
  strategy?: StrategyResult
): string {
  if (
    strategy?.ctaMode === "booking"
  ) {
    return "準備好開始你的下一步了嗎？";
  }

  if (
    isMusicEducation(
      input,
      research,
      strategy
    )
  ) {
    return "現在，就開始彈你真正喜歡的歌";
  }

  if (
    isEducationLike(
      input,
      research,
      strategy
    )
  ) {
    return "現在，就開始學你真正想學的";
  }

  return "準備好開始了嗎？";
}

function buildFinalDescription(
  input: ProductInput,
  research?: ResearchResult,
  strategy?: StrategyResult
): string {
  const outcome =
    removePunctuation(
      getOutcome(
        input,
        research,
        strategy
      )
    );

  if (input.price) {
    return `現在以 ${input.price} 開始，${outcome}。`;
  }

  return `現在開始，${outcome}。`;
}

export function writeCopy(
  engineInput: CopyEngineInput
): CopyResult {
  const {
    input,
    research,
    strategy,
  } = engineInput;

  const heroTitle =
    buildHeroTitle(
      input,
      research,
      strategy
    );

  const heroDescription =
    buildHeroDescription(
      input,
      research,
      strategy
    );

  const primaryCta =
    getCta(strategy);

  const benefits =
    buildBenefits(
      input,
      research,
      strategy
    );

  const features =
    buildFeatures(
      input,
      research,
      strategy
    );

  const socialProof =
    buildSocialProof(
      input,
      research
    );

  const faq =
    buildFaq(
      input,
      research,
      strategy
    );

  const finalTitle =
    buildFinalTitle(
      input,
      research,
      strategy
    );

  const finalDescription =
    buildFinalDescription(
      input,
      research,
      strategy
    );

  return {
    heroTitle: polishPunctuation(
      heroTitle
    ),

    heroDescription: polishPunctuation(
      heroDescription
    ),

    primaryCta: polishPunctuation(
      primaryCta
    ),

    benefits:
      benefits.map(normalizeCopyItem),

    features:
      features.map(normalizeCopyItem),

    socialProof:
      socialProof.map(polishPunctuation),

    faq:
      faq.map(normalizeFaqItem),

    finalTitle: polishPunctuation(
      finalTitle
    ),

    finalDescription: polishPunctuation(
      finalDescription
    ),

    finalCta: polishPunctuation(
      primaryCta
    ),
  };
}

export default writeCopy;
