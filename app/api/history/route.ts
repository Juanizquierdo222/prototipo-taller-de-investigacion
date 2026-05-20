// app/api/history/route.ts
import { NextRequest } from "next/server";
import { z } from "zod";
import db from "@/lib/db";
import { getTokenFromRequest, verifyToken } from "@/lib/auth";
import { ok, badRequest, unauthorized, serverError } from "@/utils/apiResponse";

export async function GET(request: NextRequest) {
  try {
    const token = getTokenFromRequest(request);
    if (!token) return unauthorized();
    const payload = await verifyToken(token);
    if (!payload) return unauthorized();

    const { searchParams } = new URL(request.url);
    const page  = Math.max(1, parseInt(searchParams.get("page")  ?? "1"));
    const limit = Math.min(50, parseInt(searchParams.get("limit") ?? "20"));
    const type  = searchParams.get("type"); // "CONTENT" | "IMAGE_PROMPT" | null

    const where = {
      userId: payload.userId,
      ...(type ? { type: type as "CONTENT" | "IMAGE_PROMPT" } : {}),
    };

    const [generations, total] = await db.$transaction([
      db.generation.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * limit,
        take: limit,
        select: {
          id: true,
          type: true,
          contentType: true,
          negocio: true,
          servicio: true,
          result: true,
          imageUrl: true,
          imageSize: true,
          imageModel: true,
          imageQuality: true,
          creditsUsed: true,
          createdAt: true,
        },
      }),
      db.generation.count({ where }),
    ]);

    return ok({
      generations: generations.map((g) => ({
        ...g,
        createdAt: g.createdAt.toISOString(),
      })),
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
        hasMore: page * limit < total,
      },
    });
  } catch (error) {
    console.error("[HISTORY GET]", error);
    return serverError();
  }
}

// DELETE /api/history?id=xxx  o  DELETE /api/history?all=true
export async function DELETE(request: NextRequest) {
  try {
    const token = getTokenFromRequest(request);
    if (!token) return unauthorized();
    const payload = await verifyToken(token);
    if (!payload) return unauthorized();

    const { searchParams } = new URL(request.url);
    const id  = searchParams.get("id");
    const all = searchParams.get("all") === "true";

    if (all) {
      const { count } = await db.generation.deleteMany({
        where: { userId: payload.userId },
      });
      return ok({ deleted: count });
    }

    if (!id) return badRequest("Proporciona id o all=true");

    // Verificar que pertenece al usuario
    const gen = await db.generation.findFirst({
      where: { id, userId: payload.userId },
    });
    if (!gen) return badRequest("Generación no encontrada");

    await db.generation.delete({ where: { id } });
    return ok({ deleted: 1 });
  } catch (error) {
    console.error("[HISTORY DELETE]", error);
    return serverError();
  }
}
