import { readdir } from "fs/promises";
import path from "path";

import type { WebsiteSpec } from "./ai/types";
import { SITE_CONFIG } from "./site-config";

const AUDIO_EXTENSIONS = new Set([
  ".mp3",
  ".mp4",
  ".wav",
  ".m4a",
  ".ogg",
]);

const SHEET_EXTENSIONS = new Set([".pdf"]);

function titleFromBaseName(baseName: string): string {
  return baseName
    .replace(/[_-]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

async function readProductPreviewFromPublicAudio() {
  const audioDir = path.join(
    process.cwd(),
    "public",
    "audio"
  );

  const fileNames = await readdir(audioDir);

  const grouped = new Map<
    string,
    {
      title: string;
      audioUrl?: string;
      sheetUrl?: string;
    }
  >();

  for (const fileName of fileNames) {
    const ext = path.extname(fileName).toLowerCase();

    if (
      !AUDIO_EXTENSIONS.has(ext) &&
      !SHEET_EXTENSIONS.has(ext)
    ) {
      continue;
    }

    const baseName = path.basename(
      fileName,
      ext
    );

    const current =
      grouped.get(baseName) || {
        title: titleFromBaseName(baseName),
      };

    const publicUrl = `/audio/${encodeURIComponent(fileName)}`;

    if (AUDIO_EXTENSIONS.has(ext)) {
      current.audioUrl = publicUrl;
    }

    if (SHEET_EXTENSIONS.has(ext)) {
      current.sheetUrl = publicUrl;
    }

    grouped.set(baseName, current);
  }

  return Array.from(grouped.values())
    .filter((item) => item.audioUrl)
    .sort((a, b) =>
      a.title.localeCompare(b.title, "zh-Hant")
    );
}

export async function buildFinalWebsiteSpec(): Promise<WebsiteSpec> {
  const previewItems =
    await readProductPreviewFromPublicAudio();

  return {
    brand: {
      name: SITE_CONFIG.finalSite.brandName,
      category: SITE_CONFIG.finalSite.brandCategory,
    },

    theme: {
      style: "Premium",
      background: "#f7f7f5",
      foreground: "#111111",
      accent: "#111111",
    },

    hero: {
      eyebrow: SITE_CONFIG.finalSite.brandCategory,
      title: SITE_CONFIG.finalSite.heroTitle,
      description:
        SITE_CONFIG.finalSite.heroDescription,
      cta: SITE_CONFIG.finalSite.primaryCta,
      ctaUrl: SITE_CONFIG.finalSite.lineUrl,
    },

    productPreview: {
      title: "可購買曲目",
      description:
        "每首皆可先試聽，再決定是否加入購買。",
      items: previewItems,
    },

    trackPricing:
      SITE_CONFIG.enablePerTrackPricing
        ? {
            enabled: true,
            unitPrice:
              SITE_CONFIG.defaultTrackUnitPrice,
            currency:
              SITE_CONFIG.pricingCurrency,
          }
        : undefined,

    benefits: [
      {
        title: "先聽再買",
        description:
          "每首提供試聽，降低盲買風險，挑到最想彈的版本。",
      },
      {
        title: "單曲計價透明",
        description: `固定 ${SITE_CONFIG.pricingCurrency}${SITE_CONFIG.defaultTrackUnitPrice} / 首，買幾首算幾首。`,
      },
    ],

    features: [
      {
        title: "自動曲目清單",
        description:
          "只要把音檔放進 public/audio，網站會自動帶入曲目。",
      },
      {
        title: "LINE 即時下單",
        description:
          "加入購物車後可直接前往 LINE，快速完成詢問與下單。",
      },
    ],

    socialProof: [],

    pricing: {
      label: "Per Track",
      price: `${SITE_CONFIG.pricingCurrency}${SITE_CONFIG.defaultTrackUnitPrice} / 首`,
      description:
        "可自由勾選曲目，系統會自動計算總金額。",
      cta: "前往 LINE 下單",
      ctaUrl: SITE_CONFIG.finalSite.lineUrl,
    },

    faq: [
      {
        question: "如何購買？",
        answer:
          "先勾選想要的曲目，再點擊下單按鈕前往 LINE。",
      },
      {
        question: "可以客製化改編嗎？",
        answer:
          "目前網站先以現成曲目販售為主，若有特殊需求可於 LINE 詢問。",
      },
    ],

    finalCta: {
      title: "選好曲目，現在就下單",
      description:
        "把想要的歌加入購物車後，直接透過 LINE 完成下單流程。",
      cta: "前往 LINE 下單",
      ctaUrl: SITE_CONFIG.finalSite.lineUrl,
    },

    secondaryPath: {
      title: "",
      description: "",
      cta: "",
      ctaUrl: SITE_CONFIG.finalSite.lineUrl,
    },
  };
}
