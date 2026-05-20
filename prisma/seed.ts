// prisma/seed.ts
// Ejecutar con: npm run db:seed

import { PrismaClient, PlanType } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Iniciando seed de TurisAI...");

  // Limpiar tablas en orden correcto
  await prisma.generation.deleteMany();
  await prisma.session.deleteMany();
  await prisma.subscription.deleteMany();
  await prisma.user.deleteMany();

  const passwordHash = await bcrypt.hash("demo1234", 12);

  // Crear usuario demo
  const demoUser = await prisma.user.create({
    data: {
      email: "demo@turisai.com",
      password: passwordHash,
      name: "Laura Méndez",
      empresa: "Hotel Coral Dreams",
      giro: "Hotel / Alojamiento",
      ciudad: "Cancún, Q. Roo",
      subscription: {
        create: {
          plan: PlanType.PRO,
          creditsTotal: 200,
          creditsUsed: 47,
          cycleStartDate: new Date(),
          cycleEndDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
          active: true,
        },
      },
    },
  });

  // Generar historial de ejemplo
  await prisma.generation.createMany({
    data: [
      {
        userId: demoUser.id,
        type: "CONTENT",
        contentType: "POST_INSTAGRAM",
        negocio: "Hotel Coral Dreams",
        servicio: "Suite con vista al mar",
        publico: "Parejas en luna de miel",
        tono: "Lujoso",
        prompt: "Genera un post de Instagram para hotel de lujo",
        result:
          "🌊 Despierta con el sonido del Caribe... 🏨✨\n\nEn Hotel Coral Dreams, cada amanecer es una obra de arte. Nuestras suites frente al mar fueron diseñadas para quienes buscan más que unas vacaciones — buscan una experiencia que se graba en el alma.\n\n☀️ Suite panorámica con jacuzzi privado\n🍹 Desayuno incluido en nuestra terraza al mar\n🤿 Acceso directo a la playa privada\n\nReserva ahora y recibe un upgrade gratuito 💎\n\n#HotelCoralDreams #Cancún #LunaDeMiel #HotelDeLujo #RivieraMaya #VacacionesCancún #MarCaribe #TurismoMéxico",
        creditsUsed: 1,
        createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
      },
      {
        userId: demoUser.id,
        type: "CONTENT",
        contentType: "EMAIL",
        negocio: "Hotel Coral Dreams",
        servicio: "Paquete temporada alta",
        publico: "Suscriptores newsletter",
        tono: "Profesional",
        prompt: "Genera un email marketing para hotel",
        result:
          "Asunto: Tu escapada perfecta al Caribe te está esperando 🌴\n\nHola [Nombre],\n\nLa temporada alta en Cancún está a punto de comenzar y queremos que tú seas el primero en asegurar tu lugar en el paraíso...",
        creditsUsed: 1,
        createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
      },
      {
        userId: demoUser.id,
        type: "CONTENT",
        contentType: "WHATSAPP",
        negocio: "Hotel Coral Dreams",
        servicio: "Oferta last minute",
        publico: "Clientes anteriores",
        tono: "Amigable",
        prompt: "Genera un mensaje de WhatsApp para difusión",
        result:
          "¡Hola! 👋 Tenemos una oferta especial SOLO para ti:\n\n🏨 2 noches en suite vista al mar\n🍳 Desayuno incluido para 2\n💆 Sesión de spa de 60 min\n\nPOR SOLO $2,499 MXN\n✅ Disponible este fin de semana\n\nResponde SI para reservar o llámanos: 998-123-4567",
        creditsUsed: 1,
        createdAt: new Date(Date.now() - 8 * 24 * 60 * 60 * 1000),
      },
      // NOTE: Real IMAGE_GENERATION records have imageUrl as a base64 data URI.
      // The seed inserts a placeholder so the gallery tab shows data structure.
      {
        userId: demoUser.id,
        type: "IMAGE_GENERATION" as never,
        negocio: "playa paradisíaca en Cancún con agua turquesa y palmeras al atardecer",
        extras: "fotorrealista",
        prompt: "photorealistic Cancún beach, turquoise water, white sand, palm trees, golden hour",
        result: "A stunning photorealistic Cancún beach at golden hour",
        imageUrl: null, // populated by real OpenAI generation
        imageSize: "1024x1024",
        imageModel: "dall-e-3",
        imageQuality: "standard",
        revisedPrompt: null,
        creditsUsed: 1,
        createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
      },
    ],
  });

  console.log("✅ Seed completado:");
  console.log("   👤 Usuario demo: demo@turisai.com / demo1234");
  console.log(`   🏨 Empresa: ${demoUser.empresa}`);
  console.log("   ⚡ Plan: Pro (200 créditos)");
  console.log("   📝 3 generaciones de historial");
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (e) => {
    console.error("❌ Error en seed:", e);
    await prisma.$disconnect();
    process.exit(1);
  });
