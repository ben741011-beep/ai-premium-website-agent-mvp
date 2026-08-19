import type { WebsiteSpec } from "./types";

export function generateMockWebsite(input: {
  productName: string;
  description: string;
  price: string;
  audience: string;
  style: string;
}): WebsiteSpec {
  return {
    brand: {
      name: input.productName,
      category: "Premium",
    },

    theme: {
      style: input.style,
      background: "#f7f7f5",
      foreground: "#111111",
      accent: "#111111",
    },

    hero: {
      eyebrow: "PREMIUM EXPERIENCE",
      title: input.productName,
      description: input.description,
      cta: "立即開始",
    },

    benefits: [
      {
        title: "專業設計",
        description:
          "從使用者真正需要的角度出發，打造更好的體驗。",
      },
      {
        title: "簡單直覺",
        description:
          "清楚、簡單、不需要複雜的學習流程。",
      },
      {
        title: "高品質成果",
        description:
          "讓使用者用更少時間獲得更好的成果。",
      },
    ],

    features: [
      {
        title: "Designed for real people",
        description:
          "每一個細節都針對實際使用情境進行設計。",
      },
      {
        title: "Premium experience",
        description:
          "從第一眼到實際使用，都維持一致的高品質體驗。",
      },
      {
        title: "Made to deliver",
        description:
          "不只是好看，更重要的是幫助使用者達成目標。",
      },
    ],

    socialProof: [
      "受到重視品質與體驗的使用者信賴。",
    ],

    pricing: {
      label: "Premium Investment",
      price: input.price,
      description:
        "選擇適合你的方案，開始獲得更好的使用體驗。",
      cta: "立即開始",
    },

    faq: [
      {
        question: "這個產品適合誰？",
        answer: `特別適合${input.audience}。`,
      },
      {
        question: "這個產品可以帶來什麼幫助？",
        answer:
          "透過清楚的產品價值與完整體驗，幫助使用者更有效率地達成目標。",
      },
      {
        question: "價格是多少？",
        answer: `目前價格為 ${input.price}。`,
      },
    ],

    finalCta: {
      title: `開始使用 ${input.productName}`,
      description:
        "現在就開始體驗完整的 Premium experience。",
      cta: "立即開始",
    },

    secondaryPath: {
      title: "需要客製化協助？",
      description:
        "告訴我們你的需求，我們會提供更適合的建議方案。",
      cta: "詢問客製化",
    },
  };
}
