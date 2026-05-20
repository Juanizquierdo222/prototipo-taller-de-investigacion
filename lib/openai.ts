// lib/openai.ts
// ⚠️  SERVER-SIDE ONLY — API key is NEVER sent to the browser.
// This module is imported exclusively from /app/api/* routes.

import OpenAI from "openai";

// ─── TYPES ────────────────────────────────────────────────

export type SupportedImageModel = "dall-e-3" | "gpt-image-1";

// DALL-E 3 sizes
type DallE3Size = "1024x1024" | "1792x1024" | "1024x1792";
// gpt-image-1 sizes
type GptImage1Size = "1024x1024" | "1536x1024" | "1024x1536" | "auto";

export type ImageSize = DallE3Size | GptImage1Size;
export type ImageQuality = "standard" | "hd";

export interface GenerateImageParams {
  prompt: string;
  size: ImageSize;
  quality: ImageQuality;
  model: SupportedImageModel;
}

export interface GenerateImageResult {
  /** "data:image/png;base64,..." — safe to use as <img src> directly.
   *  For production: upload to S3/R2/Cloudinary and store the CDN URL. */
  imageDataUri: string;
  /** DALL-E 3 rewrites prompts for safety/quality. gpt-image-1 returns original. */
  revisedPrompt: string;
  model: SupportedImageModel;
  size: ImageSize;
  quality: ImageQuality;
}

// ─── SINGLETON CLIENT ─────────────────────────────────────

let _client: OpenAI | null = null;

function getClient(): OpenAI {
  if (!process.env.OPENAI_API_KEY) {
    throw new Error(
      "OPENAI_API_KEY no está definida en .env. " +
        "Agrega tu key de https://platform.openai.com/api-keys"
    );
  }
  if (!_client) {
    _client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  }
  return _client;
}

// ─── IMAGE GENERATION ─────────────────────────────────────

export async function generateImage(
  params: GenerateImageParams
): Promise<GenerateImageResult> {
  const client = getClient();
  const { prompt, size, quality, model } = params;

  // ── DALL-E 3 ────────────────────────────────────────────
  if (model === "dall-e-3") {
    // Validate size for DALL-E 3
    const validDallE3Sizes: DallE3Size[] = [
      "1024x1024",
      "1792x1024",
      "1024x1792",
    ];
    const safeSize: DallE3Size = validDallE3Sizes.includes(size as DallE3Size)
      ? (size as DallE3Size)
      : "1024x1024";
    const response = await client.images.generate({
  model: "dall-e-3",
  prompt,
  n: 1,
  size: safeSize,
  quality: quality === "hd" ? "hd" : "standard",
});

const imageData = response.data?.[0];

const imageUrl = imageData?.url;
const revisedPrompt = imageData?.revised_prompt ?? prompt;

if (!imageUrl) {
  throw new Error(
    "OpenAI no devolvió imagen. Intenta de nuevo."
  );
}

return {
  imageDataUri: imageUrl,
  revisedPrompt,
  model: "dall-e-3",
  size: safeSize,
  quality,
};
    
  }

  // ── gpt-image-1 ─────────────────────────────────────────
  // Note: gpt-image-1 requires special API access on your OpenAI account.
  // It uses a slightly different API surface.
  const validGptSizes: GptImage1Size[] = [
    "1024x1024",
    "1536x1024",
    "1024x1536",
    "auto",
  ];
  const safeGptSize: GptImage1Size = validGptSizes.includes(
    size as GptImage1Size
  )
    ? (size as GptImage1Size)
    : "1024x1024";

  // gpt-image-1 uses b64_json by default; response_format param is not supported
  const response = await (client.images.generate as Function)({
    model: "gpt-image-1",
    prompt,
    n: 1,
    size: safeGptSize,
    // quality: "high" | "medium" | "low" for gpt-image-1
    quality: quality === "hd" ? "high" : "medium",
  });

  const b64 = response.data[0].b64_json;
  if (!b64) {
    throw new Error("OpenAI no devolvió datos de imagen. Intenta de nuevo.");
  }

  return {
    imageDataUri: `data:image/png;base64,${b64}`,
    revisedPrompt: prompt, // gpt-image-1 doesn't revise prompts
    model: "gpt-image-1",
    size: safeGptSize,
    quality,
  };
}

// ─── PROMPT ENHANCER ──────────────────────────────────────
// Turns a short user description into a rich generation prompt
// without burning an extra Claude credit.

const STYLE_DESCRIPTORS: Record<string, string> = {
  fotorrealista:
    "photorealistic, professional commercial photography, 8K resolution, sharp focus, perfect lighting",
  "ilustración digital":
    "digital illustration, vibrant flat colors, clean vector-like design, modern graphic style",
  acuarela:
    "watercolor painting, soft translucent washes, delicate brushstrokes, artistic texture",
  minimalista:
    "minimalist design, clean composition, negative space, modern aesthetic, simple elegant",
  "vintage / retro":
    "vintage retro style, warm sepia tones, nostalgic feel, film grain texture, classic aesthetic",
  "editorial / magazine":
    "editorial photography, magazine cover quality, fashion-forward composition, studio lighting",
};

export function buildEnhancedImagePrompt(params: {
  userPrompt: string;
  style: string;
  model: SupportedImageModel;
}): string {
  const { userPrompt, style, model } = params;
  const styleDescriptor =
    STYLE_DESCRIPTORS[style.toLowerCase()] ??
    `${style} style, high quality`;

  const basePrompt = [
    userPrompt.trim(),
    styleDescriptor,
    "Caribbean Mexico setting, professional marketing material",
    "vibrant natural colors, excellent composition",
  ].join(", ");

  // DALL-E 3 handles negative prompts poorly — keep prompt positive only.
  // gpt-image-1 accepts richer instructions.
  if (model === "gpt-image-1") {
    return (
      basePrompt +
      ". No text overlays, no watermarks, no logos, no people unless requested."
    );
  }

  return basePrompt;
}

// ─── CREDIT COST HELPER ───────────────────────────────────

export function getImageCreditCost(quality: ImageQuality): number {
  const hdCost = parseInt(process.env.IMAGE_CREDITS_HD ?? "2");
  const stdCost = parseInt(process.env.IMAGE_CREDITS_STANDARD ?? "1");
  return quality === "hd" ? hdCost : stdCost;
}

// ─── SIZE LABEL HELPER ────────────────────────────────────

export function getSizeLabel(size: string): string {
  const labels: Record<string, string> = {
    "1024x1024": "Cuadrada (1:1)",
    "1792x1024": "Horizontal (16:9)",
    "1024x1792": "Vertical (9:16)",
    "1536x1024": "Horizontal (3:2)",
    "1024x1536": "Vertical (2:3)",
    auto: "Automático",
  };
  return labels[size] ?? size;
}
