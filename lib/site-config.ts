export const SITE_CONFIG = {
  // Deployment mode
  finalSiteOnlyMode: true,

  // Frontend visibility toggles
  showPdfLink: false,
  showCustomizationPath: false,
  showBenefits: false,
  showFeatures: false,

  // Per-track pricing behavior
  enablePerTrackPricing: true,
  defaultTrackUnitPrice: 100,
  pricingCurrency: "NT$",

  // Final site defaults
  finalSite: {
    brandName: "Sheet Music Store",
    brandCategory: "動漫 / 流行鋼琴樂譜",
    heroTitle: "選你想彈的歌，直接加入購買",
    heroDescription:
      "從 public/audio 自動匯入曲目，先聽再選，單曲 NT$100，完成後透過 LINE 下單。",
    primaryCta: "前往 LINE 下單",
    lineUrl: "https://lin.ee/SXgdmEI",
  },
};
