// app/api/auth/login/route.ts
import { NextRequest } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import db from "@/lib/db";
import { signToken, getAuthCookieOptions } from "@/lib/auth";
import { ok, badRequest, serverError } from "@/utils/apiResponse";
import type { AuthResponse } from "@/types";

const LoginSchema = z.object({
  email: z.string().email("Email inválido").toLowerCase().trim(),
  password: z.string().min(1, "La contraseña es requerida"),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = LoginSchema.safeParse(body);
    if (!parsed.success) {
      return badRequest(parsed.error.errors[0].message);
    }

    const { email, password } = parsed.data;

    // Buscar usuario con suscripción
    const user = await db.user.findUnique({
      where: { email },
      include: { subscription: true },
    });

    // Mensaje genérico para no revelar si el email existe
    if (!user) {
      return badRequest("Email o contraseña incorrectos");
    }

    const passwordValid = await bcrypt.compare(password, user.password);
    if (!passwordValid) {
      return badRequest("Email o contraseña incorrectos");
    }

    // Generar JWT
    const token = await signToken({ userId: user.id, email: user.email });

    // Crear sesión
    await db.session.create({
      data: {
        userId: user.id,
        token,
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        userAgent: request.headers.get("user-agent") ?? undefined,
        ipAddress: request.headers.get("x-forwarded-for") ?? undefined,
      },
    });

    const sub = user.subscription;
    const responseData: AuthResponse = {
      user: {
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
      },
      token,
    };

    const response = ok(responseData);
    const cookieOpts = getAuthCookieOptions();
    response.cookies.set(cookieOpts.name, token, cookieOpts);
    return response;
  } catch (error) {
    console.error("[LOGIN]", error);
    return serverError();
  }
}
