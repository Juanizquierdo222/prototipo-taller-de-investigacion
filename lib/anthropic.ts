import OpenAI from "openai";

// Singleton del cliente
let _client: OpenAI | null = null;

function getClient(): OpenAI {
  if (!process.env.OPENAI_API_KEY) {
    throw new Error("OPENAI_API_KEY no está configurada en .env");
  }

  if (!_client) {
    _client = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY,
    });
  }

  return _client;
}

// ─── GENERATE TEXT ────────────────────────────────────────

export async function generateText(
  prompt: string,
  maxTokens = 1200
): Promise<string> {
  const client = getClient();

  const completion = await client.chat.completions.create({
    model: "gpt-4o-mini",
    messages: [
      {
        role: "user",
        content: prompt,
      },
    ],
    max_tokens: maxTokens,
    temperature: 0.8,
  });

  return (
    completion.choices[0]?.message?.content ||
    "No se pudo generar contenido."
  );
}

// ─── CONTENT PROMPT BUILDER ───────────────────────────────

export function buildContentPrompt(params: {
  typeLabel: string;
  negocio: string;
  servicio: string;
  publico: string;
  tono: string;
  extras: string;
}): string {
  if (params.typeLabel === "Paquete Turístico") {
  return `
Eres un experto en marketing turístico especializado en agencias de viajes y tours en Cancún y Riviera Maya.

Genera una promoción turística profesional y emocional para un paquete vacacional.

INFORMACIÓN:
- Negocio: ${params.negocio}
- Servicio o paquete: ${params.servicio}
- Público objetivo: ${params.publico}
- Tono: ${params.tono}
- Extras: ${params.extras}

INSTRUCCIONES:
1. Crea un título llamativo
2. Describe la experiencia turística de forma emocional
3. Incluye beneficios y actividades
4. Agrega llamada a la acción
5. Usa emojis turísticos
6. Incluye hashtags relevantes
7. Haz que el usuario quiera reservar inmediatamente
8. Responde SOLO con el contenido final

Genera la promoción ahora:
`;
}
  return `Eres un experto en marketing digital para empresas turísticas del Caribe mexicano, específicamente de Cancún y la Riviera Maya.

Genera UN ${params.typeLabel} para las siguientes características:
- Negocio/Empresa: ${params.negocio || "empresa turística en Cancún"}
- Servicio/Producto: ${params.servicio || "experiencias turísticas"}
- Público objetivo: ${params.publico || "turistas nacionales e internacionales"}
- Tono deseado: ${params.tono}
- Información adicional: ${params.extras || "ninguna"}

REGLAS IMPORTANTES:
1. Escribe el contenido COMPLETO y listo para publicar
2. Incluye emojis apropiados según la plataforma
3. Para Instagram/Facebook: incluye hashtags relevantes al final (mínimo 8)
4. Para WhatsApp: formato conversacional y con CTA claro
5. Para blogs: usa estructura con subtítulos en markdown
6. Hazlo atractivo, auténtico y que conecte emocionalmente
7. Menciona aspectos únicos del Caribe mexicano cuando sea relevante
8. No uses comillas alrededor del texto final
9. Responde SOLO con el contenido generado, sin explicaciones ni metadatos

Genera el ${params.typeLabel} ahora:`;
}

// ─── IMAGE PROMPT BUILDER ─────────────────────────────────

export function buildImagePrompt(params: {
  prompt: string;
  style: string;
}): string {
  return `Eres un experto en prompts para generación de imágenes con IA para marketing turístico.

El usuario quiere generar una imagen de: "${params.prompt}"
Estilo deseado: ${params.style}
Contexto: PYME turística en Cancún, Quintana Roo, México

Por favor:
1. Crea un prompt DETALLADO y profesional en inglés para Midjourney/DALL-E/Firefly (máximo 200 palabras)
2. Proporciona una descripción en español de cómo se verá la imagen
3. Da 3 consejos de uso para esta imagen en redes sociales

Formato de respuesta:
**🎨 Prompt para IA (en inglés):**
[prompt aquí]

**📸 Cómo lucirá la imagen:**
[descripción en español]

**💡 Consejos de uso:**
[3 consejos numerados]`;
}