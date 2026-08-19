"use client";

type Props = {
  currentStep?: number;
  active?: number;
};

const steps = [
  "Product Input",
  "Research AI",
  "Strategy AI",
  "Copy AI",
  "WebsiteSpec",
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