// app/api/user/route.ts
import { NextRequest } from "next/server";
import { z } from "zod";
import db from "@/lib/db";
import { getTokenFromRequest, verifyToken } from "@/lib/auth";
import { ok, badRequest, unauthorized, serverError } from "@/utils/apiResponse";
import { GIROS } from "@/lib/constants";

const UpdateUserSchema = z.object({
  name:    z.string().min(2, "El nombre debe tener al menos 2 caracteres").max(100).trim().optional(),
  email:   z.string().email("Email inválido").toLowerCase().trim().optional(),
  empresa: z.string().max(150).trim().optional(),
  giro:    z.enum(GIROS as [string, ...string[]]).optional(),
  ciudad:  z.string().max(100).trim().optional(),
});

export async function PATCH(request: NextRequest) {
  try {
    const token = getTokenFromRequest(request);
    if (!token) return unauthorized();
    const payload = await verifyToken(token);
    if (!payload) return unauthorized();

    const body = await request.json();
    const parsed = UpdateUserSchema.safeParse(body);
    if (!parsed.success) return badRequest(parsed.error.errors[0].message);

    const updates = parsed.data;

    // Si cambia email, verificar que no esté en uso
    if (updates.email && updates.email !== payload.email) {
      const existing = await db.user.findUnique({ where: { email: updates.email } });
      if (existing) return badRequest("Este email ya está en uso");
    }

    const user = await db.user.update({
      where: { id: payload.userId },
      data: updates,
      include: { subscription: true },
    });

    const sub = user.subscription;
    return ok({
      id: user.id,
      email: user.email,
      name: user.name,
      empresa: user.empresa,
      giro: user.giro,
      ciudad: user.ciudad,
      avatarUrl: user.avatarUrl,
      createdAt: user.createdAt.toISOString(),
      subscription: sub
        ? {
            id: sub.id,
            plan: sub.plan,
            creditsTotal: sub.creditsTotal,
            creditsUsed: sub.creditsUsed,
            creditsRemaining: sub.creditsTotal - sub.creditsUsed,
            cycleStartDate: sub.cycleStartDate.toISOString(),
            cycleEndDate: sub.cycleEndDate.toISOString(),
            active: sub.active,
          }
        : null,
    });
  } catch (error) {
    console.error("[USER PATCH]", error);
    return serverError();
  }
}
