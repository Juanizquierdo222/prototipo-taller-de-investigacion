// app/api/images/route.ts
// POST  /api/images          — generate a real image with OpenAI
// GET   /api/images?page=1   — paginated image history for current user
// ⚠️  SECURE: OPENAI_API_KEY lives only here, never in the browser.

import { NextRequest } from "next/server";
import { z } from "zod";
import db from "@/lib/db";
import { getTokenFromRequest, verifyToken } from "@/lib/auth";
import {
  generateImage,
  buildEnhancedImagePrompt,
  getImageCreditCost,
  type SupportedImageModel,
  type ImageSize,
  type ImageQuality,
} from "@/lib/openai";
import { checkRateLimit } from "@/lib/rateLimit";
import {
  ok,
  badRequest,
  unauthorized,
  forbidden,
  tooManyRequests,
  serverError,
} from "@/utils/apiResponse";

// ─── VALIDATION SCHEMA ────────────────────────────────────

const DALL_E3_SIZES   = ["1024x1024", "1792x1024", "1024x1792"] as const;
const GPT_IMAGE1_SIZES = ["1024x1024", "1536x1024", "1024x1536", "auto"] as const;
const ALL_SIZES = [...new Set([...DALL_E3_SIZES, ...GPT_IMAGE1_SIZES])] as const;

const GenerateImageSchema = z.object({
  prompt: z
    .string()
    .min(5, "Describe la imagen (mínimo 5 caracteres)")
    .max(3000, "El prompt es demasiado largo (máx 3000 caracteres)")
    .trim(),
  style:   z.string().max(60).trim().default("fotorrealista"),
  size:    z.enum(ALL_SIZES as unknown as [string, ...string[]]).default("1024x1024"),
  quality: z.enum(["standard", "hd"]).default("standard"),
  model:   z.enum(["dall-e-3", "gpt-image-1"]).default("dall-e-3"),
});

// ─── POST — Generate image ─────────────────────────────────

export async function POST(request: NextRequest) {
  try {
    // ── 1. Auth ───────────────────────────────────────────
    const token = getTokenFromRequest(request);
    if (!token) return unauthorized();

    const payload = await verifyToken(token);
    if (!payload) return unauthorized("Sesión expirada. Inicia sesión nuevamente.");

    // ── 2. Rate limiting (stricter than text — image gen is expensive) ─
    const rl = checkRateLimit(`image-gen:${payload.userId}`);
    if (!rl.allowed) {
      return tooManyRequests(
        `Límite alcanzado. Intenta en ${Math.ceil((rl.resetAt - Date.now()) / 1000)}s`
      );
    }

    // ── 3. Validate input ─────────────────────────────────
    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return badRequest("Cuerpo de solicitud inválido");
    }

    const parsed = GenerateImageSchema.safeParse(body);
    if (!parsed.success) {
      return badRequest(parsed.error.errors[0].message);
    }
    const { prompt, style, size, quality, model } = parsed.data;

    // ── 4. Credits check ──────────────────────────────────
    const subscription = await db.subscription.findUnique({
      where: { userId: payload.userId },
    });

    if (!subscription || !subscription.active) {
      return forbidden("No tienes una suscripción activa.");
    }

    const creditCost = getImageCreditCost(quality as ImageQuality);
    const creditsRemaining = subscription.creditsTotal - subscription.creditsUsed;

    if (creditsRemaining < creditCost) {
      return forbidden(
        `Créditos insuficientes. Necesitas ${creditCost} crédito${creditCost > 1 ? "s" : ""} ` +
        `(tienes ${creditsRemaining}).`
      );
    }

    // ── 5. Build enhanced prompt ──────────────────────────
    const enhancedPrompt = buildEnhancedImagePrompt({
      userPrompt: prompt,
      style,
      model: model as SupportedImageModel,
    });

    // ── 6. Call OpenAI Images API (SERVER-SIDE ONLY) ──────
    const imageResult = await generateImage({
      prompt:  enhancedPrompt,
      size:    size as ImageSize,
      quality: quality as ImageQuality,
      model:   model as SupportedImageModel,
    });

    // ── 7. Persist + deduct credits (atomic transaction) ──
    const [generation] = await db.$transaction([
      db.generation.create({
        data: {
          userId:       payload.userId,
          type:         "IMAGE_GENERATION",
          negocio:      prompt,                    // original user prompt
          extras:       style,
          prompt:       enhancedPrompt,
          result:       imageResult.revisedPrompt, // text result = revised prompt
          imageUrl:     imageResult.imageDataUri,  // base64 data URI
          imageSize:    imageResult.size,
          imageModel:   imageResult.model,
          imageQuality: quality,
          revisedPrompt: imageResult.revisedPrompt,
          creditsUsed:  creditCost,
        },
      }),
      db.subscription.update({
        where: { userId: payload.userId },
        data: { creditsUsed: { increment: creditCost } },
      }),
    ]);

    // ── 8. Return to client ───────────────────────────────
    return ok({
      generationId:    generation.id,
      imageDataUri:    imageResult.imageDataUri,
      revisedPrompt:   imageResult.revisedPrompt,
      originalPrompt:  prompt,
      enhancedPrompt,
      model:           imageResult.model,
      size:            imageResult.size,
      quality,
      creditsUsed:     creditCost,
      creditsRemaining: creditsRemaining - creditCost,
    });
  } catch (error) {
    console.error("[IMAGE GENERATE]", error);

    if (error instanceof Error) {
      const msg = error.message;

      if (msg.includes("OPENAI_API_KEY")) {
        return serverError("OpenAI no está configurado. Agrega OPENAI_API_KEY en .env");
      }
      if (
        msg.toLowerCase().includes("content_policy_violation") ||
        msg.toLowerCase().includes("safety system")
      ) {
        return badRequest(
          "Tu descripción fue bloqueada por las políticas de contenido de OpenAI. " +
            "Intenta una descripción diferente."
        );
      }
      if (msg.toLowerCase().includes("billing") || msg.toLowerCase().includes("quota")) {
        return serverError("Cuota de OpenAI agotada. Contacta al administrador.");
      }
      if (msg.toLowerCase().includes("rate_limit")) {
        return tooManyRequests("OpenAI está ocupado. Espera unos segundos e intenta de nuevo.");
      }
    }

    return serverError("Error al generar la imagen. Intenta de nuevo en unos momentos.");
  }
}

// ─── GET — Paginated image history ────────────────────────

export async function GET(request: NextRequest) {
  try {
    const token = getTokenFromRequest(request);
    if (!token) return unauthorized();

    const payload = await verifyToken(token);
    if (!payload) return unauthorized();

    const { searchParams } = new URL(request.url);
    const page  = Math.max(1, parseInt(searchParams.get("page")  ?? "1"));
    const limit = Math.min(20, parseInt(searchParams.get("limit") ?? "9"));

    const [images, total] = await db.$transaction([
      db.generation.findMany({
        where: {
          userId:   payload.userId,
          type:     "IMAGE_GENERATION",
          imageUrl: { not: null },
        },
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * limit,
        take: limit,
        select: {
          id:           true,
          negocio:      true,
          imageUrl:     true,
          imageSize:    true,
          imageModel:   true,
          imageQuality: true,
          revisedPrompt: true,
          creditsUsed:  true,
          createdAt:    true,
        },
      }),
      db.generation.count({
        where: {
          userId:   payload.userId,
          type:     "IMAGE_GENERATION",
          imageUrl: { not: null },
        },
      }),
    ]);

    return ok({
      images: images.map((img) => ({
        ...img,
        createdAt: img.createdAt.toISOString(),
      })),
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
        hasMore:    page * limit < total,
      },
    });
  } catch (error) {
    console.error("[IMAGE HISTORY]", error);
    return serverError();
  }
}
