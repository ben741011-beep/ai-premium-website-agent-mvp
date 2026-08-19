import type {
  CopyResult,
  StrategyResult,
} from "./types";

export type QualityIssue = {
  type: string;
  message: string;
};

export type QualityResult = {
  score: number;
  passed: boolean;
  issues: QualityIssue[];
};

export function checkCopyQuality(
  copy: CopyResult,
  strategy: StrategyResult
): QualityResult {
  const issues: QualityIssue[] = [];

  const allText = [
    copy.heroTitle,
    copy.heroDescription,
    copy.primaryCta,
    ...copy.benefits.flatMap((item) => [
      item.title,
      item.description,
    ]),
    ...copy.features.flatMap((item) => [
      item.title,
      item.description,
    ]),
    ...copy.socialProof,
    ...copy.faq.flatMap((item) => [
      item.question,
      item.answer,
    ]),
    copy.finalTitle,
    copy.finalDescription,
    copy.finalCta,
  ].join(" ");

  if (!copy.heroTitle.trim()) {
    issues.push({
      type: "hero",
      message: "Hero 缺少標題。",
    });
  }

  if (!copy.heroDescription.trim()) {
    issues.push({
      type: "hero",
      message: "Hero 缺少描述。",
    });
  }

  if (!copy.primaryCta.trim()) {
    issues.push({
      type: "cta",
      message: "缺少主要 CTA。",
    });
  }

  if (copy.benefits.length < 3) {
    issues.push({
      type: "benefits",
      message: "利益點不足。",
    });
  }

  if (copy.features.length < 2) {
    issues.push({
      type: "features",
      message: "產品功能不足。",
    });
  }

  if (copy.faq.length < 3) {
    issues.push({
      type: "faq",
      message: "FAQ 不足。",
    });
  }

  if (
    strategy.ctaMode === "learning" &&
    !/學習|開始|練習|體驗/.test(copy.primaryCta)
  ) {
    issues.push({
      type: "cta",
      message: "學習型產品的 CTA 與策略不一致。",
    });
  }

  if (
    strategy.ctaMode === "booking" &&
    !/預約|諮詢|立即/.test(copy.primaryCta)
  ) {
    issues.push({
      type: "cta",
      message: "預約型產品的 CTA 與策略不一致。",
    });
  }

  if (
    strategy.ctaMode === "subscription" &&
    !/訂閱|開始|試用/.test(copy.primaryCta)
  ) {
    issues.push({
      type: "cta",
      message: "訂閱型產品的 CTA 與策略不一致。",
    });
  }

  if (
    /更有效率的方式|交給更有效率|真正重要的事情/.test(
      allText
    ) &&
    strategy.persuasionMode !== "efficiency"
  ) {
    issues.push({
      type: "positioning",
      message: "Copy 使用效率導向語言，但目前策略不是 efficiency。",
    });
  }

  const proof = copy.socialProof;

  if (
    proof.some(
      (v: string) =>
        /超過\d[，,]?$/.test(v) ||
        /已有超過\d+$/.test(v)
    )
  ) {
    issues.push({
      type: "proof",
      message: "Proof 可能包含缺乏具體來源的數字，請確認真實性。",
    });
  }

  const score = Math.max(
    0,
    100 - issues.length * 10
  );

  return {
    score,
    passed: issues.length === 0,
    issues,
  };
}

export default checkCopyQuality;