"use client";

import { useMemo, useState } from "react";

import type { WebsiteSpec } from "@/lib/ai/types";
import { SITE_CONFIG } from "@/lib/site-config";

export default function WebsiteRenderer({
  website,
}: {
  website: WebsiteSpec;
}) {
  const showPdfLink = SITE_CONFIG.showPdfLink;
  const showCustomizationPath =
    SITE_CONFIG.showCustomizationPath;
  const showBenefits =
    SITE_CONFIG.showBenefits;
  const showFeatures =
    SITE_CONFIG.showFeatures;

  const [selectedTrackIndexes, setSelectedTrackIndexes] =
    useState<number[]>([]);

  const unitPrice =
    website.trackPricing?.unitPrice || 100;

  const currency =
    website.trackPricing?.currency || "NT$";

  const cartTotal =
    selectedTrackIndexes.length * unitPrice;

  const selectedTracks = useMemo(
    () =>
      selectedTrackIndexes
        .map((index) => website.productPreview?.items?.[index])
        .filter(Boolean),
    [selectedTrackIndexes, website.productPreview?.items]
  );

  function toggleTrack(index: number) {
    setSelectedTrackIndexes((current) => {
      if (current.includes(index)) {
        return current.filter((item) => item !== index);
      }

      return [...current, index];
    });
  }

  function buildCheckoutUrl(baseUrl?: string): string | undefined {
    if (!baseUrl || !baseUrl.trim()) {
      return undefined;
    }

    try {
      const url = new URL(baseUrl);

      if (selectedTracks.length > 0) {
        url.searchParams.set(
          "tracks",
          selectedTracks
            .map((item) => item?.title)
            .join("|")
        );

        url.searchParams.set(
          "trackCount",
          String(selectedTracks.length)
        );

        url.searchParams.set(
          "total",
          String(cartTotal)
        );
      }

      return url.toString();
    } catch {
      return baseUrl;
    }
  }

  function handleCTA(url?: string) {
    if (url && url.trim()) {
      window.location.href = url;
      return;
    }

    alert(
      "目前尚未設定購買／預約連結。\n\n這是網站預覽模式，正式上線後可以設定 CTA 連結。"
    );
  }

  function handleTrackCheckout(url?: string) {
    if (selectedTrackIndexes.length === 0) {
      alert("請先選擇至少 1 首想購買的歌曲。");
      return;
    }

    handleCTA(buildCheckoutUrl(url));
  }

  return (
    <main className="min-h-screen bg-[#f7f7f5] text-[#111]">
      {/* =====================================================
          HERO
      ===================================================== */}

      <section className="px-6 py-28 md:py-36">
        <div className="mx-auto max-w-6xl">
          <div className="max-w-4xl">
            <div className="mb-6 text-xs font-semibold uppercase tracking-[0.3em] text-black/40">
              {website.hero.eyebrow || website.brand.category}
            </div>

            <h1 className="text-5xl font-semibold leading-[1.05] tracking-tight md:text-7xl">
              {website.hero.title}
            </h1>

            <p className="mt-8 max-w-2xl text-xl leading-8 text-black/60">
              {website.hero.description}
            </p>

            <button
              type="button"
              onClick={() =>
                handleCTA(website.hero.ctaUrl)
              }
              className="mt-10 rounded-full bg-black px-8 py-4 text-sm font-medium text-white transition hover:bg-black/80"
            >
              {website.hero.cta}
            </button>

            {showCustomizationPath && website.secondaryPath?.cta && (
              <button
                type="button"
                onClick={() =>
                  handleCTA(
                    website.secondaryPath
                      ?.ctaUrl
                  )
                }
                className="ml-3 mt-10 rounded-full border border-black/20 bg-white px-8 py-4 text-sm font-medium text-black transition hover:bg-black/5"
              >
                {website.secondaryPath.cta}
              </button>
            )}
          </div>
        </div>
      </section>

{/* =====================================================
    AUDIO PREVIEW
===================================================== */}

{website.productPreview?.items?.length ? (
  <section className="border-y border-black/10 bg-white px-6 py-20 md:py-28">
    <div className="mx-auto max-w-5xl">

      {/* Header */}

      <div className="max-w-2xl">
        <div className="text-xs font-semibold uppercase tracking-[0.3em] text-black/40">
          Audio Preview
        </div>

        <h2 className="mt-4 text-4xl font-semibold tracking-tight md:text-5xl">
          {website.productPreview.title}
        </h2>

        {website.productPreview.description && (
          <p className="mt-5 text-lg leading-8 text-black/50">
            {website.productPreview.description}
          </p>
        )}
      </div>

      {/* Track List */}

      <div className="mt-12">

        {website.productPreview.items.map(
          (item, index) => (
            <div
              key={`${item.title}-${index}`}
              className="group flex flex-col gap-4 border-b border-black/10 py-5 md:flex-row md:items-center md:gap-8"
            >

              {/* Track Number */}

              <div className="w-8 shrink-0 text-xs font-medium text-black/30">
                {String(index + 1).padStart(2, "0")}
              </div>

              {/* Track Name */}

              <div className="min-w-0 flex-1">
                <div className="truncate text-base font-medium">
                  {item.title}
                </div>
              </div>

              {/* Audio */}

              {item.audioUrl ? (
                <audio
                  controls
                  controlsList="nodownload noplaybackrate"
                  preload="metadata"
                  src={item.audioUrl}
                  className="h-9 w-full md:w-[360px]"
                />
              ) : (
                <div className="text-xs text-black/30">
                  Preview unavailable
                </div>
              )}

              {showPdfLink && item.sheetUrl ? (
                <a
                  href={item.sheetUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="rounded-full border border-black/20 px-4 py-2 text-xs font-medium transition hover:bg-black/5"
                >
                  查看 PDF 樂譜
                </a>
              ) : null}

              <button
                type="button"
                onClick={() => toggleTrack(index)}
                className={[
                  "rounded-full border px-4 py-2 text-xs font-medium transition",
                  selectedTrackIndexes.includes(index)
                    ? "border-black bg-black text-white"
                    : "border-black/20 bg-white text-black hover:bg-black/5",
                ].join(" ")}
              >
                {selectedTrackIndexes.includes(index)
                  ? "已加入"
                  : "加入購物車"}
              </button>

            </div>
          )
        )}

      </div>

      {/* Track Count */}

      <div className="mt-6 text-xs text-black/30">
        {website.productPreview.items.length} tracks
      </div>

      {website.trackPricing?.enabled && (
        <div className="mt-8 rounded-3xl border border-black/10 bg-[#f7f7f5] p-6">
          <div className="flex items-center justify-between gap-4">
            <div>
              <div className="text-xs font-semibold uppercase tracking-[0.2em] text-black/40">
                Cart
              </div>

              <div className="mt-2 text-sm text-black/60">
                每首 {currency}{unitPrice}，已選 {selectedTrackIndexes.length} 首
              </div>
            </div>

            <div className="text-2xl font-semibold tracking-tight">
              {currency}{cartTotal}
            </div>
          </div>

          {selectedTracks.length > 0 && (
            <div className="mt-4 space-y-2 text-sm text-black/60">
              {selectedTracks.map((item, index) => (
                <div key={`${item?.title}-${index}`}>
                  • {item?.title}
                </div>
              ))}
            </div>
          )}

          <button
            type="button"
            onClick={() =>
              handleTrackCheckout(
                website.pricing.ctaUrl ||
                  website.hero.ctaUrl ||
                  website.finalCta.ctaUrl
              )
            }
            className="mt-6 w-full rounded-full bg-black px-6 py-4 text-sm font-medium text-white transition hover:bg-black/80"
          >
            購買已選歌曲（{currency}{cartTotal}）
          </button>
        </div>
      )}

    </div>
  </section>
) : null}

      {/* =====================================================
          BENEFITS
      ===================================================== */}

      {showBenefits && website.benefits.length > 0 && (
        <section className="border-y border-black/10 bg-white">
          <div className="mx-auto max-w-6xl px-6 py-24">
            <div className="mb-12 max-w-3xl">
              <div className="text-xs font-semibold uppercase tracking-[0.3em] text-black/40">
                Benefits
              </div>

              <h2 className="mt-4 text-4xl font-semibold tracking-tight md:text-5xl">
                為什麼這值得你選擇
              </h2>
            </div>

            <div className="grid gap-6 md:grid-cols-2">
              {website.benefits.map((item, index) => (
                <div
                  key={`${item.title}-${index}`}
                  className="rounded-3xl border border-black/10 bg-[#f7f7f5] p-8"
                >
                  <div className="mb-6 text-sm text-black/30">
                    {String(index + 1).padStart(2, "0")}
                  </div>

                  <h3 className="text-2xl font-semibold leading-8">
                    {item.title}
                  </h3>

                  <p className="mt-4 leading-7 text-black/60">
                    {item.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* =====================================================
          FEATURES
      ===================================================== */}

      {showFeatures && website.features.length > 0 && (
        <section className="px-6 py-24 md:py-32">
          <div className="mx-auto max-w-6xl">
            <div className="max-w-3xl">
              <div className="text-xs font-semibold uppercase tracking-[0.3em] text-black/40">
                Features
              </div>

              <h2 className="mt-4 text-4xl font-semibold tracking-tight md:text-5xl">
                專為使用者需求設計
              </h2>
            </div>

            <div className="mt-16 grid gap-6 md:grid-cols-3">
              {website.features.map((item, index) => (
                <div
                  key={`${item.title}-${index}`}
                  className="rounded-3xl border border-black/10 bg-white p-8 shadow-sm"
                >
                  <div className="text-sm text-black/30">
                    {String(index + 1).padStart(2, "0")}
                  </div>

                  <h3 className="mt-8 text-xl font-semibold">
                    {item.title}
                  </h3>

                  <p className="mt-4 leading-7 text-black/60">
                    {item.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* =====================================================
          HOW IT WORKS
      ===================================================== */}

      <section className="border-y border-black/10 bg-white px-6 py-24 md:py-32">
        <div className="mx-auto max-w-6xl">
          <div className="max-w-3xl">
            <div className="text-xs font-semibold uppercase tracking-[0.3em] text-black/40">
              How It Works
            </div>

            <h2 className="mt-4 text-4xl font-semibold tracking-tight md:text-5xl">
              簡單開始，快速進入使用狀態
            </h2>
          </div>

          <div className="mt-16 grid gap-6 md:grid-cols-3">
            <StepCard
              number="01"
              title="取得產品"
              description="完成購買後，即可取得完整產品內容。"
            />

            <StepCard
              number="02"
              title="開始使用"
              description="依照清楚的使用方式開始學習與練習。"
            />

            <StepCard
              number="03"
              title="完成目標"
              description="透過產品內容逐步完成你真正想達成的結果。"
            />
          </div>
        </div>
      </section>

      {/* =====================================================
          PRICING
      ===================================================== */}

      <section className="px-6 py-24 md:py-32">
        <div className="mx-auto max-w-5xl">
          <div className="text-center">
            <div className="text-xs font-semibold uppercase tracking-[0.3em] text-black/40">
              {website.pricing.label}
            </div>

            <h2 className="mt-4 text-4xl font-semibold tracking-tight md:text-5xl">
              {website.brand.name}
            </h2>
          </div>

          <div className="mx-auto mt-12 max-w-xl rounded-[2rem] border border-black/10 bg-white p-10 text-center shadow-sm md:p-14">
            <div className="text-sm text-black/40">
              {website.pricing.label}
            </div>

            <div className="mt-4 text-5xl font-semibold tracking-tight">
              {website.pricing.price}
            </div>

            <p className="mx-auto mt-5 max-w-md leading-7 text-black/60">
              {website.pricing.description}
            </p>

            <button
              type="button"
              onClick={() =>
                handleCTA(
                  website.pricing.ctaUrl
                )
              }
              className="mt-8 w-full rounded-full bg-black px-8 py-4 text-sm font-medium text-white transition hover:bg-black/80"
            >
              {website.pricing.cta}
            </button>

            {showCustomizationPath && website.secondaryPath?.cta && (
              <button
                type="button"
                onClick={() =>
                  handleCTA(
                    website.secondaryPath
                      ?.ctaUrl
                  )
                }
                className="mt-3 w-full rounded-full border border-black/20 bg-white px-8 py-4 text-sm font-medium text-black transition hover:bg-black/5"
              >
                {website.secondaryPath.cta}
              </button>
            )}
          </div>

          {showCustomizationPath && website.secondaryPath && (
            <div className="mx-auto mt-8 max-w-xl rounded-3xl border border-black/10 bg-white/60 p-6 text-center">
              <h3 className="text-xl font-semibold tracking-tight">
                {website.secondaryPath.title}
              </h3>

              <p className="mt-3 text-sm leading-6 text-black/60">
                {website.secondaryPath.description}
              </p>
            </div>
          )}
        </div>
      </section>

      {/* =====================================================
          SOCIAL PROOF
      ===================================================== */}

      {website.socialProof.length > 0 && (
        <section className="border-y border-black/10 bg-white px-6 py-24">
          <div className="mx-auto max-w-4xl text-center">
            <div className="text-xs font-semibold uppercase tracking-[0.3em] text-black/40">
              Proof
            </div>

            <h2 className="mt-4 text-4xl font-semibold tracking-tight md:text-5xl">
              真實使用者的回饋
            </h2>

            <div className="mt-10 space-y-4">
              {website.socialProof.map(
                (item, index) => (
                  <div
                    key={`${item}-${index}`}
                    className="rounded-3xl border border-black/10 p-8 text-xl font-medium tracking-tight md:text-2xl"
                  >
                    {item}
                  </div>
                )
              )}
            </div>
          </div>
        </section>
      )}

      {/* =====================================================
          FAQ
      ===================================================== */}

      {website.faq.length > 0 && (
        <section className="px-6 py-24 md:py-32">
          <div className="mx-auto max-w-4xl">
            <div className="text-xs font-semibold uppercase tracking-[0.3em] text-black/40">
              FAQ
            </div>

            <h2 className="mt-4 text-4xl font-semibold tracking-tight md:text-5xl">
              常見問題
            </h2>

            <div className="mt-12 divide-y divide-black/10">
              {website.faq.map((item, index) => (
                <div
                  key={`${item.question}-${index}`}
                  className="py-8"
                >
                  <h3 className="text-xl font-semibold">
                    {item.question}
                  </h3>

                  <p className="mt-4 max-w-3xl leading-7 text-black/60">
                    {item.answer}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* =====================================================
          FINAL CTA
      ===================================================== */}

      <section className="bg-black px-6 py-28 text-center text-white md:py-36">
        <div className="mx-auto max-w-3xl">
          <h2 className="text-4xl font-semibold tracking-tight md:text-6xl">
            {website.finalCta.title}
          </h2>

          <p className="mx-auto mt-6 max-w-xl text-lg leading-8 text-white/60">
            {website.finalCta.description}
          </p>

          <button
            type="button"
            onClick={() =>
              handleCTA(website.finalCta.ctaUrl)
            }
            className="mt-10 rounded-full bg-white px-8 py-4 text-sm font-medium text-black transition hover:bg-white/90"
          >
            {website.finalCta.cta}
          </button>

          {showCustomizationPath && website.secondaryPath?.cta && (
            <button
              type="button"
              onClick={() =>
                handleCTA(
                  website.secondaryPath
                    ?.ctaUrl
                )
              }
              className="ml-3 mt-10 rounded-full border border-white/30 bg-transparent px-8 py-4 text-sm font-medium text-white transition hover:bg-white/10"
            >
              {website.secondaryPath.cta}
            </button>
          )}
        </div>
      </section>

      {/* =====================================================
          FOOTER
      ===================================================== */}

      <footer className="bg-black px-6 pb-10 text-white">
        <div className="mx-auto flex max-w-6xl flex-col gap-3 border-t border-white/10 pt-10 text-sm text-white/40 md:flex-row md:items-center md:justify-between">
          <div>{website.brand.name}</div>

          <div>{website.brand.category}</div>
        </div>
      </footer>
    </main>
  );
}

/*
 * =========================================================
 * STEP CARD
 * =========================================================
 */

function StepCard({
  number,
  title,
  description,
}: {
  number: string;
  title: string;
  description: string;
}) {
  return (
    <div className="rounded-3xl border border-black/10 bg-[#f7f7f5] p-8">
      <div className="text-sm text-black/30">
        {number}
      </div>

      <h3 className="mt-8 text-2xl font-semibold">
        {title}
      </h3>

      <p className="mt-4 leading-7 text-black/60">
        {description}
      </p>
    </div>
  );
}
