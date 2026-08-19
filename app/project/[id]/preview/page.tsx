"use client";

import { useEffect, useState } from "react";

import WebsiteRenderer from "@/components/website/WebsiteRenderer";
import type { WebsiteSpec } from "@/lib/ai/types";

import { generateMockWebsite } from "@/lib/ai/mock";

export default function PreviewPage() {
  const [website, setWebsite] =
    useState<WebsiteSpec | null>(null);

  useEffect(() => {
    const storedWebsite =
      localStorage.getItem("website-spec");

    /*
     * Load generated website
     */

    if (storedWebsite) {
      try {
        const parsedWebsite =
          JSON.parse(storedWebsite);

        setWebsite(parsedWebsite);
      } catch (error) {
        console.error(
          "Invalid website specification",
          error
        );

        setWebsite(
          generateMockWebsite({
            productName: "Premium Product",
            description:
              "A premium product designed for modern customers.",
            price: "NT$990",
            audience: "Modern customers",
            style: "Premium",
          })
        );
      }
    } else {
      /*
       * Fallback mock website
       * when no generated website exists.
       */

      setWebsite(
        generateMockWebsite({
          productName: "Premium Product",
          description:
            "A premium product designed for modern customers.",
          price: "NT$990",
          audience: "Modern customers",
          style: "Premium",
        })
      );
    }
  }, []);

  /*
   * Loading
   */

  if (!website) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#f7f7f5]">
        <div className="text-sm text-black/50">
          Loading website...
        </div>
      </main>
    );
  }

  /*
   * Customer website preview
   */

  return (
    <main className="min-h-screen bg-[#f7f7f5]">
      {/* PREVIEW TOOLBAR */}

      <div className="sticky top-0 z-50 flex items-center justify-between border-b border-black/10 bg-white/90 px-6 py-4 backdrop-blur">
        <div>
          <div className="text-xs font-medium uppercase tracking-[0.2em] text-black/40">
            Website Preview
          </div>

          <div className="mt-1 text-sm font-medium">
            {website.brand.name}
          </div>
        </div>

        <div className="flex items-center gap-3">
          {/* CREATE NEW */}

          <a
            href="/create"
            className="rounded-full border border-black/10 px-5 py-2 text-sm transition hover:bg-black/5"
          >
            Create New
          </a>

          {/* SHARE */}

          <button
            type="button"
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(
                  window.location.href
                );

                alert("Preview URL copied.");
              } catch {
                alert(
                  "Unable to copy preview URL."
                );
              }
            }}
            className="rounded-full bg-black px-5 py-2 text-sm text-white transition hover:bg-black/80"
          >
            Share
          </button>
        </div>
      </div>

      {/* CUSTOMER WEBSITE */}

      <WebsiteRenderer website={website} />
    </main>
  );
}

