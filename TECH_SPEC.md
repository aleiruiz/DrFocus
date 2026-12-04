# Doctor Focus — Technical Specification

Versión 1.1 · 18 de octubre de 2026 · Estado: especificación propuesta para implementación, versión simplificada.

Este documento define el MVP móvil. No implica que la app, sus diseños o servicios estén implementados. El cronograma y las dependencias de entrega están en [WORK_PLAN.md](WORK_PLAN.md).

**Cambios de la versión 1.1:** alcance reducido para un proyecto escolar sin intención comercial. Solo Android; 11 pantallas en lugar de 24; 8 plantillas más «Otra actividad»; API del agente como función serverless sin servidor propio; un solo modo de recordatorios con reprogramación completa; exportación de datos del piloto. Lo recortado está en la sección 12, «Siguientes pasos».

## 1. Objetivo y alcance

Doctor Focus ayuda a estudiantes de nivel medio-superior y docentes a convertir actividades grandes en objetivos pequeños, con calendario, sesiones y recordatorios. Las plantillas y la organización funcionan localmente; un agente conectado ayuda con «Otra actividad» y «Dividir más».

MVP: solo Android, con código React Native que no impide un build iOS futuro. Uso exclusivo en el proyecto escolar y su piloto; no se planea comercializar. Sin cuentas escolares, sincronización remota, grupos, publicación automática, lectura de calendarios externos ni colaboración. El cambio de perfil modifica el catálogo y los ejemplos, sin ocultar actividades ya guardadas.

Principios: aceptar propuestas antes de aplicarlas; no modificar fechas finales silenciosamente; explicar falta de tiempo; guardar borradores; mostrar la siguiente acción; evitar culpa y avisos ilimitados.

## 2. Arquitectura y decisiones

| Componente | Decisión propuesta | Motivo |
|---|---|---|
| App | React Native, Expo, TypeScript estricto, Expo Router | Código móvil compartido y navegación por rutas. |
| Datos locales | expo-sqlite con Drizzle ORM y migraciones generadas | Actividades y calendario disponibles sin conexión; tipos y migraciones sin SQL manual. |
| Credenciales locales | expo-secure-store | Guardar únicamente credencial de instalación, no toda la base. |
| Validación | Zod y contratos compartidos | Rechazar datos inválidos de formularios, API y modelo. |
| Planificador | Paquete TypeScript puro | Determinismo y pruebas sin UI ni red. |
| Tiempo | Adaptador de zona IANA con Luxon | Aislar conversiones de disponibilidad local a instantes. |
| Notificaciones | expo-notifications, solo locales | Programar avisos sin servidor push ni llamadas al modelo. |
| API | Una función serverless en TypeScript (Supabase Edge Functions) | Guardar la clave del proveedor fuera de la app sin mantener un servidor propio. |
| Estado del servicio | Tabla mínima en Supabase Postgres (tokens y conteo diario) | Límite por participante sin infraestructura adicional. |
| Modelo | Adaptador de proveedor con salida JSON validada | No acoplar negocio a un modelo ni exponer claves. |
| Builds | EAS Build, perfil `preview` que genera APK | Instalar en los teléfonos del piloto sin tienda. |
| Pruebas | Vitest en dominio/función y Maestro para flujos críticos en Android | Validar planificación y estados, además del dispositivo real. |

Elegir versiones estables compatibles al iniciar el repositorio, registrar versiones exactas en manifiestos y lockfile y usar el instalador de Expo para módulos nativos. No adoptar versiones experimentales por defecto. No se fijan aquí versiones o precios no verificados.

Separación de responsabilidades:
- App: captura, aceptación, persistencia, calendario y recordatorios.
- Agente: preguntas y propuesta de objetivos; no controla notificaciones ni modifica datos locales.
- Planificador: asignación temporal, dependencias y detección de conflictos.
- Función del agente: validación, token del participante, límite diario y conexión al proveedor.

### Estructura del repositorio

```text
DrFocus/
  apps/mobile/              # Expo y rutas
  supabase/functions/plan/  # Función serverless del agente
  packages/domain/          # Entidades y casos de uso
  packages/contracts/       # Esquemas de entrada/salida
  packages/planner/         # Calendario determinista
  packages/templates/       # 8 plantillas versionadas (+ custom)
  packages/design-tokens/   # Colores, espacio y tipografía
  assets/mascot/            # Poses y variantes aprobadas
  docs/                    # QA, diseños y piloto
  TECH_SPEC.md
  WORK_PLAN.md
```

Usar workspaces y un solo lockfile. Scripts esperados: `dev:mobile`, `dev:function`, `typecheck`, `lint`, `test`, `test:e2e` (Maestro), `build:android:preview`.

## 3. Experiencia, rutas y diseño

Navegación principal con tres pestañas: Hoy, Actividades y Ajustes. Todos los textos en español de México. 11 pantallas:

| ID | Pantalla | Comportamiento |
|---|---|---|
| S01 | Bienvenida y perfil | Presentación de la mascota y elección estudiante/docente. |
| S02 | Disponibilidad | Horario semanal; preferencias con valores por defecto, editables en Ajustes. Permiso de avisos se pide al aceptar el primer plan. |
| S03 | Hoy (incluye estado vacío) | Siguiente objetivo elegible, agenda, atrasos, barra de progreso y nueva actividad. |
| S04 | Tipo de actividad | Catálogo del perfil y «Otra actividad». |
| S05 | Formulario de actividad | Campos generales y preguntas específicas de la plantilla en una sola pantalla; borrador persistente. |
| S06 | Otra actividad | Conversación breve con estado de carga; cancelar, reintentar y alternativa manual. |
| S07 | Vista previa del plan | Editar pasos/fechas; si falta tiempo, aviso de conflicto en la misma pantalla; aceptar solo plan viable o guardar borrador. |
| S08 | Lista de actividades | Filtros por estado. |
| S09 | Detalle de actividad | Progreso, objetivos y dependencias. Cada objetivo abre una hoja inferior con «Completar», «Registrar avance», «Editar» y «Dividir más». |
| S10 | Replanificación | Comparación antes/después y aceptación. |
| S11 | Ajustes | Perfil, disponibilidad, silencio, estado de permisos, privacidad, exportar datos del piloto y borrar todo. |

Al completar un objetivo o una actividad, la mascota muestra una animación breve de celebración (sin pantalla aparte).

Rutas sugeridas: `/onboarding/*`, `/(tabs)/today`, `/(tabs)/activities`, `/(tabs)/settings`, `/activity/new`, `/activity/new/[typeId]`, `/activity/custom`, `/activity/[id]`, `/plan/[id]/preview`, `/plan/[id]/replan`.

Deep links: esquema `drfocus`; payload interno con activityId, objectiveId y planRevision. Resolver únicamente rutas permitidas: un aviso abre el detalle de la actividad con la hoja del objetivo. Si el objetivo ya no existe, mostrar mensaje y volver a Hoy.

### Mascota y recursos

Doctor Focus: ajolote turquesa con branquias amarillas, lentes, bata corta y libreta, sobre la identidad azul petróleo; frase «Vamos por un paso». Poses del MVP: bienvenida, pensando, señalando, reorganizando y celebrando. Incluir avatar, icono y variante monocroma para notificaciones Android. Exportar SVG/PNG consistentes; no usar una imagen generativa diferente para cada instancia.

La pose se deriva del contexto, no de inferencias emocionales del usuario. Textos locales versionados y parametrizados; no se llama al modelo para cada aviso. Respetar reducción de movimiento, texto escalable y lectores de pantalla. Controles de al menos 48 dp; contraste objetivo WCAG AA. El progreso debe entenderse sin ilustración ni color.

Los diseños de Claude son referencia de interacción y estilo: requieren adaptación a componentes nativos, áreas seguras, teclado y notificaciones del sistema. No forman parte de esta entrega como diseños terminados.

## 4. Catálogo y reglas de descomposición

Cada plantilla: `id`, `version`, `role`, preguntas con esquema, condiciones de omisión, generador de pasos, dependencias y parámetros de estimación. Todas comparten un generador genérico; una plantilla nueva es principalmente datos y preguntas. Guardar la versión utilizada para no cambiar planes existentes al actualizar plantillas.

| ID | Perfil / tipo | Secuencia base |
|---|---|---|
| student.exercises | Estudiante / ejercicios | Instrucciones → temas → bloques de resolución → comprobación → entrega. |
| student.essay | Ensayo o reporte | Requisitos → tema → fuentes → esquema → secciones → revisión → entrega. |
| student.exam | Estudio para examen | Temas → dificultades → repaso/práctica → autoevaluación → refuerzo. |
| student.project | Proyecto/investigación | Alcance → entregables → desarrollo por etapas → integración → validación → entrega. |
| teacher.lesson | Preparar clase | Objetivo → contenido → actividades → materiales → evaluación → tiempos. |
| teacher.assessment | Crear evaluación | Aprendizajes → estructura → preguntas → respuestas/rúbrica → revisión → final. |
| teacher.grading | Calificar | Criterios → lotes → evaluación/retroalimentación → verificación → registro. |
| teacher.material | Material didáctico | Propósito → estructura → elaboración → accesibilidad/revisión → final. |
| custom | Ambos / Otra actividad | Entrevista breve y propuesta del agente con revisión. |

Preguntas relevantes: cantidad y dificultad de ejercicios; extensión/fuentes/formato del ensayo; temas y dificultades del examen; entregables del proyecto; duración de clase; cantidad/formato de preguntas; trabajos y minutos por trabajo; formato y propósito del material.

Las 6 plantillas restantes del catálogo original (exposición, lectura, trabajo en equipo, planeación de unidad, reportes/trámites y proyecto/evento) quedan en «Siguientes pasos»; mientras tanto se cubren con «Otra actividad».

Objetivo: verbo + acción + resultado verificable. Proponer 10–30 minutos, permitir 5–120 si se justifica y dividir sesiones largas. Estimaciones editables. No inventar extensión o requisitos cuando falten: preguntar o marcar un supuesto antes de aceptar. Las plantillas no requieren IA para ejecutarse.

Para tareas cuantificables usar bloques: `itemsPerBlock = max(1, floor(preferredBlockMinutes / estimatedMinutesPerItem))`; distribuir el resto sin perder elementos. Mantener conteo al dividir calificaciones/ejercicios/páginas. No tratar «enviar» o una dependencia externa como horas de trabajo continuas.

## 5. Modelo de datos local

UUID locales, instantes ISO UTC y zona IANA original. Activar foreign keys, consultas parametrizadas, transacciones, índices y migraciones secuenciales. No cifrar claves manualmente ni almacenar secretos del proveedor.

| Tabla | Campos principales |
|---|---|
| preferences | singletonId, role, timezone, preferredBlockMinutes, remindersEnabled, quietStart, quietEnd, dailyCap, participantAlias, onboardingVersion |
| availability_rules | id, weekday ISO, startLocal, endLocal, timezone |
| availability_exceptions | id, localDate, startLocal, endLocal, kind available/blocked |
| activities | id, role, typeId, templateVersion, title, description, expectedResult, requirementsJson, deadlineAt, deadlineZone, status, revision, createdAt, updatedAt, deletedAt |
| objectives | id, activityId, title, expectedResult, estimatedMinutes, remainingMinutes, dueAt, status, orderIndex, completedAt, source, updatedAt |
| objective_dependencies | objectiveId, dependsOnId; clave compuesta, sin autorreferencia |
| work_sessions | id, objectiveId, startsAt, endsAt, timezone, locked, status |
| plan_revisions | id, activityId, baseRevision, proposedJson, assumptionsJson, acceptedAt, state draft/accepted/rejected |
| scheduled_reminders | nativeId, activityId, objectiveId nullable, kind, fireAt (se reemplaza completa en cada reprogramación) |
| agent_drafts | id, activityId nullable, requestId, inputJson, proposedJson, updatedAt |
| local_events | id, eventType, entityId, occurredAt, propertiesJson (fuente de la exportación del piloto) |

Estados de actividad: draft, active, completed, archived. Estados de objetivo: todo, in_progress, completed, skipped. «Vencido» y «bloqueado» son estados derivados de reloj/dependencias, no estados persistidos independientes. Marcar skipped exige revisar el plan, no equivale a completado. Una actividad solo se completa cuando todos los objetivos obligatorios terminaron; omisiones deben confirmarse.

Progreso: completados / objetivos no omitidos; si cambia el total por replanificación, explicar cambio. Conservar eventos para separar avances reales de modificaciones del plan. «Registrar avance» actualiza `remainingMinutes` sin completar el objetivo.

### Exportación de datos del piloto

Ajustes → «Exportar datos del piloto» genera un archivo JSON y otro CSV con `local_events`, actividades y objetivos (tipo, estados, minutos estimados y restantes, fechas, ediciones, divisiones y replanificaciones), y los comparte con la hoja nativa de Android. Por defecto se excluyen títulos y descripciones libres; una casilla permite incluirlos con consentimiento explícito. Cada exportación lleva un identificador de participante anónimo generado en la instalación. Eventos mínimos: onboarding_completed, activity_created, plan_previewed, plan_accepted, objective_edited, objective_split, objective_completed, progress_logged, replan_accepted, reminder_opened, agent_request y agent_error.

## 6. Planificador determinista

Entradas: reloj inyectable, zona, disponibilidad, excepciones, actividades activas, objetivos/dependencias, duración restante, sesiones fijadas y fecha final. Salida: sesiones propuestas, fechas de objetivos, conflictos, supuestos, minutos no asignados y versión del algoritmo.

Algoritmo inicial:
1. Normalizar ventanas a instantes para los siguientes 90 días como máximo. Fuera de horizonte: pedir acotar el plan antes de generarlo.
2. Restar excepciones, sesiones existentes y bloques fijados; fusionar ventanas y rechazar superposición inválida.
3. Validar grafo acíclico y referencias. Congelar completados y sesiones fijadas. Respetar dependencias externas marcadas pendientes: no dar por disponibles sus resultados.
4. Ordenar objetivos elegibles por fecha límite y orden estable. Para pasos sin fecha propia, usar la fecha final de su actividad como límite superior.
5. Asignar bloques al primer espacio libre posterior a dependencias. Dividir duración restante en sesiones, mínimo preferido 5 minutos; no dejar residuos imposibles sin señalarlos.
6. Reservar una sesión de revisión si la plantilla la incluye. No agregar margen secreto ni desplazar la entrega.
7. Derivar fechas límite intermedias sugeridas a partir del fin de su última sesión, conservando fechas explícitas del usuario.
8. Validar no superposición, precedencias, duración cubierta y fin antes de límite. Si faltan minutos, devolver conflicto y propuesta parcial como borrador, sin activar el plan.
9. Mostrar diferencias y aceptar en transacción solo si `baseRevision` aún coincide; luego incrementar revisión y reconciliar avisos.

No optimizar globalmente al aceptar una actividad nueva: respetar sesiones existentes. La reorganización global explícita queda en «Siguientes pasos».

Replanificación usa `remainingMinutes` informado por el usuario. «Dividir más» reemplaza el objetivo pendiente por hijos conservando trabajo registrado y redirige dependencias entrantes/salientes; comprobar ciclos y suma de tiempo.

Fechas: entrada sin hora requiere seleccionar hora antes de aceptar. La fecha final representa un instante fijo; cambiar zona modifica presentación, no ese instante. Las reglas semanales flotan en la zona elegida; viajar requiere confirmar la zona de disponibilidad y revisar sesiones futuras. Horas inexistentes o duplicadas por cambios de horario requieren resolución explícita.

## 7. Agente y contrato de la función

Un agente acotado, sin navegador, herramientas externas ni ejecución de código. La función no conoce el calendario completo: recibe la actividad y contexto mínimo; la asignación temporal final ocurre en la app. Adaptador `PlanningProvider` con implementación real y mock para desarrollo. Modelo configurable por variable de entorno; elegir un modelo rápido y económico, porque las solicitudes son cortas. Proveedor sugerido OpenAI con Structured Outputs; el adaptador permite cambiarlo sin tocar la app.

Solicitud `POST /functions/v1/plan`, con `Authorization: Bearer <token-del-participante>`:

```json
{
  "schemaVersion": 1,
  "requestId": "uuid",
  "mode": "decompose",
  "role": "teacher",
  "locale": "es-MX",
  "activity": {
    "title": "Organizar feria de ciencias",
    "expectedResult": "Propuesta de organización",
    "requirements": [],
    "deadlineAt": "2026-11-06T21:00:00Z",
    "timezone": "America/Mexico_City",
    "progressSummary": "Sin iniciar"
  },
  "preferredBlockMinutes": 20,
  "answers": [],
  "targetObjective": null
}
```

Modos: `decompose` («Otra actividad») y `split` («Dividir más»). Conversación sin estado del proveedor; cliente envía últimas preguntas/respuestas limitadas. Dos variantes discriminadas de respuesta:

```json
{
  "schemaVersion": 1,
  "requestId": "uuid",
  "kind": "needs_clarification",
  "questions": [{"id": "responsibility", "text": "¿Qué parte de la feria te corresponde?", "options": []}],
  "assumptions": []
}
```

```json
{
  "schemaVersion": 1,
  "requestId": "uuid",
  "kind": "proposal",
  "assumptions": ["La escuela ya definió la fecha del evento"],
  "objectives": [
    {"localId": "step-1", "title": "Anotar las responsabilidades propias", "expectedResult": "Lista de responsabilidades confirmadas", "estimatedMinutes": 15, "dependsOn": []}
  ],
  "warnings": []
}
```

Restricciones: máximo 3 preguntas por turno y 3 rondas antes de ofrecer edición manual; máximo 30 objetivos por propuesta; título hasta 120 caracteres, descripción hasta 4.000, contexto total hasta 12.000; payload HTTP hasta 64 KiB; minutos enteros 5–120 por objetivo; identificadores únicos, dependencias internas válidas y sin ciclos. Los UUID persistentes los genera el cliente tras validar. El agente no devuelve fechas autoritativas.

Validar JSON y semántica en la función y en la app con los mismos esquemas Zod. Manejar rechazo del proveedor, timeout, truncamiento y respuesta inválida con error controlado, sin guardar un plan parcial como aceptado. Un intento de reparación máximo; timeout total 45 s. Sin reintentos automáticos: la app ofrece «Reintentar» y conserva el borrador. Evitar envíos dobles deshabilitando el botón mientras hay una solicitud en curso.

HTTP: 200 propuesta/preguntas; 400 entrada inválida; 401 token inválido o revocado; 429 límite diario alcanzado; 502 salida/proveedor inválido; 504 timeout. Error: `{code, message, requestId, retryable}` sin secretos ni texto interno del proveedor.

### Acceso y control de consumo

Piloto cerrado y sin intención comercial, así que el control es deliberadamente simple:

- Un token aleatorio por participante, generado por el operador y entregado fuera del repositorio (por ejemplo, un código QR que la app lee en el onboarding o en Ajustes). Se guarda en SecureStore. La tabla `participants` de Supabase guarda el hash del token, un alias anónimo y si está activo; revocar es poner `active = false`.
- Límite de 30 solicitudes por día por participante, contado en la tabla `daily_usage` (participante + fecha). Cuentan preguntas y reparaciones.
- Tope de gasto mensual configurado en la consola del proveedor, en lugar de contabilidad de costo propia. Si el proveedor rechaza por presupuesto, la función responde 502 y la app sugiere usar una plantilla.
- La clave del proveedor vive solo en los secretos de la función. Ninguna clave compartida en el bundle.
- Logs con requestId, estado, latencia y tokens usados; sin títulos ni conversaciones.

Antes del piloto revisar la política de retención de datos del proveedor y describirla al usuario.

## 8. Notificaciones

Avisos locales programados por el sistema operativo; sin promesa de ejecución JS periódica. No requieren llamadas al agente. Un solo modo en el MVP:

| Evento | Momento |
|---|---|
| Resumen diario | Al inicio de la disponibilidad del día, si hay objetivos |
| Aviso previo | 24 h y 1 h antes del vencimiento del objetivo |
| Atraso | 2 h después del vencimiento, si sigue pendiente |

Tope de 4 avisos por día. Silencio 21:00–08:00, editable en Ajustes. Un aviso previo que caiga en silencio se adelanta al último instante permitido si aún es útil; uno de atraso se mueve al siguiente periodo permitido. La fecha límite nunca cambia por silencio. Si dos avisos coinciden, se agrupan; si se supera el tope, se suprimen por prioridad: vencimiento próximo > atraso > resumen. No programar eventos en el pasado.

**Reprogramación completa:** cada vez que se acepta un plan, se completa, edita o elimina un objetivo, se cambian preferencias o la app vuelve a foreground, una función única y serializada:

1. Cancela todos los avisos programados por la app (`cancelAllScheduledNotificationsAsync`).
2. Calcula los avisos de los próximos 7 días desde el estado actual de SQLite, aplicando silencio, agrupación y tope diario, con un máximo de 48.
3. Los programa y reemplaza la tabla `scheduled_reminders`.

Con a lo sumo 48 avisos esto es rápido, no puede dejar duplicados y, si algo falla a la mitad, la siguiente reprogramación lo corrige. Ajustes muestra «Recordatorios programados hasta…»; si el usuario no vuelve a abrir la app, no habrá avisos más allá de esa fecha. Esta limitación debe aparecer en QA y en la guía.

Payload mínimo (activityId, objectiveId, planRevision) sin instrucciones completas. Al pulsar un aviso viejo, abrir el estado actual y explicar si ya terminó. Pedir permiso de notificaciones al aceptar el primer plan, con explicación; si se niega, la app funciona y Ajustes muestra el estado. No afirmar que un aviso fue visto solo porque fue programado. Verificar app cerrada, reinicio, ahorro de batería y permisos en Android, y documentar limitaciones observadas.

## 9. Persistencia, privacidad y operación

Las actividades permanecen en el celular; la función solo conserva tokens hasheados y conteos diarios. Antes del primer envío al agente explicar qué datos salen y permitir usar plantillas sin IA. No solicitar nombres de alumnos, matrícula ni documentos sensibles.

Borrado total: cancelar avisos programados, borrar tablas locales y el token de SecureStore. Sin sincronización ni restauración automática: advertir en Ajustes que desinstalar la app pierde los datos y recomendar exportar antes. No prometer cifrado de SQLite.

Variables de la función (secretos de Supabase): `PLANNING_PROVIDER`, `PLANNING_MODEL`, `PROVIDER_API_KEY`, `DAILY_REQUEST_LIMIT`, `LOG_LEVEL`. Móvil solo `EXPO_PUBLIC_FUNCTION_URL`; cualquier variable EXPO_PUBLIC es pública. Proporcionar .env.example sin secretos.

## 10. Validación y definición de terminado

Pruebas del dominio (Vitest): ventanas y zonas; horarios que cruzan medianoche; dependencias/ciclos; capacidad insuficiente; reparto exacto de lotes; dos actividades; pasos fijados/completados; progreso parcial; misma entrada produce misma salida con reloj fijo; ninguna sesión se solapa o excede fecha final; cálculo de avisos con silencio, agrupación y tope.

Pruebas de la función: contrato, token inválido o revocado, límite diario, rechazo del modelo, reparación acotada y timeout. Fixtures sin red en CI; evaluación real del proveedor separada y con casos anonimizados.

Pruebas en Android real: completar/cancelar, replanificar sin duplicados, silencio nocturno, tope diario, permiso negado, aviso obsoleto, horizonte de 7 días, app cerrada y reinicio. Expo Go no sustituye un build de release.

Recorridos de aceptación (Maestro donde sea posible): ensayo; estudiar examen; calificar 40 trabajos conservando conteo; preparar clase; «Otra actividad» con pregunta aclaratoria; plazo imposible; dividir más; regreso tras atraso; sin conexión; notificación que abre un objetivo y se cancela al completarlo; exportar datos del piloto.

Objetivos de calidad en un dispositivo Android de referencia: acciones locales con respuesta visual <200 ms; Hoy utilizable en <2 s con 500 objetivos; fallos de red sin pérdida de borradores; etiquetas accesibles y texto ampliado sin ocultar acciones. Son objetivos, no resultados comprobados.

Entrega: typecheck/lint/pruebas críticas aprobados; migraciones verificadas; APK instalable; sin pérdida de datos conocida; guía de prueba y limitaciones; mock claramente marcado; credenciales ausentes del repositorio; las 11 pantallas implementadas.

## 11. Entrega por incrementos

I1: repositorio + onboarding + SQLite/Drizzle + diseño base + APK con notificación real con la app cerrada.
I2: 8 plantillas + planificador + vista previa y aceptación + Hoy y detalle.
I3: función del agente + «Otra actividad» y «Dividir más» + replanificación.
I4: mascota + reprogramación de avisos + exportación del piloto.
I5: pruebas en Android real, piloto y material escolar.

Dependencias externas: diseños finales, cuenta y tope de gasto del proveedor, proyecto de Supabase, teléfonos Android de participantes y requisitos escolares. La propuesta educativa no afirma eficacia clínica ni causalidad a partir de un piloto breve.

## 12. Siguientes pasos (fuera del MVP)

Recortado en la versión 1.1 para mantener el proyecto simple. Ninguno es necesario para el piloto.

**Plataforma**
- Build, firma y QA en iOS (el código ya es compartido; falta cuenta de Apple Developer, dispositivos y pruebas de avisos en iOS).

**Pantallas**
- Pantalla de preferencias en el onboarding (hoy son valores por defecto editables en Ajustes).
- Pantalla separada de conflicto de calendario (hoy es un aviso dentro de la vista previa).
- Pantalla propia de detalle de objetivo (hoy es una hoja inferior).
- Modo concentración con temporizador y pantalla de cierre de sesión (tabla `focus_sessions`).
- «Estoy bloqueado»: pantalla de ayuda y modo `unblock` del agente.
- Pantalla de celebración y pestaña Progreso con métricas detalladas.
- Centro de avisos con historial (tabla `notices`).

**Plantillas**
- Estudiante: exposición, lectura y trabajo en equipo.
- Docente: planeación de unidad, reportes/trámites y proyecto/evento escolar.

**Recordatorios**
- Modos Tranquilo (2 avisos/día) e Insistente (6 avisos/día, con seguimiento al día siguiente).
- Acciones nativas en la notificación («Empezar», «En 30 minutos», «Reorganizar») y posponer.
- Contenido genérico en pantalla bloqueada.
- Notificaciones push desde servidor para cubrir más de 7 días sin abrir la app.

**Planificador**
- Reorganización global de todas las actividades con comparación por actividad.

**Mascota**
- Poses concentrado, reloj y descansando.

**Agente y servicio**
- Si algún día se distribuye fuera del piloto: códigos de invitación canjeables, idempotencia durable, reintentos automáticos, contabilidad de costo propia y límites por minuto. Hoy no se planea comercializar.

## 13. Referencias técnicas primarias

Consultadas el 18 de octubre de 2026. Las decisiones de negocio y arquitectura de este documento son propuestas propias, no requisitos de estos proveedores.

- [Expo Notifications](https://docs.expo.dev/versions/latest/sdk/notifications/): API de programación y cancelación; validar comportamiento nativo y restricciones de plataforma.
- [Expo SQLite](https://docs.expo.dev/versions/latest/sdk/sqlite/): persistencia local y acceso SQL.
- [Drizzle ORM con Expo SQLite](https://orm.drizzle.team/docs/connect-expo-sqlite): esquema tipado y migraciones.
- [Expo SecureStore](https://docs.expo.dev/versions/latest/sdk/securestore/): almacenamiento del token del participante.
- [EAS Build](https://docs.expo.dev/build/introduction/): generación del APK de prueba.
- [Supabase Edge Functions](https://supabase.com/docs/guides/functions): función del agente y secretos.
- [Maestro](https://maestro.mobile.dev/): pruebas de flujos en Android.
- [OpenAI Structured Outputs](https://developers.openai.com/api/docs/guides/structured-outputs/): salida con esquema, más validación semántica propia.
