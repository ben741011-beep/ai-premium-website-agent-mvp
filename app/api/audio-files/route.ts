import { readdir } from "fs/promises";
import path from "path";

type MediaItem = {
  title: string;
  audioUrl?: string;
  sheetUrl?: string;
};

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

export async function GET() {
  try {
    const audioDir = path.join(
      process.cwd(),
      "public",
      "audio"
    );

    const fileNames = await readdir(audioDir);

    const grouped = new Map<string, MediaItem>();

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

      const encodedName = encodeURIComponent(fileName);
      const publicUrl = `/audio/${encodedName}`;

      if (AUDIO_EXTENSIONS.has(ext)) {
        current.audioUrl = publicUrl;
      }

      if (SHEET_EXTENSIONS.has(ext)) {
        current.sheetUrl = publicUrl;
      }

      grouped.set(baseName, current);
    }

    const items = Array.from(grouped.values())
      .filter(
        (item) => item.audioUrl || item.sheetUrl
      )
      .sort((a, b) =>
        a.title.localeCompare(b.title, "zh-Hant")
      );

    return new Response(
      JSON.stringify({ items }),
      {
        status: 200,
        headers: {
          "Content-Type": "application/json; charset=utf-8",
        },
      }
    );
  } catch (error) {
    return new Response(
      JSON.stringify({
        error: "Failed to read /public/audio",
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
