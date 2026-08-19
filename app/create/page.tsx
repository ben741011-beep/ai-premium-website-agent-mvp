"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import AgentPipeline from "../../components/agent/AgentPipeline";
import type {
  ProductInput,
  AgentRun,
  BusinessModel,
  ConversionGoal,
} from "../../lib/ai/types";

const initialInput: ProductInput = {
  productName: "",
  description: "",
  audience: "",

  productPreview: [],

  price: "",
  category: "",
  features: "",
  benefits: "",
  proof: "",
  tone: "",
  goal: "",

  ctaUrl: "",
  inquiryUrl: "",

  businessModel: "product_sales",
  conversionGoal: "purchase",
};

export default function CreatePage() {
  const router = useRouter();

  const [input, setInput] =
    useState<ProductInput>(initialInput);

  const [progress, setProgress] = useState(0);

  const [loading, setLoading] =
    useState(false);

  const [result, setResult] =
    useState<AgentRun | null>(null);

  const [error, setError] =
    useState("");

  function updateField(
    field: keyof ProductInput,
    value: string
  ) {
    setInput((current) => ({
      ...current,
      [field]: value,
    }));
  }

  function addProductPreview() {
    setInput((current) => ({
      ...current,
      productPreview: [
        ...(current.productPreview || []),
        {
          title: "",
          audioUrl: "",
          sheetUrl: "",
        },
      ],
    }));
  }

  function updateProductPreview(
    index: number,
    field: "title" | "audioUrl" | "sheetUrl",
    value: string
  ) {
    setInput((current) => ({
      ...current,
      productPreview: (
        current.productPreview || []
      ).map((item, itemIndex) =>
        itemIndex === index
          ? {
              ...item,
              [field]: value,
            }
          : item
      ),
    }));
  }

  function removeProductPreview(
    index: number
  ) {
    setInput((current) => ({
      ...current,
      productPreview: (
        current.productPreview || []
      ).filter(
        (_, itemIndex) =>
          itemIndex !== index
      ),
    }));
  }

  function handleBusinessModelChange(
    value: BusinessModel
  ) {
    let conversionGoal: ConversionGoal;

    switch (value) {
      case "product_sales":
        conversionGoal = "purchase";
        break;

      case "service_lead":
        conversionGoal = "booking";
        break;

      case "brand_promotion":
        conversionGoal = "contact";
        break;

      default:
        conversionGoal = "contact";
    }

    setInput((current) => ({
      ...current,
      businessModel: value,
      conversionGoal,
    }));
  }

  function getCtaUrlLabel() {
    switch (input.businessModel) {
      case "product_sales":
        return "Purchase URL";

      case "service_lead":
        return "Booking / Inquiry URL";

      case "brand_promotion":
        return "Contact / Booking URL";

      default:
        return "Conversion URL";
    }
  }

  async function importFromPublicAudio() {
    setError("");

    try {
      const response = await fetch(
        "/api/audio-files"
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data?.error ||
            "Failed to load /public/audio"
        );
      }

      const items =
        Array.isArray(data?.items)
          ? data.items
          : [];

      setInput((current) => ({
        ...current,
        productPreview: items,
      }));
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to import audio files"
      );
    }
  }

  function getCtaUrlDescription() {
    switch (input.businessModel) {
      case "product_sales":
        return "Visitors will be sent here when they click the purchase button.";

      case "service_lead":
        return "Visitors will be sent here when they want to book or make an inquiry.";

      case "brand_promotion":
        return "Visitors will be sent here when they want to contact, book, or learn more.";

      default:
        return "Where should visitors go when they click the main CTA?";
    }
  }

  function getCtaUrlPlaceholder() {
    switch (input.businessModel) {
      case "product_sales":
        return "https://your-store.com/product";

      case "service_lead":
        return "https://your-booking.com";

      case "brand_promotion":
        return "https://lin.ee/xxxxxx";

      default:
        return "https://example.com";
    }
  }

  function getInquiryUrlPlaceholder() {
    switch (input.businessModel) {
      case "product_sales":
        return "https://lin.ee/xxxxxx";

      case "service_lead":
        return "https://your-form.com/inquiry";

      case "brand_promotion":
        return "https://your-contact-page.com";

      default:
        return "https://example.com/inquiry";
    }
  }

  async function generate() {
    setError("");
    setResult(null);
    setLoading(true);
    setProgress(0);

    let submitInput = {
      ...input,
    };

    if (
      !submitInput.productPreview?.length
    ) {
      try {
        const response = await fetch(
          "/api/audio-files"
        );

        const data = await response.json();

        if (
          response.ok &&
          Array.isArray(data?.items) &&
          data.items.length > 0
        ) {
          submitInput = {
            ...submitInput,
            productPreview: data.items,
          };

          setInput(submitInput);
        }
      } catch {
        // Keep manual input path if auto-import fails.
      }
    }

    console.log("=== INPUT BEFORE API ===");
    console.log(JSON.stringify(submitInput, null, 2));

    try {
      setProgress(1);

      const response = await fetch(
        "/api/generate",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(submitInput),
        }
      );

      setProgress(2);

      const data = await response.json();

      console.log(
        "=== BROWSER API RESULT ==="
      );

      console.log(
        JSON.stringify(data, null, 2)
      );

      if (!response.ok) {
        throw new Error(
          data?.error ||
            "Generation failed"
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

      /*
       * Make sure CTA URL survives
       * the AI generation pipeline.
       *
       * The AI does not need to generate
       * this URL. It comes directly from
       * the customer.
       */
      const websiteWithCTA = {
        ...data.website,
        hero: {
          ...data.website.hero,
          ctaUrl:
            input.ctaUrl?.trim() ||
            data.website.hero?.ctaUrl ||
            undefined,
        },
        pricing: {
          ...data.website.pricing,
          ctaUrl:
            input.ctaUrl?.trim() ||
            data.website.pricing?.ctaUrl ||
            undefined,
        },
        finalCta: {
          ...data.website.finalCta,
          ctaUrl:
            input.ctaUrl?.trim() ||
            data.website.finalCta?.ctaUrl ||
            undefined,
        },
        secondaryPath: {
          ...(data.website.secondaryPath || {
            title: "想要客製化版本？",
            description:
              "如果你想指定曲目或版本，可以先詢問客製化改編。",
            cta: "詢問客製化",
          }),
          ctaUrl:
            input.inquiryUrl?.trim() ||
            data.website.secondaryPath?.ctaUrl ||
            input.ctaUrl?.trim() ||
            undefined,
        },
      };

      console.log("=== FINAL WEBSITE ===");
      console.log(
        JSON.stringify(
          websiteWithCTA,
          null,
          2
        )
      );

      const finalResult: AgentRun = {
        ...data,
        website: websiteWithCTA,
      };

      setResult(finalResult);
      setProgress(5);

      /*
       * Save generated WebsiteSpec.
       */
      localStorage.setItem(
        "website-spec",
        JSON.stringify(websiteWithCTA)
      );

      /*
       * Save Launch Package.
       */
      if (data.launchPackage) {
        localStorage.setItem(
          "launch-package",
          JSON.stringify(
            data.launchPackage
          )
        );
      } else {
        localStorage.removeItem(
          "launch-package"
        );
      }

      /*
       * Go directly to customer website preview.
       */
      router.push(
        "/project/generated/preview"
      );
    } catch (err) {
      console.error(err);

      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong"
      );

      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#f7f7f5]">
      <div className="mx-auto max-w-6xl px-6 py-12">

        {/* HEADER */}

        <div className="mb-10">
          <div className="text-xs font-medium uppercase tracking-[0.25em] text-black/40">
            AI Product Launch Agent
          </div>

          <h1 className="mt-4 text-4xl font-semibold tracking-tight">
            Create your launch package
          </h1>

          <p className="mt-3 max-w-2xl text-black/60">
            Tell the agent what you sell.
            It will identify the business model,
            build a conversion strategy,
            create the website structure,
            write the copy and generate
            your website.
          </p>
        </div>

        {/* PIPELINE */}

        <AgentPipeline
          currentStep={progress}
        />

        {/* MAIN */}

        <div className="mt-10 grid gap-8 lg:grid-cols-[1fr_0.8fr]">

          {/* LEFT */}

          <section className="rounded-3xl border border-black/10 bg-white p-8 shadow-sm">

            <div className="mb-8">
              <h2 className="text-xl font-semibold">
                Business information
              </h2>

              <p className="mt-2 text-sm text-black/50">
                Tell the AI what you are selling
                and what action you want visitors
                to take.
              </p>
            </div>

            <div className="space-y-6">

              {/* BUSINESS MODEL */}

              <div>
                <label className="text-sm font-medium">
                  Website type
                </label>

                <p className="mt-1 text-xs text-black/40">
                  What kind of business website
                  are you creating?
                </p>

                <select
                  value={
                    input.businessModel
                  }
                  onChange={(event) =>
                    handleBusinessModelChange(
                      event.target
                        .value as BusinessModel
                    )
                  }
                  className="mt-3 w-full rounded-2xl border border-black/10 bg-white px-4 py-4 outline-none transition focus:border-black"
                >
                  <option value="product_sales">
                    Product Sales — 販賣產品
                  </option>

                  <option value="service_lead">
                    Service Lead — 販賣服務
                  </option>

                  <option value="brand_promotion">
                    Brand Promotion — 品牌／廣告文宣
                  </option>
                </select>

                <div className="mt-3 rounded-2xl bg-black/[0.03] p-4 text-xs leading-5 text-black/50">
                  {input.businessModel ===
                    "product_sales" && (
                    <>
                      適合商品、課程、數位產品、
                      電商等。
                      <br />
                      核心目標：讓訪客購買。
                    </>
                  )}

                  {input.businessModel ===
                    "service_lead" && (
                    <>
                      適合室內設計、顧問、工程、
                      專業服務等。
                      <br />
                      核心目標：取得客戶名單或預約。
                    </>
                  )}

                  {input.businessModel ===
                    "brand_promotion" && (
                    <>
                      適合診所、品牌、餐廳、
                      個人品牌等。
                      <br />
                      核心目標：建立信任並促進聯絡、
                      到店或預約。
                    </>
                  )}
                </div>
              </div>

              {/* CONVERSION GOAL */}

              <div>
                <label className="text-sm font-medium">
                  Conversion goal
                </label>

                <p className="mt-1 text-xs text-black/40">
                  What should the visitor do?
                </p>

                <select
                  value={
                    input.conversionGoal
                  }
                  onChange={(event) =>
                    updateField(
                      "conversionGoal",
                      event.target.value
                    )
                  }
                  className="mt-3 w-full rounded-2xl border border-black/10 bg-white px-4 py-4 outline-none transition focus:border-black"
                >
                  <option value="purchase">
                    Purchase — 立即購買
                  </option>

                  <option value="booking">
                    Booking — 預約
                  </option>

                  <option value="lead">
                    Lead — 留下資料
                  </option>

                  <option value="contact">
                    Contact — 聯絡
                  </option>

                  <option value="visit">
                    Visit — 到店／到診
                  </option>
                </select>
              </div>

              {/* PRODUCT NAME */}

              <Field
                label="Product / Service name"
                value={
                  input.productName
                }
                onChange={(value) =>
                  updateField(
                    "productName",
                    value
                  )
                }
                placeholder="Example: Piano Mastery Course"
              />

              {/* DESCRIPTION */}

              <Field
                label="Description"
                value={
                  input.description
                }
                onChange={(value) =>
                  updateField(
                    "description",
                    value
                  )
                }
                placeholder="What is the product or service?"
                textarea
              />

              {/* AUDIENCE */}

              <Field
                label="Target audience"
                value={
                  input.audience
                }
                onChange={(value) =>
                  updateField(
                    "audience",
                    value
                  )
                }
                placeholder="Example: Adult beginners who want to learn piano"
              />

              {/* CATEGORY / PRICE */}

              <div className="grid gap-6 md:grid-cols-2">
                <Field
                  label="Category"
                  value={
                    input.category || ""
                  }
                  onChange={(value) =>
                    updateField(
                      "category",
                      value
                    )
                  }
                  placeholder="Example: Education"
                />

                <Field
                  label="Price"
                  value={
                    input.price || ""
                  }
                  onChange={(value) =>
                    updateField(
                      "price",
                      value
                    )
                  }
                  placeholder="Example: NT$1,980"
                />
              </div>

              {/* CTA URL */}

              <div className="rounded-3xl border border-black/10 bg-[#fafafa] p-6">

                <div className="flex items-start justify-between gap-4">

                  <div>
                    <label className="text-sm font-semibold">
                      {getCtaUrlLabel()}
                    </label>

                    <p className="mt-1 text-xs leading-5 text-black/50">
                      {getCtaUrlDescription()}
                    </p>
                  </div>

                  <div className="rounded-full bg-black px-3 py-1 text-[10px] font-medium uppercase tracking-wider text-white">
                    CTA
                  </div>

                </div>

                <input
                  type="url"
                  value={
                    input.ctaUrl || ""
                  }
                  onChange={(event) =>
                    updateField(
                      "ctaUrl",
                      event.target.value
                    )
                  }
                  placeholder={getCtaUrlPlaceholder()}
                  className="mt-4 w-full rounded-2xl border border-black/10 bg-white px-4 py-4 outline-none transition focus:border-black"
                />

                <p className="mt-3 text-xs leading-5 text-black/40">
                  例如購買頁、預約頁、LINE、
                  Google Form、電商商品頁。
                  AI 不會修改這個網址。
                </p>

              </div>

              {/* INQUIRY URL */}

              <div className="rounded-3xl border border-black/10 bg-[#fafafa] p-6">

                <div className="flex items-start justify-between gap-4">

                  <div>
                    <label className="text-sm font-semibold">
                      Custom Inquiry URL
                    </label>

                    <p className="mt-1 text-xs leading-5 text-black/50">
                      雙路徑網站的第二條 CTA。
                      用在「客製化詢問」按鈕。
                    </p>
                  </div>

                  <div className="rounded-full border border-black/20 px-3 py-1 text-[10px] font-medium uppercase tracking-wider text-black/70">
                    Secondary CTA
                  </div>

                </div>

                <input
                  type="url"
                  value={
                    input.inquiryUrl || ""
                  }
                  onChange={(event) =>
                    updateField(
                      "inquiryUrl",
                      event.target.value
                    )
                  }
                  placeholder={getInquiryUrlPlaceholder()}
                  className="mt-4 w-full rounded-2xl border border-black/10 bg-white px-4 py-4 outline-none transition focus:border-black"
                />

                <p className="mt-3 text-xs leading-5 text-black/40">
                  例如 LINE、表單、Email 聯絡頁。
                  未填寫時會先使用主要 CTA URL。
                </p>

              </div>

{/* PRODUCT PREVIEW */}

<div className="rounded-3xl border border-black/10 bg-[#fafafa] p-6">

  <div className="flex items-start justify-between gap-4">

    <div>
      <label className="text-sm font-semibold">
        Audio Preview
      </label>

      <p className="mt-1 text-xs leading-5 text-black/50">
        提供訪客購買前試聽的音檔。
        每個試聽項目可以設定標題與音檔 URL。
      </p>
    </div>

    <div className="rounded-full bg-black px-3 py-1 text-[10px] font-medium uppercase tracking-wider text-white">
      PREVIEW
    </div>

  </div>

  <div className="mt-6 space-y-4">

    {(input.productPreview || []).map(
      (item, index) => (
        <div
          key={index}
          className="rounded-2xl border border-black/10 bg-white p-5"
        >

          <div className="mb-4 flex items-center justify-between">

            <div className="text-xs font-semibold uppercase tracking-[0.2em] text-black/40">
              Track {String(index + 1).padStart(2, "0")}
            </div>

            <button
              type="button"
              onClick={() =>
                removeProductPreview(index)
              }
              className="text-xs text-black/40 transition hover:text-black"
            >
              Remove
            </button>

          </div>

          <div className="space-y-4">

            <div>
              <label className="text-xs font-medium text-black/60">
                Title
              </label>

              <input
                type="text"
                value={item.title}
                onChange={(event) =>
                  updateProductPreview(
                    index,
                    "title",
                    event.target.value
                  )
                }
                placeholder="例如：紅蓮華｜鋼琴初學版"
                className="mt-2 w-full rounded-2xl border border-black/10 bg-white px-4 py-3 outline-none transition focus:border-black"
              />
            </div>

            <div>
              <label className="text-xs font-medium text-black/60">
                Audio URL
              </label>

              <input
                type="text"
                value={item.audioUrl || ""}
                onChange={(event) =>
                  updateProductPreview(
                    index,
                    "audioUrl",
                    event.target.value
                  )
                }
                placeholder="/audio/example.mp3"
                className="mt-2 w-full rounded-2xl border border-black/10 bg-white px-4 py-3 outline-none transition focus:border-black"
              />

              <p className="mt-2 text-xs text-black/40">
                例如：/audio/track-01.mp3
              </p>
            </div>

            <div>
              <label className="text-xs font-medium text-black/60">
                PDF URL
              </label>

              <input
                type="text"
                value={item.sheetUrl || ""}
                onChange={(event) =>
                  updateProductPreview(
                    index,
                    "sheetUrl",
                    event.target.value
                  )
                }
                placeholder="/audio/example.pdf"
                className="mt-2 w-full rounded-2xl border border-black/10 bg-white px-4 py-3 outline-none transition focus:border-black"
              />

              <p className="mt-2 text-xs text-black/40">
                如果有對應樂譜檔，可放 PDF 路徑。
              </p>
            </div>

          </div>

        </div>
      )
    )}

  </div>

  <button
    type="button"
    onClick={importFromPublicAudio}
    className="mt-5 w-full rounded-2xl border border-black/20 bg-white px-4 py-4 text-sm font-medium transition hover:bg-black/5"
  >
    從 public/audio 自動匯入
  </button>

  <button
    type="button"
    onClick={addProductPreview}
    className="mt-3 w-full rounded-2xl border border-dashed border-black/20 px-4 py-4 text-sm font-medium transition hover:border-black hover:bg-white"
  >
    + Add Audio Preview
  </button>

</div>

{/* BENEFITS */}

<Field
  label="Benefits"
                value={
                  Array.isArray(
                    input.benefits
                  )
                    ? input.benefits.join(
                        "\n"
                      )
                    : input.benefits ||
                      ""
                }
                onChange={(value) =>
                  updateField(
                    "benefits",
                    value
                  )
                }
                placeholder="What result does the customer get?"
                textarea
              />

              {/* FEATURES */}

              <Field
                label="Features"
                value={
                  Array.isArray(
                    input.features
                  )
                    ? input.features.join(
                        "\n"
                      )
                    : input.features ||
                      ""
                }
                onChange={(value) =>
                  updateField(
                    "features",
                    value
                  )
                }
                placeholder="List important features, separated by commas"
                textarea
              />

              {/* PROOF */}

              <Field
                label="Proof"
                value={
                  input.proof || ""
                }
                onChange={(value) =>
                  updateField(
                    "proof",
                    value
                  )
                }
                placeholder="Testimonials, numbers, credentials, results..."
                textarea
              />

              {/* TONE / GOAL */}

              <div className="grid gap-6 md:grid-cols-2">
                <Field
                  label="Tone"
                  value={
                    input.tone || ""
                  }
                  onChange={(value) =>
                    updateField(
                      "tone",
                      value
                    )
                  }
                  placeholder="Premium, friendly, expert..."
                />

                <Field
                  label="Additional goal"
                  value={
                    input.goal || ""
                  }
                  onChange={(value) =>
                    updateField(
                      "goal",
                      value
                    )
                  }
                  placeholder="Optional additional instruction"
                />
              </div>

              {/* ERROR */}

              {error && (
                <div className="rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                  {error}
                </div>
              )}

              {/* GENERATE */}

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
                  ? "Building launch package..."
                  : "Analyze & Generate Website"}
              </button>

            </div>
          </section>

          {/* RIGHT */}

          <section className="rounded-3xl border border-black/10 bg-[#111] p-8 text-white">

            <div className="text-xs uppercase tracking-[0.25em] text-white/40">
              Agent output
            </div>

            {/* EMPTY */}

            {!result &&
              !loading && (
                <div className="flex min-h-[500px] items-center">
                  <div>
                    <h2 className="text-2xl font-semibold">
                      Your launch package
                      will appear here.
                    </h2>

                    <p className="mt-4 max-w-md text-sm leading-6 text-white/50">
                      The agent will analyze
                      your business model,
                      create a positioning
                      strategy, generate the
                      page structure and write
                      conversion-focused copy.
                    </p>
                  </div>
                </div>
              )}

            {/* LOADING */}

            {loading && (
              <div className="flex min-h-[500px] items-center">
                <div>
                  <div className="text-2xl font-semibold">
                    Building your website...
                  </div>

                  <div className="mt-6 space-y-3 text-sm text-white/60">

                    <div>
                      {progress >= 1
                        ? "✓"
                        : "01"}{" "}
                      Research
                    </div>

                    <div>
                      {progress >= 2
                        ? "✓"
                        : "02"}{" "}
                      Strategy
                    </div>

                    <div>
                      {progress >= 3
                        ? "✓"
                        : "03"}{" "}
                      Blueprint
                    </div>

                    <div>
                      {progress >= 4
                        ? "✓"
                        : "04"}{" "}
                      Copy
                    </div>

                    <div>
                      {progress >= 5
                        ? "✓"
                        : "05"}{" "}
                      Website
                    </div>

                  </div>
                </div>
              </div>
            )}

            {/* RESULT */}

            {result && (
              <div className="mt-8 space-y-8">

                {/* BUSINESS MODEL */}

                <div>
                  <div className="text-xs uppercase tracking-[0.2em] text-white/40">
                    Business Model
                  </div>

                  <div className="mt-3 text-lg font-medium">

                    {result.input
                      .businessModel ===
                      "product_sales" &&
                      "Product Sales"}

                    {result.input
                      .businessModel ===
                      "service_lead" &&
                      "Service Lead"}

                    {result.input
                      .businessModel ===
                      "brand_promotion" &&
                      "Brand Promotion"}

                  </div>

                  <div className="mt-2 text-sm text-white/50">
                    Conversion:{" "}
                    {
                      result.input
                        .conversionGoal
                    }
                  </div>
                </div>

                {/* CTA URL */}

                <div>
                  <div className="text-xs uppercase tracking-[0.2em] text-white/40">
                    Conversion URL
                  </div>

                  <div className="mt-3 break-all text-sm text-white/60">
                    {input.ctaUrl
                      ? input.ctaUrl
                      : "Not configured"}
                  </div>
                </div>

                <div>
                  <div className="text-xs uppercase tracking-[0.2em] text-white/40">
                    Inquiry URL
                  </div>

                  <div className="mt-3 break-all text-sm text-white/60">
                    {input.inquiryUrl
                      ? input.inquiryUrl
                      : "Not configured"}
                  </div>
                </div>

                {/* HERO */}

                <div>
                  <div className="text-xs uppercase tracking-[0.2em] text-white/40">
                    Hero
                  </div>

                  <h2 className="mt-3 text-3xl font-semibold">
                    {
                      result.website
                        .hero.title
                    }
                  </h2>

                  <p className="mt-4 leading-7 text-white/60">
                    {
                      result.website
                        .hero.description
                    }
                  </p>

                  <button
                    type="button"
                    className="mt-6 rounded-full bg-white px-5 py-3 text-sm font-medium text-black"
                  >
                    {
                      result.website
                        .hero.cta
                    }
                  </button>
                </div>

                {/* BENEFITS */}

                <div>
                  <div className="text-xs uppercase tracking-[0.2em] text-white/40">
                    Benefits
                  </div>

                  <div className="mt-4 space-y-3">
                    {result.website.benefits.map(
                      (
                        item,
                        index
                      ) => (
                        <div
                          key={index}
                          className="rounded-2xl border border-white/10 p-4"
                        >
                          <div className="font-medium text-white">
                            {
                              item.title
                            }
                          </div>

                          <div className="mt-2 text-sm leading-6 text-white/50">
                            {
                              item.description
                            }
                          </div>
                        </div>
                      )
                    )}
                  </div>
                </div>

                {/* FEATURES */}

                <div>
                  <div className="text-xs uppercase tracking-[0.2em] text-white/40">
                    Features
                  </div>

                  <div className="mt-4 space-y-3">
                    {result.website.features.map(
                      (
                        item,
                        index
                      ) => (
                        <div
                          key={index}
                          className="rounded-2xl border border-white/10 p-4"
                        >
                          <div className="font-medium text-white">
                            {
                              item.title
                            }
                          </div>

                          <div className="mt-2 text-sm leading-6 text-white/50">
                            {
                              item.description
                            }
                          </div>
                        </div>
                      )
                    )}
                  </div>
                </div>

                {/* SOCIAL PROOF */}

                {result.website
                  .socialProof
                  .length > 0 && (
                  <div>
                    <div className="text-xs uppercase tracking-[0.2em] text-white/40">
                      Social Proof
                    </div>

                    <div className="mt-4 space-y-3">
                      {result.website.socialProof.map(
                        (
                          item,
                          index
                        ) => (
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
                )}

                {/* STRATEGY */}

                <div>
                  <div className="text-xs uppercase tracking-[0.2em] text-white/40">
                    Strategy
                  </div>

                  <p className="mt-3 text-sm leading-6 text-white/60">
                    {
                      result.strategy
                        .positioning
                    }
                  </p>
                </div>

                {/* NOTE */}

                <div className="rounded-2xl border border-white/10 bg-white/5 p-4 text-xs leading-5 text-white/40">
                  Website generated
                  successfully. Redirecting
                  to preview...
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
            onChange(
              event.target.value
            )
          }
          placeholder={placeholder}
          rows={5}
          className="mt-2 w-full rounded-2xl border border-black/10 px-4 py-4 outline-none transition focus:border-black"
        />
      ) : (
        <input
          value={value}
          onChange={(event) =>
            onChange(
              event.target.value
            )
          }
          placeholder={placeholder}
          className="mt-2 w-full rounded-2xl border border-black/10 px-4 py-4 outline-none transition focus:border-black"
        />
      )}
    </div>
  );
}
