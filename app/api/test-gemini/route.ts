import { NextResponse } from "next/server";
import {
  generateWithGemini,
  isGeminiConfigured,
} from "../../../lib/ai/gemini";

export async function GET() {
  if (!isGeminiConfigured()) {
    return NextResponse.json(
      {
        success: false,
        error: "GEMINI_API_KEY is not configured.",
      },
      { status: 500 }
    );
  }

  try {
    const result = await generateWithGemini(
      "請用繁體中文回答：如果我要建立一個 AI Premium Website Agent，它的核心功能是什麼？請用三點回答。"
    );

    return NextResponse.json({
      success: true,
      model: process.env.GEMINI_MODEL || "gemini-2.5-flash",
      result,
    });
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        error:
          error instanceof Error
            ? error.message
            : String(error),
      },
      { status: 500 }
    );
  }
}
