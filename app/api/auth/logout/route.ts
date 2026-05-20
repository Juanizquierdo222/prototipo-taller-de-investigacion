// app/api/auth/logout/route.ts
import { NextRequest, NextResponse } from "next/server";
import db from "@/lib/db";
import { getTokenFromRequest, verifyToken } from "@/lib/auth";
import { ok } from "@/utils/apiResponse";

export async function POST(request: NextRequest) {
  const token = getTokenFromRequest(request);

  if (token) {
    const payload = await verifyToken(token);
    if (payload) {
      // Eliminar sesión de la DB
      await db.session
        .deleteMany({ where: { token } })
        .catch(() => null);
    }
  }

  const response = ok({ message: "Sesión cerrada correctamente" });
  response.cookies.set("turisai_token", "", {
    httpOnly: true,
    expires: new Date(0),
    path: "/",
  });
  return response;
}
