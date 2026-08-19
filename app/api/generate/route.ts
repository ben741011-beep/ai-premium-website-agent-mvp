import { NextResponse } from "next/server";
import { generateWebsite } from "@/lib/ai/generate";
import type { ProductInput } from "@/lib/ai/types";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as Partial<ProductInput>;

    console.log("=== Generate API Input ===");
    console.log(JSON.stringify(body, null, 2));

    if (!body.productName?.trim()) {
      return new Response(
        JSON.stringify({
          error: "productName is required",
        }),
        {
          status: 400,
          headers: {
            "Content-Type": "application/json; charset=utf-8",
          },
        }
      );
    }

    if (!body.description?.trim()) {
      return new Response(
        JSON.stringify({
          error: "description is required",
        }),
        {
          status: 400,
          headers: {
            "Content-Type": "application/json; charset=utf-8",
          },
        }
      );
    }

    if (!body.audience?.trim()) {
      return new Response(
        JSON.stringify({
          error: "audience is required",
        }),
        {
          status: 400,
          headers: {
            "Content-Type": "application/json; charset=utf-8",
          },
        }
      );
    }

    const input: ProductInput = {
      productName: body.productName.trim(),
      description: body.description.trim(),
      audience: body.audience.trim(),
      price: body.price?.trim(),
      category: body.category?.trim(),

      features:
        typeof body.features === "string"
          ? body.features
              .split(/\r?\n|[,，]/)
              .map((item) => item.trim())
              .filter(Boolean)
          : body.features?.join("\n"),

      benefits:
        typeof body.benefits === "string"
          ? body.benefits
              .split(/\r?\n|[,，]/)
              .map((item) => item.trim())
              .filter(Boolean)
          : body.benefits,

      proof: body.proof?.trim(),
      tone: body.tone?.trim(),
      goal: body.goal?.trim(),
      ctaUrl: body.ctaUrl?.trim(),
      inquiryUrl: body.inquiryUrl?.trim(),

      // Customer-provided product assets
      productPreview: body.productPreview,

      businessModel: body.businessModel ?? "product_sales",
      conversionGoal: body.conversionGoal ?? "purchase",
    };

    const result = await generateWebsite(input);

    console.log("=== Generate API Success ===");

    return new Response(
      JSON.stringify(result),
      {
        status: 200,
        headers: {
          "Content-Type": "application/json; charset=utf-8",
        },
      }
    );
  } catch (error) {
    console.error("=== Generate API Error ===");
    console.error(error);

    return new Response(
      JSON.stringify({
        error: "Failed to generate website",
        detail:
          error instanceof Error
            ? error.message
            : "Unknown error",
      }),
      {
        status: 500,
        headers: {
          "Content-Type": "application/json; charset=utf-8",
        },
      }
    );
  }
}
