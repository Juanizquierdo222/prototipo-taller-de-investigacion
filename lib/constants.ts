// lib/constants.ts
import type { ContentTypeOption, PlanType } from "@/types";

export const CONTENT_TYPES: ContentTypeOption[] = [
  { id: "post_instagram",  label: "Post Instagram",       icon: "📸", color: "coral", desc: "Caption visual atractivo"    },
  { id: "post_facebook",   label: "Post Facebook",        icon: "👥", color: "blue",  desc: "Publicación orgánica"        },
  { id: "copy_ads",        label: "Anuncio pagado",       icon: "🎯", color: "gold",  desc: "Copy de alto impacto"        },
  { id: "descripcion",     label: "Descripción servicio", icon: "🏖️", color: "teal",  desc: "Texto SEO amigable"          },
  { id: "email",           label: "Email Marketing",      icon: "📧", color: "coral", desc: "Newsletter turístico"        },
  { id: "whatsapp",        label: "Mensaje WhatsApp",     icon: "💬", color: "teal",  desc: "Difusión y ventas"           },
  { id: "blog",            label: "Artículo de Blog",     icon: "✍️", color: "blue",  desc: "Contenido SEO"               },
  { id: "slogan",          label: "Slogan / Tagline",     icon: "✨", color: "gold",  desc: "Identidad de marca"          },
  { id: "travel_package",  label: "Paquete Turístico",    icon: "✈️", color: "teal",  desc: "Promoción de experiencias y tours" },
];

export const TONES = [
  "Profesional", "Amigable", "Emocionante",
  "Lujoso", "Aventurero", "Familiar",
];

export const GIROS = [
  "Hotel / Alojamiento",
  "Tour Operador",
  "Restaurante / Bar",
  "Transporte turístico",
  "Entretenimiento",
  "Agencia de viajes",
  "Spa / Bienestar",
  "Otro",
] as const;

export const IMAGE_STYLES = [
  "Fotorrealista", "Ilustración digital", "Acuarela",
  "Minimalista", "Vintage / Retro", "Editorial / Magazine",
];

export const IMAGE_TEMPLATES = [
  { icon: "", label: "Playa caribeña",      prompt: "playa paradisíaca en Cancún con agua turquesa, arena blanca y palmeras" },
  { icon: "", label: "Snorkel / Buceo",     prompt: "arrecife de coral colorido en el Caribe mexicano con peces tropicales" },
  { icon: "", label: "Tours náuticos",      prompt: "catamarán de lujo en aguas turquesas del Caribe con turistas disfrutando" },
  { icon: "", label: "Gastronomía",          prompt: "ceviche y mariscos frescos servidos frente al mar en Cancún" },
  { icon: "", label: "Hotel / Alojamiento",  prompt: "suite de hotel boutique con vista al mar Caribe al atardecer" },
  { icon: "", label: "Atardecer caribeño",   prompt: "espectacular atardecer en Cancún con cielo naranja y agua dorada" },
  { icon: "", label: "Agencia de viajes",    prompt: "agencia de viajes moderna en Cancún promocionando paquetes turísticos de lujo, turistas felices, playa caribeña, ambiente premium, estilo cinematográfico"},
];

export const PLAN_LIMITS: Record<PlanType, { credits: number; label: string; price: string }> = {
  FREE:     { credits: 10,    label: "Gratis",   price: "$0"     },
  STARTER:  { credits: 50,    label: "Starter",  price: "$299"   },
  PRO:      { credits: 200,   label: "Pro",       price: "$699"   },
  BUSINESS: { credits: 99999, label: "Business", price: "$1,499" },
};

export const CONTENT_TYPE_TO_DB: Record<string, string> = {
  post_instagram: "POST_INSTAGRAM",
  post_facebook:  "POST_FACEBOOK",
  copy_ads:       "COPY_ADS",
  descripcion:    "DESCRIPCION",
  email:          "EMAIL",
  whatsapp:       "WHATSAPP",
  blog:           "BLOG",
  slogan:         "SLOGAN",
  travel_package: "TRAVEL_PACKAGE",
};
