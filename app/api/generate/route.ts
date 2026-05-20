// app/api/generate/route.ts
// ⚠️ SEGURO: La API key de Anthropic NUNCA llega al browser
import { NextRequest } from "next/server";
import { z } from "zod";
import db from "@/lib/db";
import { getTokenFromRequest, verifyToken } from "@/lib/auth";
import { generateText, buildContentPrompt } from "@/lib/anthropic";
import { checkRateLimit } from "@/lib/rateLimit";
import { CONTENT_TYPE_TO_DB } from "@/lib/constants";
import {
  ok, badRequest, unauthorized, forbidden,
  tooManyRequests, serverError,
} from "@/utils/apiResponse";

const GenerateSchema = z.object({
  contentType: z.enum([
    "post_instagram","post_facebook","copy_ads","descripcion",
    "email","whatsapp","blog","slogan","travel_package",
  ]),
  negocio:  z.string().min(3, "Describe tu negocio (mínimo 3 caracteres)").max(200).trim(),
  servicio: z.string().max(200).trim().default(""),
  publico:  z.string().max(200).trim().default(""),
  tono:     z.string().max(50).trim().default("Profesional"),
  extras:   z.string().max(500).trim().default(""),
  typeLabel: z.string().max(50).trim(),
});

export async function POST(request: NextRequest) {
  try {
    // ── Auth ──────────────────────────────────────────────
    const token = getTokenFromRequest(request);
    if (!token) return unauthorized();
    const payload = await verifyToken(token);
    if (!payload) return unauthorized("Sesión expirada. Inicia sesión nuevamente.");

    // ── Rate limit por usuario ─────────────────────────────
    const rl = checkRateLimit(`generate:${payload.userId}`);
    if (!rl.allowed) {
      return tooManyRequests(
        `Límite de generaciones alcanzado. Intenta de nuevo en ${Math.ceil((rl.resetAt - Date.now()) / 1000)}s`
      );
    }

    // ── Validar input ──────────────────────────────────────
    const body = await request.json();
    const parsed = GenerateSchema.safeParse(body);
    if (!parsed.success) return badRequest(parsed.error.errors[0].message);
    const { contentType, negocio, servicio, publico, tono, extras, typeLabel } = parsed.data;

    // ── Verificar créditos ─────────────────────────────────
    const subscription = await db.subscription.findUnique({
      where: { userId: payload.userId },
    });

    if (!subscription || !subscription.active) {
      return forbidden("No tienes una suscripción activa.");
    }

    const creditsRemaining = subscription.creditsTotal - subscription.creditsUsed;
    if (creditsRemaining <= 0) {
      return forbidden("Sin créditos disponibles. Recarga tu plan para continuar.");
    }

    // ── Llamar a Claude (server-side) ──────────────────────
    const prompt = buildContentPrompt({ typeLabel, negocio, servicio, publico, tono, extras });
    const result = await generateText(prompt, 1200);

    // ── Guardar en DB y descontar crédito (transacción) ────
    const [generation] = await db.$transaction([
      db.generation.create({
        data: {
          userId: payload.userId,
          type: "CONTENT",
          contentType: CONTENT_TYPE_TO_DB[contentType] as never,
          negocio, servicio, publico, tono, extras,
          prompt,
          result,
          creditsUsed: 1,
        },
      }),
      db.subscription.update({
        where: { userId: payload.userId },
        data: { creditsUsed: { increment: 1 } },
      }),
    ]);

    return ok({
      result,
      creditsRemaining: creditsRemaining - 1,
      generationId: generation.id,
    });
  } catch (error) {
    console.error("[GENERATE]", error);
    const msg = error instanceof Error ? error.message : "Error desconocido";
    if (msg.includes("API key")) return serverError("Error de configuración del servidor");
    return serverError("Error al generar contenido. Intenta de nuevo.");
  }
}
