// app/api/auth/me/route.ts
import { NextRequest } from "next/server";
import db from "@/lib/db";
import { getTokenFromRequest, verifyToken } from "@/lib/auth";
import { ok, unauthorized, serverError } from "@/utils/apiResponse";

export async function GET(request: NextRequest) {
  try {
    const token = getTokenFromRequest(request);
    if (!token) return unauthorized();

    const payload = await verifyToken(token);
    if (!payload) return unauthorized("Token inválido o expirado");

    const user = await db.user.findUnique({
      where: { id: payload.userId },
      include: { subscription: true },
    });
    if (!user) return unauthorized("Usuario no encontrado");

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
    console.error("[ME]", error);
    return serverError();
  }
}
