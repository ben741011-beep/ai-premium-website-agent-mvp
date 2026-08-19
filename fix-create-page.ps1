$ErrorActionPreference = "Stop"

$root = (Get-Location).Path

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

Write-Utf8NoBom "app/create/page.tsx" @'
"use client";

import { useState } from "react";
import AgentPipeline from "../../components/agent/AgentPipeline";
import type { ProductInput } from "../../lib/ai/types";

const initialInput: ProductInput = {
  productName: "",
  description: "",
  audience: "",
  price: "",
  category: "",
  features: "",
  benefits: "",
  proof: "",
  tone: "",
  goal: "",
};

export default function CreatePage() {
  const [input, setInput] = useState<ProductInput>(initialInput);
  const [progress, setProgress] = useState(0);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState("");

  function updateField(
    field: keyof ProductInput,
    value: string
  ) {
    setInput((current: ProductInput) => ({
      ...current,
      [field]: value,
    }));
  }

  async function generate() {
    setError("");
    setResult(null);
    setLoading(true);
    setProgress(0);

    try {
      setProgress(1);

      const response = await fetch("/api/generate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(input),
      });

      setProgress(2);

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data?.error || "Generation failed"
        );
      }

      setProgress(3);

      await new Promise((resolve) =>
        setTimeout(resolve, 300)
      );

      setProgress(4);

      await new Promise((resolve) =>
        setTimeout(resolve, 300)
      );

      setResult(data);
      setProgress(5);
    } catch (err) {
      console.error(err);

      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong"
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#f7f7f5]">
      <div className="mx-auto max-w-6xl px-6 py-12">
        <div className="mb-10">
          <div className="text-xs font-medium uppercase tracking-[0.25em] text-black/40">
            AI Premium Website Agent
          </div>

          <h1 className="mt-4 text-4xl font-semibold tracking-tight">
            Create a premium website
          </h1>

          <p className="mt-3 max-w-2xl text-black/60">
            Give the agent your product information.
            It will turn the information into a strategy,
            website blueprint, sales copy and website specification.
          </p>
        </div>

        <AgentPipeline currentStep={progress} />

        <div className="mt-10 grid gap-8 lg:grid-cols-[1fr_0.8fr]">
          <section className="rounded-3xl border border-black/10 bg-white p-8 shadow-sm">
            <div className="mb-8">
              <h2 className="text-xl font-semibold">
                Product information
              </h2>

              <p className="mt-2 text-sm text-black/50">
                The more useful information you provide,
                the better the generated website can become.
              </p>
            </div>

            <div className="space-y-6">
              <Field
                label="Product name"
                value={input.productName}
                onChange={(value) =>
                  updateField("productName", value)
                }
                placeholder="Example: Piano Mastery Course"
              />

              <Field
                label="Description"
                value={input.description}
                onChange={(value) =>
                  updateField("description", value)
                }
                placeholder="What is the product and what does it do?"
                textarea
              />

              <Field
                label="Target audience"
                value={input.audience}
                onChange={(value) =>
                  updateField("audience", value)
                }
                placeholder="Example: Adult beginners who want to learn piano"
              />

              <div className="grid gap-6 md:grid-cols-2">
                <Field
                  label="Category"
                  value={input.category || ""}
                  onChange={(value) =>
                    updateField("category", value)
                  }
                  placeholder="Example: Education"
                />

                <Field
                  label="Price"
                  value={input.price || ""}
                  onChange={(value) =>
                    updateField("price", value)
                  }
                  placeholder="Example: NT$1,980"
                />
              </div>

              <Field
                label="Benefits"
                value={input.benefits || ""}
                onChange={(value) =>
                  updateField("benefits", value)
                }
                placeholder="What result does the customer get?"
                textarea
              />

              <Field
                label="Features"
                value={input.features || ""}
                onChange={(value) =>
                  updateField("features", value)
                }
                placeholder="List important features, separated by commas"
                textarea
              />

              <Field
                label="Proof"
                value={input.proof || ""}
                onChange={(value) =>
                  updateField("proof", value)
                }
                placeholder="Testimonials, numbers, credentials, results..."
                textarea
              />

              <div className="grid gap-6 md:grid-cols-2">
                <Field
                  label="Tone"
                  value={input.tone || ""}
                  onChange={(value) =>
                    updateField("tone", value)
                  }
                  placeholder="Premium, friendly, expert..."
                />

                <Field
                  label="Goal"
                  value={input.goal || ""}
                  onChange={(value) =>
                    updateField("goal", value)
                  }
                  placeholder="Sell, collect leads, book calls..."
                />
              </div>

              {error && (
                <div className="rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                  {error}
                </div>
              )}

              <button
                type="button"
                onClick={generate}
                disabled={
                  loading ||
                  !input.productName.trim() ||
                  !input.description.trim() ||
                  !input.audience.trim()
                }
                className="w-full rounded-2xl bg-black px-6 py-4 text-sm font-medium text-white transition hover:bg-black/80 disabled:cursor-not-allowed disabled:opacity-30"
              >
                {loading
                  ? "Generating..."
                  : "Analyze & Generate Website"}
              </button>
            </div>
          </section>

          <section className="rounded-3xl border border-black/10 bg-[#111] p-8 text-white">
            <div className="text-xs uppercase tracking-[0.25em] text-white/40">
              Agent output
            </div>

            {!result && !loading && (
              <div className="flex min-h-[500px] items-center">
                <div>
                  <h2 className="text-2xl font-semibold">
                    Your website will appear here.
                  </h2>

                  <p className="mt-4 max-w-md text-sm leading-6 text-white/50">
                    The agent will analyze your product,
                    create a positioning strategy,
                    generate the page structure and write
                    conversion-focused copy.
                  </p>
                </div>
              </div>
            )}

            {loading && (
              <div className="flex min-h-[500px] items-center">
                <div>
                  <div className="text-2xl font-semibold">
                    Building your website...
                  </div>

                  <div className="mt-6 space-y-3 text-sm text-white/60">
                    <div>01 Research</div>
                    <div>02 Strategy</div>
                    <div>03 Blueprint</div>
                    <div>04 Copy</div>
                    <div>05 Website</div>
                  </div>
                </div>
              </div>
            )}

            {result && (
              <div className="mt-8 space-y-8">
                <div>
                  <div className="text-xs uppercase tracking-[0.2em] text-white/40">
                    Hero
                  </div>

                  <h2 className="mt-3 text-3xl font-semibold">
                    {result.website.hero.title}
                  </h2>

                  <p className="mt-4 leading-7 text-white/60">
                    {result.website.hero.description}
                  </p>

                  <button className="mt-6 rounded-full bg-white px-5 py-3 text-sm font-medium text-black">
                    {result.website.hero.cta}
                  </button>
                </div>

                <div>
                  <div className="text-xs uppercase tracking-[0.2em] text-white/40">
                    Benefits
                  </div>

                  <div className="mt-4 space-y-3">
                    {result.website.benefits.map(
                      (item: string, index: number) => (
                        <div
                          key={index}
                          className="rounded-2xl border border-white/10 p-4 text-sm text-white/70"
                        >
                          {item}
                        </div>
                      )
                    )}
                  </div>
                </div>

                <div>
                  <div className="text-xs uppercase tracking-[0.2em] text-white/40">
                    Strategy
                  </div>

                  <p className="mt-3 text-sm leading-6 text-white/60">
                    {result.strategy.positioning}
                  </p>
                </div>
              </div>
            )}
          </section>
        </div>
      </div>
    </main>
  );
}

function Field({
  label,
  value,
  onChange,
  placeholder,
  textarea = false,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  textarea?: boolean;
}) {
  return (
    <div>
      <label className="text-sm font-medium">
        {label}
      </label>

      {textarea ? (
        <textarea
          value={value}
          onChange={(event) =>
            onChange(event.target.value)
          }
          placeholder={placeholder}
          rows={5}
          className="mt-2 w-full rounded-2xl border border-black/10 px-4 py-4 outline-none transition focus:border-black"
        />
      ) : (
        <input
          value={value}
          onChange={(event) =>
            onChange(event.target.value)
          }
          placeholder={placeholder}
          className="mt-2 w-full rounded-2xl border border-black/10 px-4 py-4 outline-none transition focus:border-black"
        />
      )}
    </div>
  );
}
'@

# ------------------------------------------------------------
# Update AgentPipeline to support currentStep
# ------------------------------------------------------------

Write-Utf8NoBom "components/agent/AgentPipeline.tsx" @'
"use client";

type Props = {
  currentStep?: number;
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
  currentStep,
  active,
}: Props) {
  const progress =
    currentStep !== undefined
      ? currentStep
      : active ?? 0;

  return (
    <div className="grid gap-3 sm:grid-cols-5">
      {steps.map((step, index) => {
        const done = index < progress;
        const current = index === progress;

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

if (Test-Path ".next") {
    Remove-Item ".next" -Recurse -Force
}

Write-Host ""
Write-Host "============================================"
Write-Host " Running TypeScript check"
Write-Host "============================================"
Write-Host ""

npx tsc --noEmit

if ($LASTEXITCODE -ne 0) {
    Write-Host ""
    Write-Host "TypeScript check FAILED."
    exit 1
}

Write-Host ""
Write-Host "============================================"
Write-Host " SUCCESS - TypeScript has no errors"
Write-Host "============================================"
Write-Host ""