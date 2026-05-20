// utils/apiResponse.ts
// Helpers para respuestas JSON consistentes en API routes

import { NextResponse } from "next/server";
import type { ApiResponse } from "@/types";

export function ok<T>(data: T, status = 200): NextResponse {
  return NextResponse.json({ success: true, data } satisfies ApiResponse<T>, {
    status,
  });
}

export function created<T>(data: T): NextResponse {
  return ok(data, 201);
}

export function badRequest(error: string): NextResponse {
  return NextResponse.json(
    { success: false, error } satisfies ApiResponse,
    { status: 400 }
  );
}

export function unauthorized(error = "No autenticado"): NextResponse {
  return NextResponse.json(
    { success: false, error } satisfies ApiResponse,
    { status: 401 }
  );
}

export function forbidden(error = "Acceso denegado"): NextResponse {
  return NextResponse.json(
    { success: false, error } satisfies ApiResponse,
    { status: 403 }
  );
}

export function notFound(error = "Recurso no encontrado"): NextResponse {
  return NextResponse.json(
    { success: false, error } satisfies ApiResponse,
    { status: 404 }
  );
}

export function tooManyRequests(error = "Demasiadas solicitudes. Intenta más tarde."): NextResponse {
  return NextResponse.json(
    { success: false, error } satisfies ApiResponse,
    { status: 429 }
  );
}

export function serverError(error = "Error interno del servidor"): NextResponse {
  return NextResponse.json(
    { success: false, error } satisfies ApiResponse,
    { status: 500 }
  );
}
