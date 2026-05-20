# TurisAI 🌴

**Plataforma SaaS de IA para PYMES turísticas del Caribe Mexicano**

> Genera contenido publicitario profesional (posts, emails, anuncios) en segundos usando Inteligencia Artificial. Diseñada para hoteles, tours, restaurantes y experiencias turísticas de Cancún y la Riviera Maya.

---

## ✦ Stack tecnológico

| Capa          | Tecnología                          |
|---------------|-------------------------------------|
| Framework     | Next.js 15 (App Router)             |
| Lenguaje      | TypeScript 5                        |
| Estilos       | Tailwind CSS 3 + CSS Variables      |
| Base de datos | PostgreSQL + Prisma ORM 5           |
| IA            | Anthropic Claude (claude-sonnet-4)  |
| Auth          | JWT (jose) + bcrypt + httpOnly cookies |
| Estado        | Zustand (persist)                   |
| Validación    | Zod                                 |
| Tipografías   | Syne + Plus Jakarta Sans (Google Fonts) |

---

## 📁 Estructura del proyecto

```
turisai/
├── app/
│   ├── (auth)/
│   │   ├── login/page.tsx          # Página de login
│   │   └── register/page.tsx       # Página de registro
│   ├── (dashboard)/
│   │   ├── layout.tsx              # Shell con sidebar
│   │   ├── dashboard/page.tsx      # Dashboard principal
│   │   ├── generator/page.tsx      # Generador de contenido IA
│   │   ├── images/page.tsx         # Generador de prompts para imágenes
│   │   ├── history/page.tsx        # Historial de generaciones
│   │   └── profile/page.tsx        # Perfil y suscripción
│   ├── api/
│   │   ├── auth/
│   │   │   ├── login/route.ts      # POST: iniciar sesión
│   │   │   ├── register/route.ts   # POST: registrarse
│   │   │   ├── logout/route.ts     # POST: cerrar sesión
│   │   │   └── me/route.ts         # GET: usuario actual
│   │   ├── generate/route.ts       # POST: generar contenido (protegido)
│   │   ├── images/route.ts         # POST: generar prompt de imagen (protegido)
│   │   ├── history/route.ts        # GET/DELETE: historial (protegido)
│   │   └── user/route.ts           # PATCH: actualizar perfil
│   ├── globals.css                 # Estilos globales + variables CSS
│   ├── layout.tsx                  # Root layout con fuentes
│   └── page.tsx                    # Landing page
├── components/
│   ├── layout/
│   │   ├── Sidebar.tsx             # Navegación lateral
│   │   ├── Logo.tsx                # Componente del logo
│   │   └── Orb.tsx                 # Orb decorativo de fondo
│   ├── landing/LandingPage.tsx     # Página de marketing completa
│   ├── dashboard/DashboardPage.tsx # Dashboard con stats reales
│   ├── generator/GeneratorPage.tsx # Wizard de 3 pasos
│   ├── images/ImagesPage.tsx       # Generador de prompts IA
│   ├── history/HistoryPage.tsx     # Historial paginado con delete
│   ├── profile/ProfilePage.tsx     # Perfil editable + plan
│   └── ui/
│       ├── Spinner.tsx             # Indicador de carga
│       └── Toast.tsx               # Notificaciones
├── lib/
│   ├── db.ts                       # Singleton de Prisma
│   ├── auth.ts                     # Helpers JWT
│   ├── anthropic.ts                # Wrapper server-side de Claude API
│   ├── rateLimit.ts                # Rate limiting en memoria
│   └── constants.ts                # Constantes de UI y negocio
├── hooks/
│   ├── useAuth.ts                  # Hook de autenticación
│   └── useToast.ts                 # Hook de notificaciones
├── store/
│   └── authStore.ts                # Estado global (Zustand)
├── types/
│   └── index.ts                    # Interfaces TypeScript
├── utils/
│   ├── apiResponse.ts              # Helpers de respuestas JSON
│   └── cn.ts                       # Merge de clases Tailwind
├── prisma/
│   ├── schema.prisma               # Modelos de BD
│   └── seed.ts                     # Datos de prueba
└── middleware.ts                   # Protección de rutas con JWT
```

---

## 🚀 Instalación y puesta en marcha

### 1. Requisitos previos

```bash
node --version   # v18.17+ requerido
npm --version    # v9+
# PostgreSQL corriendo localmente o en la nube (Railway, Supabase, Neon)
```

### 2. Clonar y dependencias

```bash
git clone <tu-repo> turisai
cd turisai
npm install
```

### 3. Variables de entorno

```bash
cp .env.example .env
```

Edita `.env` con tus valores reales:

```env
# PostgreSQL — Railway, Supabase o local
DATABASE_URL="postgresql://postgres:password@localhost:5432/turisai_db"

# JWT — genera una clave segura:
# openssl rand -base64 64
JWT_SECRET="tu-clave-super-secreta-de-al-menos-64-caracteres"

# Anthropic — https://console.anthropic.com/
ANTHROPIC_API_KEY="sk-ant-api03-..."

NEXT_PUBLIC_APP_URL="http://localhost:3000"
NODE_ENV="development"
```

### 4. Base de datos

```bash
# Crear la base de datos y aplicar schema
npm run db:push

# (Opcional) Cargar datos de prueba
npm run db:seed
```

### 5. Iniciar el servidor de desarrollo

```bash
npm run dev
# → http://localhost:3000
```

---

## 🔑 Cuenta demo (si ejecutaste el seed)

| Campo       | Valor                   |
|-------------|-------------------------|
| Email       | `demo@turisai.com`      |
| Contraseña  | `demo1234`              |
| Plan        | Pro (200 créditos)      |

---

## 📦 Scripts disponibles

```bash
npm run dev              # Servidor de desarrollo
npm run build            # Build de producción
npm run start            # Servidor de producción
npm run lint             # ESLint

npm run db:push          # Aplicar schema a la BD (sin migración)
npm run db:migrate       # Crear y aplicar migración con nombre
npm run db:migrate:prod  # Aplicar migraciones en producción
npm run db:seed          # Cargar datos demo
npm run db:studio        # Abrir Prisma Studio (visual)
npm run db:reset         # Resetear BD completamente (⚠️ destructivo)
npm run db:generate      # Regenerar cliente de Prisma
```

---

## 🔒 Seguridad implementada

| Característica            | Implementación                                    |
|---------------------------|---------------------------------------------------|
| Passwords                 | bcrypt con salt rounds = 12                       |
| JWT                       | jose (edge-compatible), httpOnly cookies          |
| API keys                  | Solo en servidor — nunca expuestas al cliente     |
| Protección de rutas       | middleware.ts verifica JWT en cada request        |
| Rate limiting             | 10 req/min por usuario por endpoint               |
| Validación de input       | Zod en todos los API routes                       |
| Mensajes de error         | Genéricos para no revelar información sensible    |

---

## 🌐 Deploy en producción

### Vercel (recomendado)

```bash
npm install -g vercel
vercel deploy
```

Agrega las variables de entorno en el dashboard de Vercel.

### Variables adicionales para producción

```env
NODE_ENV="production"
NEXT_PUBLIC_APP_URL="https://tudominio.com"
```

### Base de datos recomendada para producción

- **Neon** (serverless PostgreSQL gratuito): https://neon.tech
- **Supabase**: https://supabase.com
- **Railway**: https://railway.app

---

---

## 🖼 Generación real de imágenes (OpenAI)

### Variables de entorno requeridas

```env
OPENAI_API_KEY="sk-proj-..."          # platform.openai.com/api-keys
OPENAI_IMAGE_MODEL="dall-e-3"         # o "gpt-image-1" (requiere acceso especial)
IMAGE_CREDITS_STANDARD="1"
IMAGE_CREDITS_HD="2"
```

### Arquitectura de generación

```
Browser → POST /api/images → lib/openai.ts → OpenAI API
                ↓                               ↓
          Auth + Credits              Retorna base64 PNG
                ↓                               ↓
         prisma.$transaction ←── imageDataUri + revisedPrompt
         (genera record + descuenta crédito)
                ↓
         { imageDataUri, revisedPrompt, metadata }
                ↓
          Browser muestra <img src="data:image/png;base64,...">
          + botón Descargar PNG
```

### Modelos soportados

| Modelo       | Tamaños                              | Calidad        | Acceso       |
|--------------|--------------------------------------|----------------|--------------|
| `dall-e-3`   | 1024×1024, 1792×1024, 1024×1792     | standard / hd  | General      |
| `gpt-image-1`| 1024×1024, 1536×1024, 1024×1536     | medium / high  | API especial |

### Coste en créditos

| Calidad   | Créditos | Env var                  |
|-----------|----------|--------------------------|
| Standard  | 1        | `IMAGE_CREDITS_STANDARD` |
| HD        | 2        | `IMAGE_CREDITS_HD`       |

### Aplicar migración en base de datos existente

Si ya tienes la BD creada de una versión anterior, aplica la migración:

```bash
# Desarrollo (recomendado):
npm run db:push

# Producción (con historial de migraciones):
psql $DATABASE_URL < prisma/migrations/20260516_add_image_generation/migration.sql
```

### Nota sobre almacenamiento de imágenes

Por defecto, las imágenes se guardan como **base64 data URIs** en PostgreSQL (`TEXT`).
Cada imagen ocupa ~1-3 MB en la base de datos.

**Para producción con muchas imágenes**, reemplaza el almacenamiento:

```typescript
// lib/openai.ts — después de generar la imagen:
// 1. Sube imageResult.imageDataUri a S3/R2/Cloudinary
// 2. Guarda la URL del CDN en imageUrl en lugar del base64
const cdnUrl = await uploadToS3(imageResult.imageDataUri);
// imageUrl: cdnUrl  (en lugar de imageResult.imageDataUri)
```

Opciones recomendadas: **Cloudflare R2** (gratis hasta 10GB), **AWS S3**, **Cloudinary**.


## 🗺️ Roadmap

- [ ] Verificación de email
- [ ] Cambio de contraseña
- [ ] Integración con pasarela de pagos (Stripe / Conekta)
- [ ] Exportar contenido a PDF
- [ ] Multi-idioma (ES / EN)
- [ ] Panel de administración
- [ ] Generación por lote
- [ ] Analytics de contenido

---

## 📄 Licencia

MIT — Proyecto académico / tesis universitaria · Cancún, Q. Roo, México · 2026
