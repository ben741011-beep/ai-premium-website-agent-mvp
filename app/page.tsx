import WebsiteRenderer from "@/components/website/WebsiteRenderer";
import { buildFinalWebsiteSpec } from "@/lib/final-site";
import { SITE_CONFIG } from "@/lib/site-config";
import Link from "next/link";

export default async function HomePage() {
  if (SITE_CONFIG.finalSiteOnlyMode) {
    const website = await buildFinalWebsiteSpec();
    return <WebsiteRenderer website={website} />;
  }

  return (
    <main className="min-h-screen bg-[#f7f7f5]">
      <section className="mx-auto max-w-6xl px-6 py-24">
        <div className="max-w-3xl">
          <div className="mb-6 inline-flex rounded-full border border-black/10 bg-white px-4 py-2 text-sm">
            AI Premium Website Agent
          </div>

          <h1 className="text-6xl font-semibold leading-tight tracking-tight">
            Turn any product
            <br />
            into a premium website.
          </h1>

          <p className="mt-8 max-w-2xl text-xl leading-8 text-black/60">
            Product Input goes through Research AI, Strategy AI, and Copy AI,
            then becomes a conversion-ready WebsiteSpec for premium offers.
          </p>

          <div className="mt-10">
            <Link
              href="/create"
              className="inline-flex rounded-full bg-black px-7 py-4 font-medium text-white transition hover:bg-black/80"
            >
              Create Website →
            </Link>
          </div>
        </div>

        <div className="mt-24 grid gap-6 md:grid-cols-3">
          {[
            ["01", "Research AI", "Turn product input into customer insights."],
            ["02", "Strategy AI", "Create positioning, promise, and conversion direction."],
            ["03", "Copy AI", "Generate hero, benefits, FAQ, and website-ready copy."],
          ].map(([number, title, description]) => (
            <div
              key={number}
              className="rounded-3xl border border-black/10 bg-white p-8"
            >
              <div className="text-sm text-black/40">{number}</div>
              <h2 className="mt-8 text-2xl font-semibold">{title}</h2>
              <p className="mt-3 leading-7 text-black/60">{description}</p>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
