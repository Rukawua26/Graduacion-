# 🎓 Invitación Digital de Gala - Graduación

> **Plataforma web interactiva y de alta gama para invitaciones de graduación con confirmación de asistencia en tiempo real (RSVP vía WhatsApp), control de aforo con cupos de invitados, generación de Pase VIP digital con código QR, lluvia de confeti dorado y pronóstico del clima en vivo.**

---

## 🌟 Tabla de Contenidos
1. [Características Principales](#-características-principales)
2. [Arquitectura y Tecnologías](#-arquitectura-y-tecnologías)
3. [Estructura del Proyecto](#-estructura-del-proyecto)
4. [Flujo de Funcionamiento](#-flujo-de-funcionamiento)
5. [Guía de Instalación y Despliegue en Vercel](#-guía-de-instalación-y-despliegue-en-vercel)
6. [Personalización de Datos](#-personalización-de-datos)
7. [Roadmap de Desarrollo](#-roadmap-de-desarrollo)
8. [Licencia](#-licencia)

---

## ✨ Características Principales

### 💌 1. Experiencia de Bienvenida de Gala
- **Sobre de Gala Interactivo**: Apertura ceremonial con sello lacrado digital antes de revelar la invitación.
- **Música de Fondo Ceremonial**: Reproductor integrado con pista instrumental de gala, control de volumen y reproducción automática tras la primera interacción.
- **Fondo de Partículas Doradas**: Canvas flotante con destellos de champaña y polvo de estrellas.

### 🛡️ 2. Sistema de RSVP y Control de Cupos Estrictos
- **Verificación contra Lista de Invitados**: Validación instantánea por nombre y/o teléfono registrado (`authorizedGuests.ts`).
- **Control de Acompañantes**: Solo permite registrar el número exacto de cupos autorizados para cada invitado principal.
- **Confirmación directa a WhatsApp**: Genera automáticamente un mensaje estructurado y formal listo para enviar al número del anfitrión.
- **Persistencia Local**: Guarda el estado de confirmación en `localStorage` con soporte para cambios en caliente.

### 🎟️ 3. Pase VIP Digital con Código QR
- Genera una tarjeta de acceso digital exclusiva personalizada con el nombre del invitado, código de pase único, cupos aprobados y código QR escaneable.
- Botón de **Imprimir / Guardar en PDF** optimizado con hojas de estilo para impresión (`@media print`).

### 🎉 4. Efectos Interactivos y Lluvia de Confeti Dorado
- **Golden Confetti Rain**: Animación en múltiples fases (ráfaga central, cascada superior con gravedad suave y cañones laterales) al confirmar asistencia, tocar el escudo monograma, o al llegar a cero el contador.
- **Disparadores táctiles**: En bloques de cuenta regresiva y botones de celebración.

### 📱 5. Detección Inteligente de Dispositivo (Mobile vs Desktop)
- Hook `useDeviceDetection` que detecta automáticamente si el usuario navega desde un teléfono móvil, tablet o PC.
- Escala de tipografía y espaciado dinámico (`clamp()` + variables CSS fluidas) para garantizar legibilidad perfecta sin desbordamientos horizontales.

### ⛅ 6. Clima en Tiempo Real
- Integración con API abierta de **Open-Meteo** para mostrar temperatura, sensación térmica y probabilidad de lluvia en Barranquilla durante el día del evento.

---

## 🛠️ Arquitectura y Tecnologías

- **Framework**: [React 19](https://react.dev/) + [TypeScript](https://www.typescriptlang.org/)
- **Empaquetador**: [Vite 6](https://vitejs.dev/)
- **Estilos**: [Tailwind CSS v4](https://tailwindcss.com/)
- **Animaciones**: [Motion (Framer Motion)](https://motion.dev/)
- **Iconos**: [Lucide React](https://lucide.dev/)
- **Códigos QR**: [qrcode.react](https://github.com/zpao/qrcode.react)
- **Confeti**: [canvas-confetti](https://github.com/catdad/canvas-confetti)
- **Hosting y Despliegue**: [Vercel](https://vercel.com/) (configuración SPA nativa vía `vercel.json`)

---

## 📂 Estructura del Proyecto

```text
├── public/                     # Recursos estáticos (audio, imágenes, favicon)
├── src/
│   ├── components/             # Componentes modulares de la interfaz
│   │   ├── CalendarQrModal.tsx          # Modal para guardar evento vía QR
│   │   ├── ConfirmationToast.tsx        # Notificación flotante de confirmación
│   │   ├── CountdownSection.tsx         # Cuenta regresiva y botones de calendario (.ics)
│   │   ├── CustomizeModal.tsx           # Panel de configuración en vivo y selector de vista
│   │   ├── EntranceEnvelopeModal.tsx    # Sobre ceremonial de apertura
│   │   ├── GiftRegistryModal.tsx        # Datos de cuenta bancaria y lluvia de sobres
│   │   ├── GuestManagerModal.tsx        # Gestor de lista de invitados
│   │   ├── HeroSection.tsx              # Sección principal con birrete interactivo
│   │   ├── LocationSection.tsx          # Mapa, Waze, código de vestimenta y regalos
│   │   ├── MusicPlayer.tsx              # Reproductor de música de fondo
│   │   ├── Navbar.tsx                   # Barra de navegación superior
│   │   ├── ParticleBackground.tsx       # Canvas de partículas y destellos
│   │   ├── PersonalizedWelcomeBanner.tsx# Saludo personalizado por parámetro URL
│   │   ├── RsvpSection.tsx              # Formulario de verificación y confirmación
│   │   ├── TimelineSection.tsx          # Cronograma / Itinerario de la velada
│   │   ├── VipPassModal.tsx             # Credencial / Pase VIP digital con QR
│   │   └── WeatherForecast.tsx          # Widget del clima en vivo
│   ├── data/
│   │   └── authorizedGuests.ts          # Base de datos preconfigurada de invitados
│   ├── hooks/
│   │   └── useDeviceDetection.ts        # Hook de detección de dispositivo y orientación
│   ├── utils/
│   │   ├── goldenConfetti.ts            # Motor de animación de confeti dorado
│   │   └── rsvpStorage.ts               # Manejo de persistencia de confirmaciones
│   ├── App.tsx                          # Componente raíz y estado global
│   ├── index.css                        # Estilos base, gradientes de oro y tipografía
│   ├── main.tsx                         # Punto de entrada de React
│   └── types.ts                         # Interfaces y tipos TypeScript
├── package.json
├── vercel.json                          # Reglas de enrutamiento para Vercel
└── vite.config.ts
```

---

## 🔄 Flujo de Funcionamiento

```
1. INGRESO DEL INVITADO
   │
   ├──> Sobre de Gala Interactivo (Apertura ceremonial con sello lacrado)
   │
   ├──> Detección de Dispositivo (Móvil / Tablet / PC ajusta tipografías y espaciados)
   │
   └──> Lectura de Parámetro URL (?guest=Nombre) para saludo personalizado
        │
2. NAVEGACIÓN & EXPLORACIÓN
   │
   ├──> Hero Section (Título de grado, monograma interactivo con confeti)
   ├──> Cuenta Regresiva (Google Calendar, Outlook / Apple .ics)
   ├──> Cronograma de Gala (Misa, Recepción, Brindis, Cena, Fiesta)
   ├──> Ubicación & Vestimenta (GPS con Google Maps, Waze, Pronóstico del clima)
   │
3. CONFIRMACIÓN (RSVP)
   │
   ├──> Ingreso de Nombre o Teléfono
   │      └──> Búsqueda en Lista Autorizada (authorizedGuests.ts)
   │             ├── No encontrado ──> Sugerencia o consulta directa
   │             └── Encontrado ───> Muestra cupos disponibles y acompañantes
   │
   ├──> Selección de Asistencia & Acompañantes
   │      └──> Guarda en almacenamiento local
   │      └──> Lanza Lluvia de Confeti Dorado (Canvas)
   │      └──> Genera Pase VIP con Código QR
   │      └──> Redirige a WhatsApp con mensaje estructurado al anfitrión
```

---

## 🚀 Guía de Instalación y Despliegue en Vercel

### Requisitos Previos
- [Node.js](https://nodejs.org/) v18 o superior
- [npm](https://www.npmjs.com/) o [pnpm](https://pnpm.io/)
- Cuenta en [GitHub](https://github.com/) y [Vercel](https://vercel.com/)

### Instalación Local
```bash
# 1. Clonar el repositorio
git clone https://github.com/tu-usuario/invitacion-graduacion.git
cd invitacion-graduacion

# 2. Instalar dependencias
npm install

# 3. Iniciar servidor de desarrollo local
npm run dev
```

### Despliegue en Vercel (1 Clic)

1. Sube tu código a un repositorio en **GitHub**.
2. Ingresa a **[Vercel Dashboard](https://vercel.com/)** y pulsa en **"Add New..."** ➔ **"Project"**.
3. Importa tu repositorio.
4. Vercel detectará la configuración automáticamente gracias a `vercel.json`:
   - **Framework Preset**: `Vite`
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
5. Haz clic en **Deploy**. En menos de 1 minuto tendrás tu enlace HTTPS listo para compartir con tus invitados.

---

## ⚙️ Personalización de Datos

Para adaptar la invitación a tu graduación real:

### 1. Datos Principales del Evento (`src/App.tsx`)
Edita el objeto `initialEventDetails`:
```typescript
{
  graduateName: 'Camila Alexandra Morales',
  degreeName: 'Licenciatura en Medicina & Cirugía',
  universityOrSchool: 'Universidad del Norte (Uninorte)',
  eventDateDisplay: 'Viernes 18 de Diciembre, 2026',
  eventTimeDisplay: '6:00 PM (Hora Colombia)',
  venueName: 'Gran Salón Magdalena - Hotel Dann Carlton',
  venueAddress: 'Calle 98 # 52B-10, El Golf',
  venueCity: 'Barranquilla, Colombia',
  organizerPhone: '+573001234567', // <-- Número de WhatsApp que recibe las confirmaciones
}
```

### 2. Lista de Invitados Autorizados (`src/data/authorizedGuests.ts`)
Modifica o añade invitados con sus respectivos cupos y teléfonos:
```typescript
{
  id: 'g-01',
  nombre: 'Carlos Mendoza',
  telefono: '3001112233',
  cuposPermitidos: 2,
  mesaAsignada: 'Mesa 3 - Familia',
  confirmed: false,
}
```

---

## 🗺️ Roadmap de Desarrollo

### 🟢 Fase 1: Base & Experiencia de Gala (Completado ✅)
- [x] Diseño responsivo luxury con paleta Púrpura Imperial y Oro Champaña.
- [x] Sobre ceremonial interactivo con sello lacrado.
- [x] Reproductor de música instrumental ceremonial.
- [x] Animación de partículas y lluvia de confeti dorado en múltiples fases.
- [x] Detección inteligente de dispositivo (Mobile / Tablet / PC).

### 🟡 Fase 2: Control de Acceso & RSVP (Completado ✅)
- [x] Verificación contra lista de invitados y límite de acompañantes.
- [x] Generación de Pase VIP digital con código QR y vista imprimible.
- [x] Integración de WhatsApp con plantillas de confirmación.
- [x] Descarga de recordatorios en Google Calendar y Apple/Outlook (.ics).
- [x] Widget de pronóstico del clima en vivo (Barranquilla).

### 🔵 Fase 3: Próximas Mejoras (En Roadmap 🚀)
- [ ] **Galería de Recuerdos Interactiva**: Sección para que los invitados suban fotos durante la fiesta mediante un código QR compartido.
- [ ] **Muro de Felicitaciones y Dedicatorias**: Libro de visitas digital en tiempo real con mensajes de buenos deseos.
- [ ] **Exportación de Reportes a Excel/CSV**: Descarga de la lista final de asistentes confirmados para el equipo de logística y banquete.
- [ ] **Integración con Notificaciones Push / SMS**: Recordatorio automático 24 horas antes del evento.

---

## 📄 Licencia

Este proyecto está bajo la Licencia MIT. Siéntete libre de adaptarlo y usarlo para tus propias celebraciones de grado y eventos de gala. ✨
