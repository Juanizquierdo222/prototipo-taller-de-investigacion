// app/api/auth/register/route.ts
import { NextRequest } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import db from "@/lib/db";
import { signToken, getAuthCookieOptions } from "@/lib/auth";
import { created, badRequest, serverError } from "@/utils/apiResponse";
import type { AuthResponse } from "@/types";

const RegisterSchema = z.object({
  email: z.string().email("Email inválido").toLowerCase().trim(),
  password: z.string().min(8, "La contraseña debe tener al menos 8 caracteres"),
  name: z.string().min(2, "El nombre debe tener al menos 2 caracteres").trim(),
  empresa: z.string().trim().optional().default(""),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = RegisterSchema.safeParse(body);
    if (!parsed.success) {
      return badRequest(parsed.error.errors[0].message);
    }

    const { email, password, name, empresa } = parsed.data;

    // Verificar si el email ya existe
    const existing = await db.user.findUnique({ where: { email } });
    if (existing) {
      return badRequest("Este email ya está registrado. Intenta iniciar sesión.");
    }

    // Hash de contraseña
    const hashedPassword = await bcrypt.hash(password, 12);

    // Crear usuario con suscripción FREE
    const user = await db.user.create({
      data: {
        email,
        password: hashedPassword,
        name,
        empresa,
        subscription: {
          create: {
            plan: "FREE",
            creditsTotal: 10,
            creditsUsed: 0,
            cycleStartDate: new Date(),
            cycleEndDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
            active: true,
          },
        },
      },
      include: { subscription: true },
    });

    // Generar JWT
    const token = await signToken({ userId: user.id, email: user.email });

    // Guardar sesión en DB
    await db.session.create({
      data: {
        userId: user.id,
        token,
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        userAgent: request.headers.get("user-agent") ?? undefined,
        ipAddress: request.headers.get("x-forwarded-for") ?? undefined,
      },
    });

    const sub = user.subscription!;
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
        subscription: {
          id: sub.id,
          plan: sub.plan,
          creditsTotal: sub.creditsTotal,
          creditsUsed: sub.creditsUsed,
          creditsRemaining: sub.creditsTotal - sub.creditsUsed,
          cycleStartDate: sub.cycleStartDate.toISOString(),
          cycleEndDate: sub.cycleEndDate.toISOString(),
          active: sub.active,
        },
      },
      token,
    };

    const response = created(responseData);
    const cookieOpts = getAuthCookieOptions();
    response.cookies.set(cookieOpts.name, token, cookieOpts);
    return response;
  } catch (error) {
    console.error("[REGISTER]", error);
    return serverError();
  }
}
