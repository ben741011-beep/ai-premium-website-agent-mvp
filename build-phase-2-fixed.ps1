$ErrorActionPreference = "Stop"

$root = (Get-Location).Path

Write-Host ""
Write-Host "============================================"
Write-Host " AI Premium Website Agent"
Write-Host " Phase 2 FIXED BUILD"
Write-Host "============================================"
Write-Host ""

function Write-Utf8NoBom {
    param(
        [string]$Path,
        [string]$Content
    )

    $full = Join-Path $root $Path
    $dir = Split-Path $full -Parent

    if (-not (Test-Path $dir)) {
        New-Item -ItemType Directory -Force -Path $dir | Out-Null
    }

    $utf8 = New-Object System.Text.UTF8Encoding($false)
    [System.IO.File]::WriteAllText($full, $Content, $utf8)

    Write-Host "Wrote $Path"
}

# ------------------------------------------------------------
# lib/ai/types.ts
# ------------------------------------------------------------

Write-Utf8NoBom "lib/ai/types.ts" @'
export type ProductInput = {
  productName: string;
  description: string;
  audience: string;
  price?: string;
  category?: string;
  features?: string;
  benefits?: string;
  proof?: string;
  tone?: string;
  goal?: string;
};

export type ResearchResult = {
  audience: string;
  category: string;
  positioning: string;
  painPoints: string[];
  desires: string[];
  objections: string[];
  buyingTriggers: string[];
  competitiveAngle: string;
};

export type StrategyResult = {
  positioning: string;
  promise: string;
  mechanism: string;
  differentiation: string;
  conversionStrategy: string[];
  funnel: string[];
};

export type WebsiteBlueprint = {
  sections: string[];
  heroGoal: string;
  trustGoal: string;
  benefitGoal: string;
  objectionGoal: string;
  ctaGoal: string;
};

export type CopyResult = {
  heroTitle: string;
  heroDescription: string;
  primaryCta: string;
  benefits: string[];
  features: string[];
  socialProof: string[];
  faq: {
    question: string;
    answer: string;
  }[];
  finalTitle: string;
  finalDescription: string;
  finalCta: string;
};

export type WebsiteSpec = {
  brand: {
    name: string;
    category: string;
  };
  hero: {
    title: string;
    description: string;
    cta: string;
  };
  benefits: string[];
  features: string[];
  socialProof: string[];
  faq: {
    question: string;
    answer: string;
  }[];
  finalCta: {
    title: string;
    description: string;
    cta: string;
  };
};

export type AgentRun = {
  input: ProductInput;
  research: ResearchResult;
  strategy: StrategyResult;
  blueprint: WebsiteBlueprint;
  copy: CopyResult;
  website: WebsiteSpec;
};
'@

# ------------------------------------------------------------
# lib/ai/research.ts
# ------------------------------------------------------------

Write-Utf8NoBom "lib/ai/research.ts" @'
import type { ProductInput, ResearchResult } from "./types";

export function runResearch(input: ProductInput): ResearchResult {
  const text = [
    input.productName,
    input.description,
    input.audience,
    input.features || "",
    input.benefits || "",
    input.category || "",
  ]
    .join(" ")
    .toLowerCase();

  const category = input.category?.trim() || inferCategory(text);

  const audience =
    input.audience?.trim() ||
    "People who want a simpler and more effective solution";

  const painPoints = [
    "Too much time is spent figuring out what to do next.",
    "Existing solutions often feel generic or complicated.",
    "It is difficult to know which option is actually worth paying for.",
  ];

  const desires = [
    "A clear path from problem to result.",
    "A premium experience that feels trustworthy.",
    "A solution that is easy to understand and easy to use.",
  ];

  const objections = [
    "Will this actually work for me?",
    "Is it worth the price?",
    "How is this different from other options?",
  ];

  const buyingTriggers = [
    "Clear outcome",
    "Simple explanation",
    "Visible proof",
    "Low-friction next step",
  ];

  let positioning =
    `${input.productName} is positioned as a focused ${category} solution for ${audience}.`;

  if (input.benefits?.trim()) {
    positioning =
      `${input.productName} helps ${audience} achieve ${input.benefits.trim()}.`;
  }

  return {
    audience,
    category,
    positioning,
    painPoints,
    desires,
    objections,
    buyingTriggers,
    competitiveAngle:
      "Lead with the transformation and mechanism instead of competing only on price or feature count.",
  };
}

function inferCategory(text: string): string {
  if (
    text.includes("music") ||
    text.includes("song") ||
    text.includes("sheet") ||
    text.includes("樂譜")
  ) {
    return "music education";
  }

  if (
    text.includes("course") ||
    text.includes("lesson") ||
    text.includes("教學")
  ) {
    return "education";
  }

  if (
    text.includes("software") ||
    text.includes("app") ||
    text.includes("saas")
  ) {
    return "software";
  }

  if (
    text.includes("template") ||
    text.includes("design")
  ) {
    return "digital product";
  }

  return "product or service";
}
'@

# ------------------------------------------------------------
# lib/ai/strategy.ts
# ------------------------------------------------------------

Write-Utf8NoBom "lib/ai/strategy.ts" @'
import type { ResearchResult, StrategyResult } from "./types";

export function buildStrategy(
  research: ResearchResult
): StrategyResult {
  return {
    positioning:
      research.positioning,

    promise:
      `Help ${research.audience} move from uncertainty to a clear, useful result.`,

    mechanism:
      "Combine a focused offer, clear explanation, proof, benefits and a low-friction call to action.",

    differentiation:
      research.competitiveAngle,

    conversionStrategy: [
      "Start with the desired outcome.",
      "Make the audience immediately recognize the problem.",
      "Explain why the product is different.",
      "Translate features into practical benefits.",
      "Reduce objections before asking for the purchase.",
      "End with one clear primary CTA.",
    ],

    funnel: [
      "Attention",
      "Problem recognition",
      "Desired outcome",
      "Solution",
      "Benefits",
      "Proof",
      "Objection handling",
      "Call to action",
    ],
  };
}
'@

# ------------------------------------------------------------
# lib/ai/blueprint.ts
# ------------------------------------------------------------

Write-Utf8NoBom "lib/ai/blueprint.ts" @'
import type {
  ResearchResult,
  StrategyResult,
  WebsiteBlueprint,
} from "./types";

export function buildBlueprint(
  research: ResearchResult,
  strategy: StrategyResult
): WebsiteBlueprint {
  return {
    sections: [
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

    heroGoal:
      "Immediately communicate who the product is for and what result it provides.",

    trustGoal:
      "Reduce uncertainty with proof, specificity and a clear explanation.",

    benefitGoal:
      "Show why the product matters in the customer's real life.",

    objectionGoal:
      "Address price, fit, differentiation and expected results.",

    ctaGoal:
      "Give the visitor one obvious next step.",

  };
}
'@

# ------------------------------------------------------------
# lib/ai/copy.ts
# ------------------------------------------------------------

Write-Utf8NoBom "lib/ai/copy.ts" @'
import type {
  ProductInput,
  ResearchResult,
  StrategyResult,
  WebsiteBlueprint,
  CopyResult,
} from "./types";

export function writeCopy(
  input: ProductInput,
  research: ResearchResult,
  strategy: StrategyResult,
  blueprint: WebsiteBlueprint
): CopyResult {
  const product = input.productName || "Your Product";
  const audience = research.audience;

  const heroTitle =
    input.benefits?.trim()
      ? input.benefits.trim()
      : `${product} — a better way to get the result you want`;

  const heroDescription =
    input.description?.trim()
      ? input.description.trim()
      : `${product} is designed for ${audience}. Get a clearer path, a better experience and a practical result without unnecessary complexity.`;

  const benefits = [
    `Built specifically for ${audience}.`,
    "A clearer path from problem to result.",
    "Designed to reduce confusion and decision fatigue.",
    "Focused on practical outcomes instead of unnecessary features.",
  ];

  if (input.benefits?.trim()) {
    benefits.unshift(input.benefits.trim());
  }

  const features = input.features
    ? input.features
        .split(/\r?\n|,/)
        .map((x) => x.trim())
        .filter(Boolean)
        .slice(0, 8)
    : [
        "Simple and focused experience",
        "Clear structure",
        "Practical guidance",
        "Premium presentation",
      ];

  const socialProof = [
    "Clear value before purchase.",
    "Built around real customer needs.",
    "Designed to make the decision easier.",
  ];

  const faq = [
    {
      question: "Who is this for?",
      answer:
        `It is designed for ${audience}.`,
    },
    {
      question: "Why is this different?",
      answer:
        strategy.differentiation,
    },
    {
      question: "What do I get?",
      answer:
        "You get a focused solution designed around the promised outcome.",
    },
  ];

  return {
    heroTitle,
    heroDescription,
    primaryCta: "Get Started",

    benefits,

    features,

    socialProof,

    faq,

    finalTitle:
      `Ready to get started with ${product}?`,

    finalDescription:
      `Take the next step and see how ${product} can help ${audience}.`,

    finalCta:
      "Get Started",
  };
}
'@

# ------------------------------------------------------------
# lib/ai/generate.ts
# ------------------------------------------------------------

Write-Utf8NoBom "lib/ai/generate.ts" @'
import type {
  AgentRun,
  ProductInput,
  WebsiteSpec,
} from "./types";

import { runResearch } from "./research";
import { buildStrategy } from "./strategy";
import { buildBlueprint } from "./blueprint";
import { writeCopy } from "./copy";

export function generateWebsite(
  input: ProductInput
): AgentRun {
  const research = runResearch(input);

  const strategy = buildStrategy(research);

  const blueprint = buildBlueprint(
    research,
    strategy
  );

  const copy = writeCopy(
    input,
    research,
    strategy,
    blueprint
  );

  const website: WebsiteSpec = {
    brand: {
      name: input.productName,
      category: research.category,
    },

    hero: {
      title: copy.heroTitle,
      description: copy.heroDescription,
      cta: copy.primaryCta,
    },

    benefits: copy.benefits,

    features: copy.features,

    socialProof: copy.socialProof,

    faq: copy.faq,

    finalCta: {
      title: copy.finalTitle,
      description: copy.finalDescription,
      cta: copy.finalCta,
    },
  };

  return {
    input,
    research,
    strategy,
    blueprint,
    copy,
    website,
  };
}
'@

# ------------------------------------------------------------
# app/api/generate/route.ts
# ------------------------------------------------------------

Write-Utf8NoBom "app/api/generate/route.ts" @'
import { NextResponse } from "next/server";
import { generateWebsite } from "@/lib/ai/generate";
import type { ProductInput } from "@/lib/ai/types";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as Partial<ProductInput>;

    if (!body.productName?.trim()) {
      return NextResponse.json(
        {
          error: "productName is required",
        },
        { status: 400 }
      );
    }

    if (!body.description?.trim()) {
      return NextResponse.json(
        {
          error: "description is required",
        },
        { status: 400 }
      );
    }

    if (!body.audience?.trim()) {
      return NextResponse.json(
        {
          error: "audience is required",
        },
        { status: 400 }
      );
    }

    const input: ProductInput = {
      productName: body.productName.trim(),
      description: body.description.trim(),
      audience: body.audience.trim(),
      price: body.price?.trim(),
      category: body.category?.trim(),
      features: body.features?.trim(),
      benefits: body.benefits?.trim(),
      proof: body.proof?.trim(),
      tone: body.tone?.trim(),
      goal: body.goal?.trim(),
    };

    const result = generateWebsite(input);

    return NextResponse.json(result);
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      {
        error: "Failed to generate website",
      },
      { status: 500 }
    );
  }
}
'@

# ------------------------------------------------------------
# components/agent/AgentPipeline.tsx
# ------------------------------------------------------------

Write-Utf8NoBom "components/agent/AgentPipeline.tsx" @'
"use client";

type Props = {
  active?: number;
};

const steps = [
  "Research",
  "Strategy",
  "Blueprint",
  "Copy",
  "Website",
];

export default function AgentPipeline({
  active = 0,
}: Props) {
  return (
    <div className="grid gap-3 sm:grid-cols-5">
      {steps.map((step, index) => {
        const done = index < active;
        const current = index === active;

        return (
          <div
            key={step}
            className={[
              "rounded-2xl border p-4",
              done
                ? "border-black bg-black text-white"
                : current
                  ? "border-black bg-white"
                  : "border-black/10 bg-white/60",
            ].join(" ")}
          >
            <div className="text-xs uppercase tracking-[0.2em] opacity-50">
              Step {index + 1}
            </div>

            <div className="mt-2 font-medium">
              {step}
            </div>

            <div className="mt-2 text-xs opacity-60">
              {done
                ? "Complete"
                : current
                  ? "Processing"
                  : "Waiting"}
            </div>
          </div>
        );
      })}
    </div>
  );
}
'@

# ------------------------------------------------------------
# Ensure tsconfig has path alias
# ------------------------------------------------------------

$tsconfigPath = Join-Path $root "tsconfig.json"

if (Test-Path $tsconfigPath) {
    $tsconfigRaw = [System.IO.File]::ReadAllText($tsconfigPath)

    if ($tsconfigRaw -notmatch '"@/\*"\s*:\s*\["\./\*"\]') {
        Write-Host "Updating tsconfig path alias..."

        $tsconfigRaw = $tsconfigRaw -replace (
            '"paths"\s*:\s*\{[^}]*\}',
            '"paths": { "@/*": ["./*"] }'
        )

        Write-Utf8NoBom "tsconfig.json" $tsconfigRaw
    }
}

# ------------------------------------------------------------
# Clean Next cache
# ------------------------------------------------------------

if (Test-Path ".next") {
    Write-Host "Removing .next..."
    Remove-Item ".next" -Recurse -Force
}

Write-Host ""
Write-Host "============================================"
Write-Host " Phase 2 files rebuilt."
Write-Host "============================================"
Write-Host ""

Write-Host "Running TypeScript check..."
npx tsc --noEmit

if ($LASTEXITCODE -ne 0) {
    Write-Host ""
    Write-Host "TypeScript check FAILED."
    exit 1
}

Write-Host ""
Write-Host "============================================"
Write-Host " SUCCESS"
Write-Host " TypeScript has no errors."
Write-Host "============================================"
Write-Host ""
Write-Host "Next:"
Write-Host "  npm.cmd run dev"
Write-Host ""