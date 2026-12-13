# 🎓 Invitación Digital de Gala - Graduación

> **Plataforma web interactiva y de alta gama para invitaciones de graduación con confirmación de asistencia por familia, control de aforo mediante cupos, pase de acceso digital con código QR y envío manual de la confirmación por WhatsApp.**

---

## 🌟 Tabla de Contenidos
1. [Características Principales](#-características-principales)
2. [Arquitectura y Tecnologías](#-arquitectura-y-tecnologías)
3. [Estructura del Proyecto](#-estructura-del-proyecto)
4. [Flujo de Funcionamiento](#-flujo-de-funcionamiento)
5. [Instalación y Uso Local](#-instalación-y-uso-local)
6. [Configuración de Google Sheets](#-configuración-de-google-sheets)
7. [Despliegue](#-despliegue)
8. [Seguridad](#-seguridad)
9. [Comandos Útiles](#-comandos-útiles)

---

## ✨ Características Principales

### 💌 1. Tarjeta de presentación
- Pantalla de bienvenida elegante con el nombre de la graduada, fecha, lugar y código de vestimenta.
- Botón único **«Abrir invitación»** (con o sin música).
- Solo se muestra una vez por sesión del navegador.

### 🛡️ 2. Confirmación por familia (RSVP)
- Cada familia recibe un **enlace privado con token aleatorio** (`?t=...`).
- La familia ve los **nombres de su grupo** y sus **cupos asignados**.
- Selecciona quiénes asistirán. El sistema impide exceder los cupos.
- Puede **modificar su respuesta** cuando quiera.
- La respuesta se guarda en una base compartida: el organizador la ve desde su hoja.
- WhatsApp se puede abrir **una sola vez por cada versión de la respuesta**. Si cambia
  asistentes, no asistentes o nota, se habilita una nueva notificación.

### 📱 3. WhatsApp (envío manual)
- Tras confirmar, aparece el botón **«Enviar confirmación por WhatsApp»**.
- Abre WhatsApp con un mensaje ya redactado para el organizador.
- **El usuario pulsa «Enviar»**: no hay envío automático ni WhatsApp Business API.
- Para invitar, la organizadora copia el enlace de cada familia (ver [Comandos Útiles](#-comandos-útiles)).

### 🎟️ 4. Pase de acceso digital
- Tarjeta con nombre, cupos confirmados, acompañantes, fecha, lugar y código QR.
- Botón de imprimir / guardar en PDF.

### 🎉 5. Extras
- Cuenta regresiva con enlaces a Google Calendar y `.ics`.
- Cronograma de la velada, ubicación, mesa de regalos.
- Reproductor de música ambiental.
- Detección de dispositivo (móvil / tablet / PC) para ajustar tipografía y espaciados.

---

## 🛠️ Arquitectura y Tecnologías

```
Invitado ──► React (Vite) ──► API Express ──► Google Sheets (privado)
                                      └──────► data/confirmations.json (fallback local)
Invitado ──► wa.me ──► WhatsApp del organizador (envío manual)
```

| Capa | Tecnología |
|------|-----------|
| Frontend | React 19 + TypeScript + Vite 6 |
| Estilos | Tailwind CSS v4 |
| Animaciones | Motion (Framer Motion) |
| Iconos | Lucide React |
| QR | qrcode.react |
| Backend | Express (sin dependencias nuevas) |
| Datos | Google Sheets (fuente de la verdad) |
| Firma de tokens | `node:crypto` (HMAC-SHA256) |
| Despliegue | Vercel, o un único proceso Node (`npm start`) |

**Decisión de arquitectura:** no se usan microservicios. Con un máximo de ~150 personas y un solo
evento, un único servicio pequeño es más barato de mantener, desplegar y depurar. La API y la
página se sirven desde el mismo proceso en producción.

---

## 📂 Estructura del Proyecto

```text
├── api/
│   └── index.js                 # Función única serverless de Vercel
├── server/
│   ├── app.js                   # App Express con todas las rutas
│   ├── index.js                 # Producción: sirve dist/ + API
│   └── lib/
│       ├── sheets.js            # Lectura y normalización de la hoja
│       ├── token.js             # Tokens HMAC por familia
│       └── store.js             # Persistencia (Sheets o JSON local)
├── scripts/
│   └── invitaciones.mjs         # Genera los enlaces de cada familia
├── src/
│   ├── components/              # Componentes de interfaz
│   ├── utils/
│   │   ├── invitationApi.ts     # Cliente de la API (tipado)
│   │   └── urlParams.ts         # Lectura del token ?t=
│   ├── App.tsx
│   └── types.ts
├── .env.example                 # Plantilla de variables de entorno
└── odd/tasks/                   # Documentación de trabajo orgánico
```

---

## 🔄 Flujo de Funcionamiento

```
1. LA ORGANIZADORA PREPARA
   └──> Completa la hoja de Google (grupos, nombres, teléfonos, cupos)
        └──> Ejecuta: node scripts/invitaciones.mjs
             └──> Copia el enlace de cada familia y lo envía por WhatsApp

2. EL INVITADO ABRE SU ENLACE
   └──> Ve la tarjeta de presentación
        └──> Pulsa «Abrir invitación»
             └──> La API resuelve su familia por token (sin exponer la lista)
                  └──> Ve los nombres de su grupo y sus cupos

3. EL INVITADO CONFIRMA
   └──> Marca quiénes asisten (validado contra sus cupos)
        └──> Pulsa «Confirmar asistencia»
             └──> Se guarda en Google Sheets
                  └──> Ve su comprobante y su pase de acceso
                       └──> Pulsa «Enviar confirmación por WhatsApp» y pulsa Enviar

4. LA ORGANIZADORA CONSULTA
   └──> Abre su hoja de Google y ve quién confirmó, quién falta y cuántos asisten
```

---

## 🚀 Instalación y Uso Local

```bash
# 1. Instalar dependencias
npm install

# 2. (Opcional) Configurar variables de entorno
cp .env.example .env
# Edita .env si quieres usar Google Sheets o el token de administrador

# 3. Levantar en desarrollo (página + API en el mismo proceso)
npm run dev
# Abre http://localhost:3000

# 4. Probar en modo producción
npm run build
npm start
```

**Modo administrador:** abre `http://localhost:3000/?admin=true` para ver los controles de
personalización del evento (solo en local o con el parámetro).

---

## 📊 Configuración de Google Sheets

Tu hoja debe tener estas columnas:

| A | B | C | D |
|---|---|---|---|
| **Grupo Familiar / Bloque** | **Nombre(s)** | **Número de Teléfono** | **Cupo** |

Reglas que el sistema interpreta automáticamente:

- **Grupo**: filas con el mismo valor se agrupan en una sola familia.
- **Nombres**: se separan por comas (`"Ana Pérez, Luis Pérez"`).
- **Teléfono**: opcional. Acepta espacios, guiones y varios números separados por `/`.
  Se convierte solo a formato internacional para `wa.me`.
- **Cupo**: se aceptan formatos como `4`, `4+1`, `2+1 bebe`, `bebe`, `-` o `0 (no viene)`.
  - Los enteros se **suman** dentro del grupo.
  - Si el grupo no declara ningún entero, se usa el **total de nombres** como cupo.
  - `0 (no viene)` se respeta literal: esa familia tiene 0 cupos.

### Guardar las confirmaciones en tu hoja (opción recomendada)

Para que las respuestas se escriban en tu hoja en lugar de un archivo local:

1. Crea una **cuenta de servicio** en Google Cloud y descarga su clave JSON.
2. Añade una pestaña llamada **`Confirmaciones`** a tu hoja.
3. **Comparte la hoja** con el `client_email` de la cuenta de servicio, dándole permiso de **Editor**.
4. Configura las variables del `.env`:

```env
GOOGLE_SERVICE_ACCOUNT_EMAIL=tu-cuenta@proyecto.iam.gserviceaccount.com
GOOGLE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"
GOOGLE_SPREADSHEET_ID=1fIeHuDGekOrCBW5O826CHWCewAZcWf4np1FH3x5JiHI
GOOGLE_CONFIRMATIONS_RANGE=Confirmaciones!A:F
GOOGLE_GUESTS_RANGE=Hoja 1!A:D
GOOGLE_NOTIFICATIONS_RANGE=Notificaciones!A:D
# Opcional: rotar un solo enlace sin invalidar los demas.
# INVITATION_TOKEN_OVERRIDES={"Grupo 4 - Familia Agudelo":"TOKEN10"}
```

> **Importante:** con las credenciales configuradas, la hoja de invitados y `Confirmaciones`
> se leen/escriben mediante Google Sheets API privada. Puedes retirar el acceso público a la
> hoja; la cuenta de servicio es quien necesita permiso de Editor.

### Pestañas de respuestas

`Confirmaciones` debe usar `A:F` con estos encabezados:

```text
Grupo Familiar / Bloque | Asistentes | No Asistentes | Total | Nota | Fecha de confirmacion
```

`Notificaciones` debe usar `A:D` con estos encabezados:

```text
Familia | Fingerprint | Fecha de apertura | Estado
```

La pestaña `Notificaciones` evita duplicados entre navegadores y dispositivos. El sistema
registra que WhatsApp fue abierto; no puede comprobar que el usuario pulsó `Enviar` ni que
WhatsApp entregó el mensaje.

**Sin estas credenciales**, las confirmaciones se guardan en `data/confirmations.json` del
servidor. Sirve para probar en local, pero **no es compartido** ni persiste en despliegues
serverless.

---

## 🌐 Despliegue

### Opción A — Vercel (recomendada)
1. Sube el repositorio a GitHub e impórtalo en Vercel.
2. Configura las variables de entorno en el panel de Vercel.
3. `vercel.json` ya incluye:
   - Rewrite de `/api/*` hacia la función serverless.
   - Rewrite de SPA para `index.html`.
   - Cabeceras de seguridad.

### Opción B — Servidor Node
```bash
npm run build
PORT=3000 npm start
```
El mismo proceso sirve la página y la API. **Necesita disco persistente** para
`dist/` y, si no usas Google Sheets, para `data/`.

---

## ⚠️ Limitaciones conocidas

Estas tres cosas no son fallos del código, sino consecuencias directas de cómo está escrita tu hoja:

1. **Una familia tiene menos cupos que integrantes.** Grupo 27 (Vargas) aparece actualmente
   con 1 cupo para 2 integrantes. El sistema impide confirmar más de 1 asistente.
2. **Algunas familias pueden tener más cupos que nombres listados**, según la hoja actual.
   Esos acompañantes adicionales se indican hoy en el campo de nota.
   Si quieres que se puedan registrar acompañantes nuevos, **añade sus nombres a la hoja**
   o pide que se implemente.
3. **Quien tenga un enlace puede confirmar por esa familia.** El token autoriza la invitación,
   pero no identifica a la persona. Es el diseño que se acordó.

## 🔒 Seguridad

> **Nunca subas `.env` ni los ficheros `invitaciones-*.csv` al repositorio.**
> `.gitignore` ya los excluye. El CSV contiene nombres, teléfonos y enlaces privados de
> las 34 familias: versionarlo desharía precisamente lo que se consiguió al sacar los
> datos del bundle público.

**Qué protege este diseño:**
- La lista de invitados **ya no viaja en el código público**: se eliminó del bundle.
  Verificado: `grep` sobre `dist/` devuelve 0 coincidencias de nombres o teléfonos reales.
- Los tokens de cada familia se derivan con **HMAC-SHA256** usando un secreto del servidor:
  no son adivinables y no requieren guardar un archivo de tokens.
- Un token solo permite ver y modificar **la propia familia**.
- La API valida que los nombres enviados pertenezcan a esa familia y que no se excedan los cupos.
- `/api/invites` y `/api/summary` requieren `ADMIN_TOKEN`.
- Si Google Sheets falla, la API responde error claro (nunca una confirmación falsa).
- Si el fallo es transitorio, se sirve la última copia buena cacheada.

**Limitaciones honestas:**
- Quien tenga el enlace de una familia puede confirmar por ella. El token **no identifica a la
  persona**, solo autoriza la invitación.
- El panel de administración vive en tu hoja de Google, protegida con tu cuenta.
- No hay autenticación de invitados (no se pidió ni se necesita para este evento).

**Cabeceras aplicadas** (en `vercel.json` y en `server/index.js`):
`X-Frame-Options`, `X-Content-Type-Options`, `Content-Security-Policy`, `Referrer-Policy`,
`Permissions-Policy`, `Cross-Origin-Opener-Policy`, `Cross-Origin-Resource-Policy`.
`X-Powered-By` está desactivado.

La CSP usa `'unsafe-inline'` en `script-src` y `style-src` **a propósito**: Motion escribe estilos
en línea y el código QR se genera como SVG embebido. Esto mantiene la página funcional; la
protección fuerte frente a XSS no es el objetivo de una invitación estática.

---

## 🧰 Comandos Útiles

```bash
# Desarrollo (página + API)
npm run dev

# Compilar
npm run build

# Producción
npm start

# Ver tipos sin compilar
npm run lint

# Enlaces de invitación de todas las familias
node scripts/invitaciones.mjs

# Exportar los enlaces a CSV (NO versionar este fichero: contiene telefonos y tokens)
node scripts/invitaciones.mjs --csv > invitaciones.csv

# Estado de la API (revisar que "secretConfigured" sea true)
curl http://localhost:3000/api/health

# Resumen del evento (requiere ADMIN_TOKEN)
curl "http://localhost:3000/api/summary?admin=TU_TOKEN"
```

---

## ⚠️ Notas importantes

- **Cambiar `INVITATION_SECRET` invalida todos los enlaces** ya repartidos. Configúralo
  **antes** de enviar las invitaciones.
- El número del organizador para WhatsApp está en `src/components/RsvpSection.tsx`
  (constante `organizerPhone`) y se puede mover a la variable `ORGANIZER_PHONE`.
- Las familias cuyo teléfono aparece como `-` en la hoja reciben su enlace por otro medio
  (la organizadora se lo pasa directamente).
