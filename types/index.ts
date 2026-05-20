// types/index.ts
// Definiciones de tipos globales para TurisAI

// ─── USER ─────────────────────────────────────────────────

export interface User {
  id: string;
  email: string;
  name: string;
  empresa: string;
  giro: string;
  ciudad: string;
  avatarUrl?: string | null;
  createdAt: string;
}

export interface UserWithSubscription extends User {
  subscription: Subscription | null;
}

// ─── SUBSCRIPTION / CREDITS ───────────────────────────────

export type PlanType = "FREE" | "STARTER" | "PRO" | "BUSINESS";

export interface Subscription {
  id: string;
  plan: PlanType;
  creditsTotal: number;
  creditsUsed: number;
  creditsRemaining: number;
  cycleStartDate: string;
  cycleEndDate: string;
  active: boolean;
}

export const PLAN_LIMITS: Record<PlanType, { credits: number; label: string; price: string }> = {
  FREE: { credits: 10, label: "Gratis", price: "$0" },
  STARTER: { credits: 50, label: "Starter", price: "$299" },
  PRO: { credits: 200, label: "Pro", price: "$699" },
  BUSINESS: { credits: 99999, label: "Business", price: "$1,499" },
};

// ─── CONTENT GENERATION ───────────────────────────────────

export type ContentTypeId =
  | "post_instagram"
  | "post_facebook"
  | "copy_ads"
  | "descripcion"
  | "email"
  | "whatsapp"
  | "blog"
  | "slogan"
  | "travel_package";

export interface ContentTypeOption {
  id: ContentTypeId;
  label: string;
  icon: string;
  color: "coral" | "blue" | "gold" | "teal";
  desc: string;
}

export interface GenerationForm {
  negocio: string;
  servicio: string;
  publico: string;
  tono: string;
  extras: string;
}

export interface Generation {
  id: string;
  type: "CONTENT" | "IMAGE_PROMPT" | "IMAGE_GENERATION";
  contentType?: string | null;
  negocio: string;
  servicio?: string;
  result: string;
  // Image generation fields
  imageUrl?: string | null;
  imageSize?: string | null;
  imageModel?: string | null;
  imageQuality?: string | null;
  creditsUsed: number;
  createdAt: string;
}

// ─── IMAGE GENERATION ─────────────────────────────────────

export type SupportedImageModel = "dall-e-3" | "gpt-image-1";
export type ImageSize =
  | "1024x1024"
  | "1792x1024"
  | "1024x1792"
  | "1536x1024"
  | "1024x1536"
  | "auto";
export type ImageQuality = "standard" | "hd";

export interface ImageGenerationOptions {
  prompt: string;
  style: string;
  size: ImageSize;
  quality: ImageQuality;
  model: SupportedImageModel;
}

export interface ImageGenerationResult {
  generationId: string;
  imageDataUri: string;    // "data:image/png;base64,..."
  revisedPrompt: string;
  originalPrompt: string;
  enhancedPrompt: string;
  model: SupportedImageModel;
  size: ImageSize;
  quality: ImageQuality;
  creditsUsed: number;
  creditsRemaining: number;
}

export interface GeneratedImage {
  id: string;
  negocio: string;           // original user prompt
  imageUrl: string;          // base64 data URI
  imageSize: string | null;
  imageModel: string | null;
  imageQuality: string | null;
  revisedPrompt: string | null;
  creditsUsed: number;
  createdAt: string;
}

// ─── API RESPONSES ────────────────────────────────────────

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface AuthResponse {
  user: UserWithSubscription;
  token: string;
}

export interface GenerateResponse {
  result: string;
  creditsRemaining: number;
  generationId: string;
}

// ─── AUTH ─────────────────────────────────────────────────

export interface LoginInput {
  email: string;
  password: string;
}

export interface RegisterInput {
  email: string;
  password: string;
  name: string;
  empresa?: string;
}

export interface JWTPayload {
  userId: string;
  email: string;
  iat?: number;
  exp?: number;
}

// ─── UI ───────────────────────────────────────────────────

export type Screen =
  | "dashboard"
  | "generator"
  | "images"
  | "history"
  | "profile";

export interface SidebarLink {
  id: Screen;
  icon: string;
  label: string;
  badge?: string;
}

export interface ToastMessage {
  id: string;
  type: "success" | "error" | "info";
  message: string;
}
