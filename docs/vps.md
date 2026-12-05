# Agente en un VPS con Coolify

Alternativa a Supabase para el piloto. El servidor de `server/` usa el mismo handler que la Edge Function (`supabase/functions/plan/handler.ts`), con SQLite para los códigos de participante y el conteo diario. Coolify pone el HTTPS.

```
App ──POST https://<dominio>/plan──▶ Traefik (Coolify, HTTPS) ──▶ server/main.ts (Deno, puerto 8000)
     Authorization: Bearer df_…                                    ├─ SQLite en /data/drfocus.db
                                                                   └─ OpenAI o mock
```

## Crear el servicio en Coolify

1. **New Resource → Application** desde el repositorio `aleiruiz/drfocus` (GitHub App o repositorio público), rama `main`.
2. **Build Pack:** Dockerfile. **Base Directory:** `/`. **Dockerfile Location:** `/server/Dockerfile`.
3. **Ports Exposes:** `8000`.
4. **Domains:** `https://drfocus.aleiruiz.com.mx` (el registro DNS A del dominio debe apuntar a la IP del VPS). Coolify saca el certificado.
5. **Persistent Storage:** agrega un volumen (Volume Mount, no Directory Mount) con destino `/data`. Sin esto, cada despliegue borra los códigos.
6. **Environment Variables:** las de `server/.env.example`. Empieza con `PLANNING_PROVIDER=mock`.
7. **Health check:** déjalo apagado; la imagen de Deno no trae curl ni wget, que Coolify usa para revisarlo.
8. **Deploy.**

Prueba: `https://drfocus.aleiruiz.com.mx/health` debe responder `ok`.

El mismo servidor publica el manual de usuario en `https://drfocus.aleiruiz.com.mx/manual/` (la raíz del dominio redirige ahí). Los archivos están en `server/manual/`: `index.html`, las capturas en `img/` y `Manual-Doctor-Focus.pdf`. Para actualizarlo, cambia esos archivos y vuelve a desplegar en Coolify.

## Pasar al modelo real

Primero pon el **tope de gasto mensual** en la consola de OpenAI. Luego, en Coolify, cambia:

```
PLANNING_PROVIDER=openai
PLANNING_MODEL=gpt-6-luna
PROVIDER_API_KEY=sk-...
PLANNING_REASONING_EFFORT=low   # solo para modelos que razonan; vacío = no se manda
```

y vuelve a desplegar (las variables se leen al arrancar).

## Registro automático

Con `OPEN_REGISTRATION=true`, la app pide su propio código la primera vez que usa el agente (`POST /register`), así que no hay que repartir códigos. Cada teléfono tiene su límite de `DAILY_REQUEST_LIMIT` solicitudes al día. Para cuidar el saldo del proveedor:

- `REGISTRATIONS_PER_DAY` (200 por defecto): máximo de teléfonos nuevos por día.
- `GLOBAL_DAILY_LIMIT` (0 = sin tope): solicitudes al agente entre todos por día. Al llegar, todos reciben «límite de hoy» hasta la medianoche de Ciudad de México.
- El tope de gasto mensual en la consola de OpenAI sigue siendo la protección final.

Los códigos automáticos tienen alias `auto-xxxxxxxx` y aparecen en `deno task participant uso`. Si la base se borra, la app pide uno nuevo sola al recibir 401.

## Códigos de participante (manual)

En Coolify, abre **Terminal** del contenedor y corre:

```sh
deno task participant crear p01     # imprime el código una sola vez; en la base solo queda su hash
deno task participant revocar p01
deno task participant activar p01
deno task participant uso           # solicitudes por día y participante
```

El alias debe ser anónimo (`p01`, `p02`…). Guarda la relación alias–persona fuera del servidor y del repositorio. El participante pega el código en Ajustes → Código de participante.

## Respaldo

Toda la información del servidor está en el volumen `/data` (solo hashes, alias y conteos). Para respaldarla basta copiar `drfocus.db`.

## La app

La URL de la función va en `EXPO_PUBLIC_FUNCTION_URL` (en `apps/mobile/eas.json` para el APK, o en `apps/mobile/.env` para desarrollo):

```
EXPO_PUBLIC_FUNCTION_URL=https://drfocus.aleiruiz.com.mx/plan
```

## Probar en local

```sh
cd server
DB_PATH=./dev.db deno run --allow-net --allow-env --allow-read=. --allow-write=. main.ts
DB_PATH=./dev.db deno run --allow-env --allow-read=. --allow-write=. participants.ts crear dev
```

`npm test` incluye `server/db.test.ts` (conteo, límite diario, revocación y día de Ciudad de México).
