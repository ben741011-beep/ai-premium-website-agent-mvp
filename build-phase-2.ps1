# ============================================================
# AI Premium Website Agent
# Phase 2 Builder
#
# Demo Agent Pipeline:
#
# Product Input
#      ↓
# Research
#      ↓
# Strategy
#      ↓
# Blueprint
#      ↓
# Copy
#      ↓
# WebsiteSpec
#      ↓
# Premium Website
#
# No API Key required.
# PowerShell 5.1 compatible.
# ============================================================

$ErrorActionPreference = "Stop"

$root = (Get-Location).Path

if (!(Test-Path -LiteralPath (Join-Path $root "package.json"))) {
    Write-Host ""
    Write-Host "ERROR: package.json not found." -ForegroundColor Red
    Write-Host "Please run this script inside:" -ForegroundColor Yellow
    Write-Host "F:\ai\ai-premium-website-agent-mvp" -ForegroundColor Yellow
    exit 1
}

$utf8NoBom = New-Object System.Text.UTF8Encoding($false)

function Write-Utf8File {
    param(
        [string]$Path,
        [string]$Content
    )

    $parent = Split-Path -Parent $Path

    if (!(Test-Path -LiteralPath $parent)) {
        New-Item -ItemType Directory -Force -Path $parent | Out-Null
    }

    [System.IO.File]::WriteAllText(
        $Path,
        $Content,
        $utf8NoBom
    )

    Write-Host "  CREATED: $Path" -ForegroundColor Green
}

Write-Host ""
Write-Host "==============================================" -ForegroundColor Cyan
Write-Host " AI PREMIUM WEBSITE AGENT" -ForegroundColor Cyan
Write-Host " PHASE 2 BUILDER" -ForegroundColor Cyan
Write-Host "==============================================" -ForegroundColor Cyan
Write-Host ""

# ============================================================
# 1. TYPES
# ============================================================

Write-Host "[1/8] Creating Agent types..." -ForegroundColor Yellow

Write-Utf8File (Join-Path $root "lib\ai\types.ts") @'
export type ProductInput = {
  productName: string;
  description: string;
  price: string;
  audience: string;
  style: string;
};

export type ResearchResult = {
  product: string;
  category: string;
  audience: string;
  painPoints: string[];
  desires: string[];
  buyingReasons: string[];
  differentiation: string[];
};

export type StrategyResult = {
  positioning: string;
  valueProposition: string;
  corePromise: string;
  offer: string[];
  primaryCTA: string;
  secondaryCTA: string;
};

export type BlueprintSection = {
  type: string;
  purpose: string;
};

export type BlueprintResult = {
  sections: BlueprintSection[];
};

export type CopyResult = {
  heroTitle: string;
  heroDescription: string;

  benefits: {
    title: string;
    description: string;
  }[];

  features: {
    title: string;
    description: string;
  }[];

  faq: {
    question: string;
    answer: string;
  }[];

  finalTitle: string;
  finalDescription: string;
};

export type AgentRun = {
  research: ResearchResult;
  strategy: StrategyResult;
  blueprint: BlueprintResult;
  copy: CopyResult;
  website: any;
};
'@

# ============================================================
# 2. RESEARCH AGENT
# ============================================================

Write-Host "[2/8] Creating Research Agent..." -ForegroundColor Yellow

Write-Utf8File (Join-Path $root "lib\ai\research.ts") @'
import { ResearchResult } from "./types";

function detectCategory(
  productName: string,
  description: string
): string {
  const text = `${productName} ${description}`.toLowerCase();

  if (
    text.includes("樂譜") ||
    text.includes("鋼琴") ||
    text.includes("音樂") ||
    text.includes("music") ||
    text.includes("piano")
  ) {
    return "音樂教育 / 數位內容";
  }

  if (
    text.includes("寵物") ||
    text.includes("狗") ||
    text.includes("貓") ||
    text.includes("美容")
  ) {
    return "寵物服務";
  }

  if (
    text.includes("課程") ||
    text.includes("教學") ||
    text.includes("course")
  ) {
    return "教育 / 線上課程";
  }

  if (
    text.includes("咖啡") ||
    text.includes("食品") ||
    text.includes("蛋糕") ||
    text.includes("甜點")
  ) {
    return "食品 / 消費產品";
  }

  if (
    text.includes("軟體") ||
    text.includes("app") ||
    text.includes("軟件") ||
    text.includes("saas")
  ) {
    return "軟體 / 數位服務";
  }

  return "專業產品 / 服務";
}

function getDefaultAudience(category: string): string {
  if (category === "音樂教育 / 數位內容") {
    return "希望提升演奏能力與音樂表現力的學生與老師";
  }

  if (category === "寵物服務") {
    return "重視寵物品質生活、同時希望節省時間的飼主";
  }

  if (category === "教育 / 線上課程") {
    return "希望快速學會技能並得到實際成果的學習者";
  }

  if (category === "食品 / 消費產品") {
    return "重視品質、體驗與便利性的消費者";
  }

  if (category === "軟體 / 數位服務") {
    return "希望提升效率並降低工作成本的使用者";
  }

  return "正在尋找專業、高品質解決方案的潛在客戶";
}

function getPainPoints(category: string): string[] {
  if (category === "音樂教育 / 數位內容") {
    return [
      "很難找到符合自己程度的優質曲目",
      "網路上的樂譜品質參差不齊",
      "想演奏有特色的作品卻不知道去哪裡找",
      "老師需要花時間尋找適合學生的教材"
    ];
  }

  if (category === "寵物服務") {
    return [
      "工作忙碌，沒有時間安排寵物美容",
      "接送寵物需要額外花時間",
      "部分寵物不喜歡陌生環境",
      "希望找到值得信任的專業服務"
    ];
  }

  if (category === "教育 / 線上課程") {
    return [
      "不知道從哪裡開始學習",
      "資訊太多，很難找到有效的方法",
      "缺乏系統化學習路徑",
      "希望學習後能真正應用"
    ];
  }

  if (category === "食品 / 消費產品") {
    return [
      "市面上的選擇太多",
      "品質難以判斷",
      "希望購買前就知道產品特色",
      "不想浪費時間嘗試不適合自己的產品"
    ];
  }

  if (category === "軟體 / 數位服務") {
    return [
      "現有流程浪費大量時間",
      "工具太複雜需要學習成本",
      "資料與工作流程分散",
      "希望更快完成真正重要的工作"
    ];
  }

  return [
    "不知道如何快速找到適合自己的解決方案",
    "現有選擇品質不一致",
    "需要花很多時間比較與研究",
    "希望得到更專業可靠的結果"
  ];
}

export function researchProduct(input: {
  productName: string;
  description: string;
  audience: string;
}): ResearchResult {
  const category = detectCategory(
    input.productName,
    input.description
  );

  const audience =
    input.audience.trim() ||
    getDefaultAudience(category);

  const painPoints = getPainPoints(category);

  return {
    product: input.productName,
    category,
    audience,

    painPoints,

    desires: [
      "更高品質的結果",
      "更簡單的使用方式",
      "節省搜尋與決策時間",
      "可以立即看到成果"
    ],

    buyingReasons: [
      "專業品質",
      "可信任",
      "使用方便",
      "能解決實際問題"
    ],

    differentiation: [
      "針對特定客群設計",
      "專注實際使用情境",
      "高品質產品體驗",
      "清楚的價值與成果"
    ]
  };
}
'@

# ============================================================
# 3. STRATEGY AGENT
# ============================================================

Write-Host "[3/8] Creating Strategy Agent..." -ForegroundColor Yellow

Write-Utf8File (Join-Path $root "lib\ai\strategy.ts") @'
import { ResearchResult } from "./types";

export function createStrategy(
  research: ResearchResult
) {
  let positioning = "";
  let valueProposition = "";
  let corePromise = "";
  let primaryCTA = "立即開始";
  let secondaryCTA = "了解更多";

  if (research.category === "音樂教育 / 數位內容") {
    positioning =
      `專為 ${research.audience} 挑選與設計的高品質音樂內容`;

    valueProposition =
      "不用花大量時間搜尋，就能找到適合程度、值得演奏的優質曲目。";

    corePromise =
      "讓每一次練習，都更接近你真正想演奏的音樂。";

    primaryCTA = "立即取得樂譜";
    secondaryCTA = "查看曲目";
  }

  else if (research.category === "寵物服務") {
    positioning =
      `為 ${research.audience} 提供更便利的專業寵物服務`;

    valueProposition =
      "把專業服務帶到你身邊，省下接送與等待的時間。";

    corePromise =
      "讓寵物獲得專業照顧，也讓主人少一點忙亂。";

    primaryCTA = "立即預約";
    secondaryCTA = "了解服務";
  }

  else if (research.category === "教育 / 線上課程") {
    positioning =
      `為 ${research.audience} 打造清楚、有效率的學習路徑`;

    valueProposition =
      "不用在大量資訊中迷路，用系統化的方法快速掌握真正重要的能力。";

    corePromise =
      "從不知道怎麼開始，到真正做出成果。";

    primaryCTA = "開始學習";
    secondaryCTA = "查看課程";
  }

  else if (research.category === "食品 / 消費產品") {
    positioning =
      `為 ${research.audience} 精心打造的高品質產品`;

    valueProposition =
      "把品質、體驗與便利放在一起，讓選擇變得更簡單。";

    corePromise =
      "少一點選擇焦慮，多一點真正值得的體驗。";

    primaryCTA = "立即購買";
    secondaryCTA = "了解產品";
  }

  else if (research.category === "軟體 / 數位服務") {
    positioning =
      `幫助 ${research.audience} 更快完成重要工作的數位工具`;

    valueProposition =
      "把複雜流程變簡單，讓你把時間花在真正有價值的事情上。";

    corePromise =
      "更少操作，更少等待，更快完成工作。";

    primaryCTA = "立即開始";
    secondaryCTA = "查看功能";
  }

  else {
    positioning =
      `為 ${research.audience} 打造的專業解決方案`;

    valueProposition =
      "以更簡單、更專業的方式，幫助你節省時間並獲得更好的結果。";

    corePromise =
      "不用花大量時間摸索，就能快速開始並得到高品質成果。";
  }

  return {
    positioning,
    valueProposition,
    corePromise,

    offer: [
      "專業設計的產品體驗",
      "立即開始使用",
      "清楚的使用方式",
      "針對目標客群設計"
    ],

    primaryCTA,
    secondaryCTA
  };
}
'@

# ============================================================
# 4. BLUEPRINT AGENT
# ============================================================

Write-Host "[4/8] Creating Blueprint Agent..." -ForegroundColor Yellow

Write-Utf8File (Join-Path $root "lib\ai\blueprint.ts") @'
import { BlueprintResult } from "./types";

export function createBlueprint(): BlueprintResult {
  return {
    sections: [
      {
        type: "hero",
        purpose:
          "第一眼說清楚產品是什麼、適合誰、能解決什麼問題。"
      },
      {
        type: "benefits",
        purpose:
          "讓訪客快速理解購買後可以得到的核心成果。"
      },
      {
        type: "features",
        purpose:
          "用具體特色建立產品可信度。"
      },
      {
        type: "pricing",
        purpose:
          "清楚呈現價格與購買行動。"
      },
      {
        type: "faq",
        purpose:
          "處理購買前最常見的疑慮。"
      },
      {
        type: "cta",
        purpose:
          "在頁面最後再次促成轉換。"
      }
    ]
  };
}
'@

# ============================================================
# 5. COPY AGENT
# ============================================================

Write-Host "[5/8] Creating Copy Agent..." -ForegroundColor Yellow

Write-Utf8File (Join-Path $root "lib\ai\copy.ts") @'
import { ResearchResult, StrategyResult } from "./types";

export function writeCopy(
  research: ResearchResult,
  strategy: StrategyResult,
  productName: string
) {
  return {
    heroTitle:
      strategy.corePromise,

    heroDescription:
      `${productName} 專為 ${research.audience} 設計。${strategy.valueProposition}`,

    benefits: [
      {
        title: "為你真正需要的情境設計",
        description:
          `針對 ${research.audience} 的實際需求打造，而不是提供一個誰都適用的普通方案。`
      },
      {
        title: "省下搜尋與摸索時間",
        description:
          research.painPoints[0]
      },
      {
        title: "專注在真正重要的成果",
        description:
          research.desires[0]
      }
    ],

    features: [
      {
        title: "專業品質",
        description:
          "從產品內容到使用體驗，都以一致的專業標準打造。"
      },
      {
        title: "針對目標客群",
        description:
          `專門為 ${research.audience} 的使用情境設計。`
      },
      {
        title: "立即開始",
        description:
          "降低開始使用的門檻，不需要複雜設定。"
      }
    ],

    faq: [
      {
        question: "這個產品適合誰？",
        answer:
          `主要適合 ${research.audience}。`
      },
      {
        question: "為什麼值得選擇？",
        answer:
          `因為它直接針對使用者最常遇到的問題：${research.painPoints[0]}。`
      },
      {
        question: "購買後多久可以開始？",
        answer:
          "完成購買後即可開始使用。"
      }
    ],

    finalTitle:
      strategy.corePromise,

    finalDescription:
      "現在就開始，把下一個目標變成真正的成果。"
  };
}
'@

# ============================================================
# 6. WEBSITE GENERATOR
# ============================================================

Write-Host "[6/8] Creating Website Generator..." -ForegroundColor Yellow

Write-Utf8File (Join-Path $root "lib\ai\generate.ts") @'
import {
  ProductInput,
  AgentRun
} from "./types";

import { researchProduct } from "./research";
import { createStrategy } from "./strategy";
import { createBlueprint } from "./blueprint";
import { writeCopy } from "./copy";

export function generateWebsite(
  input: ProductInput
): AgentRun {
  const research = researchProduct({
    productName: input.productName,
    description: input.description,
    audience: input.audience
  });

  const strategy = createStrategy(research);

  const blueprint = createBlueprint();

  const copy = writeCopy(
    research,
    strategy,
    input.productName
  );

  const website = {
    theme: {
      style: input.style || "Premium",
      background: "#f7f7f5",
      foreground: "#111111",
      accent: "#111111"
    },

    hero: {
      eyebrow: research.category.toUpperCase(),
      title: copy.heroTitle,
      description: copy.heroDescription,
      cta: strategy.primaryCTA
    },

    benefits: copy.benefits,

    features: copy.features,

    pricing: {
      label: "ONE-TIME PURCHASE",
      price: input.price || "NT$990",
      description:
        strategy.valueProposition,
      cta: strategy.primaryCTA
    },

    faq: copy.faq,

    finalCta: {
      title: copy.finalTitle,
      description: copy.finalDescription,
      cta: strategy.primaryCTA
    }
  };

  return {
    research,
    strategy,
    blueprint,
    copy,
    website
  };
}
'@

# ============================================================
# 7. API ROUTE
# ============================================================

Write-Host "[7/8] Updating API..." -ForegroundColor Yellow

Write-Utf8File (Join-Path $root "app\api\generate\route.ts") @'
import { NextResponse } from "next/server";
import { generateWebsite } from "@/lib/ai/generate";

export async function POST(request: Request) {
  try {
    const body = await request.json();

    if (
      !body.productName ||
      !body.description
    ) {
      return NextResponse.json(
        {
          error:
            "Product name and description are required."
        },
        {
          status: 400
        }
      );
    }

    const result = generateWebsite({
      productName: body.productName,
      description: body.description,
      price: body.price || "",
      audience: body.audience || "",
      style: body.style || "Premium"
    });

    return NextResponse.json({
      success: true,
      mode: "demo-agent",
      ...result
    });

  } catch (error) {
    console.error(error);

    return NextResponse.json(
      {
        error: "Unable to generate website."
      },
      {
        status: 500
      }
    );
  }
}
'@

# ============================================================
# 8. AGENT PIPELINE COMPONENT
# ============================================================

Write-Host "[8/8] Creating Agent Pipeline UI..." -ForegroundColor Yellow

Write-Utf8File (Join-Path $root "components\agent\AgentPipeline.tsx") @'
"use client";

import { useState } from "react";

type Props = {
  data: any;
};

const steps = [
  {
    key: "research",
    number: "01",
    title: "Research",
    description: "Understand the product and customer."
  },
  {
    key: "strategy",
    number: "02",
    title: "Strategy",
    description: "Create positioning and conversion strategy."
  },
  {
    key: "blueprint",
    number: "03",
    title: "Blueprint",
    description: "Plan the structure of the website."
  },
  {
    key: "copy",
    number: "04",
    title: "Copy",
    description: "Write conversion-focused copy."
  }
];

function Card({
  title,
  children
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-black/10 bg-white p-5">
      <h4 className="mb-4 text-sm font-semibold uppercase tracking-widest">
        {title}
      </h4>

      {children}
    </div>
  );
}

export default function AgentPipeline({
  data
}: Props) {
  const [open, setOpen] = useState<string | null>(
    "research"
  );

  return (
    <div className="space-y-4">
      {steps.map((step) => {
        const active = open === step.key;

        return (
          <div
            key={step.key}
            className="overflow-hidden rounded-3xl border border-black/10 bg-white"
          >
            <button
              type="button"
              onClick={() =>
                setOpen(active ? null : step.key)
              }
              className="flex w-full items-center gap-5 p-6 text-left"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-black text-sm text-white">
                {step.number}
              </div>

              <div className="flex-1">
                <div className="font-semibold">
                  {step.title}
                </div>

                <div className="mt-1 text-sm text-black/50">
                  {step.description}
                </div>
              </div>

              <div className="text-black/40">
                {active ? "−" : "+"}
              </div>
            </button>

            {active && (
              <div className="border-t border-black/10 bg-[#fafafa] p-6">
                {step.key === "research" && (
                  <div className="grid gap-4 md:grid-cols-2">
                    <Card title="Category">
                      <p>{data.research.category}</p>
                    </Card>

                    <Card title="Target Customer">
                      <p>{data.research.audience}</p>
                    </Card>

                    <Card title="Pain Points">
                      <ul className="space-y-2 text-sm">
                        {data.research.painPoints.map(
                          (item: string) => (
                            <li key={item}>• {item}</li>
                          )
                        )}
                      </ul>
                    </Card>

                    <Card title="Desires">
                      <ul className="space-y-2 text-sm">
                        {data.research.desires.map(
                          (item: string) => (
                            <li key={item}>• {item}</li>
                          )
                        )}
                      </ul>
                    </Card>
                  </div>
                )}

                {step.key === "strategy" && (
                  <div className="grid gap-4 md:grid-cols-2">
                    <Card title="Positioning">
                      <p>{data.strategy.positioning}</p>
                    </Card>

                    <Card title="Value Proposition">
                      <p>{data.strategy.valueProposition}</p>
                    </Card>

                    <Card title="Core Promise">
                      <p>{data.strategy.corePromise}</p>
                    </Card>

                    <Card title="Primary CTA">
                      <p className="font-semibold">
                        {data.strategy.primaryCTA}
                      </p>
                    </Card>
                  </div>
                )}

                {step.key === "blueprint" && (
                  <div className="grid gap-3">
                    {data.blueprint.sections.map(
                      (section: any) => (
                        <div
                          key={section.type}
                          className="rounded-xl border border-black/10 bg-white p-4"
                        >
                          <div className="font-semibold capitalize">
                            {section.type}
                          </div>

                          <div className="mt-1 text-sm text-black/60">
                            {section.purpose}
                          </div>
                        </div>
                      )
                    )}
                  </div>
                )}

                {step.key === "copy" && (
                  <div className="space-y-4">
                    <Card title="Hero">
                      <h3 className="text-xl font-semibold">
                        {data.copy.heroTitle}
                      </h3>

                      <p className="mt-2 text-sm text-black/60">
                        {data.copy.heroDescription}
                      </p>
                    </Card>

                    <Card title="Benefits">
                      <div className="space-y-4">
                        {data.copy.benefits.map(
                          (item: any) => (
                            <div key={item.title}>
                              <div className="font-semibold">
                                {item.title}
                              </div>

                              <div className="mt-1 text-sm text-black/60">
                                {item.description}
                              </div>
                            </div>
                          )
                        )}
                      </div>
                    </Card>
                  </div>
                )}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
'@

# ============================================================
# UPDATE CREATE PAGE
# ============================================================

Write-Host ""
Write-Host "Updating Create page..." -ForegroundColor Yellow

Write-Utf8File (Join-Path $root "app\create\page.tsx") @'
"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import AgentPipeline from "@/components/agent/AgentPipeline";

export default function CreatePage() {
  const router = useRouter();

  const [form, setForm] = useState({
    productName: "",
    description: "",
    price: "",
    audience: "",
    style: "Premium"
  });

  const [loading, setLoading] = useState(false);
  const [agentData, setAgentData] = useState<any>(null);
  const [error, setError] = useState("");

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    setLoading(true);
    setError("");
    setAgentData(null);

    try {
      const response = await fetch(
        "/api/generate",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify(form)
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.error || "Generation failed."
        );
      }

      setAgentData(result);

      localStorage.setItem(
        "website-spec",
        JSON.stringify(result.website)
      );

      localStorage.setItem(
        "agent-run",
        JSON.stringify(result)
      );

    } catch (err: any) {
      setError(
        err?.message ||
          "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#f7f7f5]">
      <div className="mx-auto max-w-6xl px-6 py-16">
        <div className="max-w-3xl">
          <a
            href="/"
            className="text-sm text-black/50"
          >
            ← AI Premium Website Agent
          </a>

          <div className="mt-12">
            <div className="text-sm font-semibold uppercase tracking-widest text-black/40">
              Create Website
            </div>

            <h1 className="mt-4 text-5xl font-semibold tracking-tight">
              Turn your product into a premium website.
            </h1>

            <p className="mt-5 text-lg leading-8 text-black/60">
              Tell us what you sell. The Agent will analyze
              the product, define the customer strategy,
              create the page blueprint and write the copy.
            </p>
          </div>
        </div>

        <form
          onSubmit={handleSubmit}
          className="mt-12 grid gap-8 lg:grid-cols-[1fr_1fr]"
        >
          <div className="rounded-3xl border border-black/10 bg-white p-8">
            <div className="space-y-6">
              <div>
                <label className="text-sm font-semibold">
                  Product / Business Name
                </label>

                <input
                  required
                  value={form.productName}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      productName: e.target.value
                    })
                  }
                  placeholder="例如：Premium Piano Sheet Music"
                  className="mt-2 w-full rounded-2xl border border-black/10 px-4 py-4 outline-none focus:border-black"
                />
              </div>

              <div>
                <label className="text-sm font-semibold">
                  Describe your product
                </label>

                <textarea
                  required
                  value={form.description}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      description: e.target.value
                    })
                  }
                  placeholder="你賣什麼？有什麼特色？為什麼客戶需要它？"
                  rows={6}
                  className="mt-2 w-full rounded-2xl border border-black/10 px-4 py-4 outline-none focus:border-black"
                />
              </div>

              <div>
                <label className="text-sm font-semibold">
                  Target Customer
                </label>

                <input
                  value={form.audience}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      audience: e.target.value
                    })
                  }
                  placeholder="例如：中高階鋼琴學生"
                  className="mt-2 w-full rounded-2xl border border-black/10 px-4 py-4 outline-none focus:border-black"
                />
              </div>

              <div>
                <label className="text-sm font-semibold">
                  Price
                </label>

                <input
                  value={form.price}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      price: e.target.value
                    })
                  }
                  placeholder="例如：NT$990"
                  className="mt-2 w-full rounded-2xl border border-black/10 px-4 py-4 outline-none focus:border-black"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-full bg-black px-6 py-4 font-semibold text-white disabled:opacity-50"
              >
                {loading
                  ? "AI Agent is thinking..."
                  : "Analyze & Generate Website →"}
              </button>

              {error && (
                <div className="rounded-2xl bg-red-50 p-4 text-sm text-red-700">
                  {error}
                </div>
              )}
            </div>
          </div>

          <div>
            {!agentData && !loading && (
              <div className="flex min-h-[500px] items-center justify-center rounded-3xl border border-dashed border-black/20 p-8 text-center">
                <div>
                  <div className="text-4xl">✦</div>

                  <h2 className="mt-4 text-xl font-semibold">
                    Your AI Agent will appear here
                  </h2>

                  <p className="mt-2 text-sm leading-6 text-black/50">
                    Research → Strategy → Blueprint → Copy
                  </p>
                </div>
              </div>
            )}

            {loading && (
              <div className="rounded-3xl border border-black/10 bg-white p-8">
                <div className="text-sm font-semibold uppercase tracking-widest text-black/40">
                  AI Agent
                </div>

                <div className="mt-8 space-y-5">
                  {[
                    "Understanding your product",
                    "Identifying customer pain points",
                    "Creating positioning",
                    "Building conversion strategy",
                    "Planning website structure",
                    "Writing website copy"
                  ].map((item) => (
                    <div
                      key={item}
                      className="flex items-center gap-3"
                    >
                      <div className="h-2 w-2 rounded-full bg-black" />
                      <span>{item}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {agentData && (
              <div className="space-y-6">
                <div className="rounded-3xl border border-black/10 bg-black p-8 text-white">
                  <div className="text-sm uppercase tracking-widest text-white/50">
                    Agent Complete
                  </div>

                  <h2 className="mt-3 text-2xl font-semibold">
                    Strategy created successfully.
                  </h2>

                  <p className="mt-3 text-sm leading-6 text-white/60">
                    Review the Agent decisions below before
                    opening the generated website.
                  </p>
                </div>

                <AgentPipeline data={agentData} />

                <button
                  type="button"
                  onClick={() =>
                    router.push(
                      "/project/demo/preview"
                    )
                  }
                  className="w-full rounded-full bg-black px-6 py-4 font-semibold text-white"
                >
                  Open Premium Website →
                </button>
              </div>
            )}
          </div>
        </form>
      </div>
    </main>
  );
}
'@

# ============================================================
# FINAL CHECK
# ============================================================

Write-Host ""
Write-Host "==============================================" -ForegroundColor Green
Write-Host " PHASE 2 BUILD COMPLETE" -ForegroundColor Green
Write-Host "==============================================" -ForegroundColor Green
Write-Host ""

Write-Host "Created / updated:" -ForegroundColor Cyan

Write-Host "  lib/ai/types.ts"
Write-Host "  lib/ai/research.ts"
Write-Host "  lib/ai/strategy.ts"
Write-Host "  lib/ai/blueprint.ts"
Write-Host "  lib/ai/copy.ts"
Write-Host "  lib/ai/generate.ts"
Write-Host "  app/api/generate/route.ts"
Write-Host "  components/agent/AgentPipeline.tsx"
Write-Host "  app/create/page.tsx"

Write-Host ""
Write-Host "No API key required." -ForegroundColor Yellow
Write-Host ""
Write-Host "Run:"
Write-Host "  npm.cmd run dev" -ForegroundColor Cyan
Write-Host ""
Write-Host "Open:"
Write-Host "  http://localhost:3000/create" -ForegroundColor Cyan
Write-Host ""