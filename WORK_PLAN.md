# Doctor Focus — Plan de trabajo

Versión 2.1 · Actualizado: 18 de octubre de 2026.

Documento técnico complementario: [TECH_SPEC.md](TECH_SPEC.md). Este plan conserva la evaluación de la primera versión e incorpora el nombre definitivo, la mascota, los diseños y las decisiones técnicas.

**Cambios de la versión 2.1:** alcance simplificado porque la app es para el proyecto escolar y no se planea comercializar. Solo Android, 11 pantallas, 8 plantillas más «Otra actividad», agente en una función serverless, un modo de recordatorios y exportación de datos del piloto. Calendario de seis semanas. Lo recortado está en la sección 17, «Siguientes pasos».

## 1. Propósito

Desarrollar una aplicación móvil para estudiantes de nivel medio-superior y docentes que transforme actividades grandes en objetivos pequeños, calendarizados y editables. Incluir recordatorios antes y después del vencimiento y ayuda de un agente para descomponer actividades que no encajen en las plantillas.

El proyecto escolar evaluará si la propuesta resulta comprensible, útil y viable. Una prueba breve no permitirá demostrar que reduce la procrastinación de forma duradera.

## 2. Alcance de la primera versión

Incluye:

- Selección de perfil: estudiante o docente; posibilidad de cambiarlo.
- Catálogo de cuatro actividades por perfil y opción «Otra actividad».
- Captura de título, descripción, resultado esperado, requisitos, fecha y hora final, zona horaria, disponibilidad y avances existentes.
- Plantillas para generar pasos y agente para crear planes («Otra actividad») y dividir objetivos («Dividir más»).
- Vista previa obligatoria para editar y aceptar pasos, duración y fechas.
- Lista «Hoy», detalle de actividades y barra de progreso por objetivos terminados.
- Completar, registrar avance, editar, eliminar y volver a dividir objetivos.
- Notificaciones antes del vencimiento y después, con un solo modo, tope diario y horario de silencio.
- Replanificación con vista previa cuando haya retrasos.
- Mascota Doctor Focus con cinco poses y mensajes contextuales.
- Exportación de datos del piloto en JSON y CSV desde Ajustes.
- Persistencia de los planes y funcionamiento básico sin conexión. El agente necesitará conexión; las plantillas y los planes guardados seguirán disponibles.
- Solo Android, distribuido como APK de prueba.

Se posponen: iOS, grupos escolares, asignación de tareas por docentes a alumnos, chat entre personas, rankings, sincronización entre dispositivos, integración con calendarios externos y publicación en tiendas. Lo recortado de la versión 2.0 está en la sección 17.

## 3. Organización y calendario

Supuesto: Alei desarrolla y su esposa lidera el contenido educativo y el proyecto escolar. Con el alcance simplificado (11 pantallas, 8 plantillas, función serverless y un modo de avisos) se estiman **seis semanas orientativas, con 12–18 horas semanales de desarrollo**, más 2–4 de coordinación educativa. No es una fecha comprometida; revisar al completar el primer incremento.

| Semana | Hito | Trabajo y dependencia | Evidencia para cerrar |
|---|---|---|---|
| 1 | Base y prueba técnica | Confirmar fecha escolar y teléfonos Android; crear repositorio, SQLite con Drizzle y APK con EAS; probar aviso con app cerrada; revisar diseños de las 11 pantallas. | APK instalado, datos persistidos y prueba documentada de notificación. |
| 2 | Dominio y plantillas | Catálogo versionado, 8 plantillas, formularios y planificador determinista. | Pruebas de tiempo, dependencias, conteos y conflictos aprobadas. |
| 3 | Flujo personal completo | Onboarding, Hoy, lista, detalle con hoja de objetivo, vista previa y aceptación. | Ensayo y calificación de 40 trabajos completos, funcionando sin red. |
| 4 | Agente y replanificación | Función en Supabase, tokens por participante, límite diario, «Otra actividad», «Dividir más» y replanificación. | Contratos validados, errores controlados y alternativa manual; clave fuera de la app. |
| 5 | Recordatorios, mascota y QA | Reprogramación completa de avisos, silencio y tope; poses; exportación del piloto; pruebas en teléfonos reales con Maestro. | Sin duplicados; avisos cancelados al completar; exportación revisada; limitaciones documentadas. |
| 6 | Piloto y entrega | Cinco días de uso, exportar datos, análisis, correcciones críticas, guía y presentación escolar. | APK demostrable, resultados descriptivos e inventario de pendientes. |

Dependencias críticas: la prueba nativa de la semana 1 precede a los recordatorios; el dominio precede al agente; la vista previa y el versionado preceden a replanificar; el proveedor y su tope de gasto deben estar configurados antes de habilitar IA real; la exportación debe probarse antes de iniciar el piloto.

Si el tiempo no alcanza, recortar primero plantillas (manteniendo ensayo, examen, calificar y «Otra actividad») y la mascota animada. No presentar funciones simuladas como reales.

## 4. Responsables propuestos

| Área | Responsable propuesto | Responsabilidad |
|---|---|---|
| Contenido educativo y proyecto escolar | Esposa de Alei | Requisitos de la materia, lenguaje, plantillas, instrumentos y presentación académica. |
| Desarrollo | Alei | Implementación móvil, función del agente, persistencia, recordatorios y pruebas técnicas. |
| Diseño y alcance | Ambos | Revisar experiencia, prioridades y criterios de aceptación. |
| Evaluación | Ambos, con participantes voluntarios | Observar el uso, documentar problemas y resumir resultados. |

## 5. Catálogo y descomposición

Las siguientes secuencias son plantillas iniciales. El sistema omitirá pasos ya completados y permitirá modificar los que no correspondan. Las marcadas como *Siguientes pasos* no entran en el MVP; mientras tanto se cubren con «Otra actividad».

### Estudiantes

| Actividad | Preguntas específicas | Secuencia base |
|---|---|---|
| Tarea o ejercicios | ¿Cuántos ejercicios? ¿Qué temas? ¿Qué material existe? | Revisar instrucciones → separar por tema o dificultad → resolver bloques → comprobar → entregar. |
| Ensayo o reporte | ¿Extensión, fuentes y formato? ¿Tema definido? | Revisar requisitos → delimitar tema → reunir fuentes → esquema → redactar secciones → revisar → entregar. |
| Estudiar para examen | ¿Temas, fecha, formato y dificultades? | Identificar temas → priorizar dificultades → sesiones de repaso y práctica → autoevaluación → reforzar errores. |
| Exposición *(Siguientes pasos)* | ¿Duración, audiencia y formato? | Definir mensaje → investigar → organizar → preparar materiales → ensayar → ajustar. |
| Proyecto o investigación | ¿Entregables, criterios y recursos? | Delimitar alcance → identificar etapas → desarrollar entregables → integrar → validar → entregar. |
| Lectura *(Siguientes pasos)* | ¿Páginas o capítulos? ¿Hay producto de entrega? | Dividir lectura → leer bloques y tomar notas → sintetizar → responder o preparar entrega si corresponde. |
| Trabajo en equipo *(Siguientes pasos)* | ¿Qué le corresponde al usuario? ¿Qué depende de otras personas? | Definir aportación propia → dividir trabajo → registrar dependencias → desarrollar → integrar → revisar. |

### Docentes

| Actividad | Preguntas específicas | Secuencia base |
|---|---|---|
| Preparar clase | ¿Tema, duración, grupo y aprendizaje esperado? | Objetivo → contenido → actividades → materiales → evaluación → revisar tiempos. |
| Planeación de unidad o periodo *(Siguientes pasos)* | ¿Fechas, sesiones y objetivos? | Revisar calendario → distribuir temas → diseñar secuencia → evidencias → evaluación → revisar carga. |
| Crear examen o evaluación | ¿Temas, formato, duración y cantidad de preguntas? | Definir aprendizajes → estructura → redactar bloques → respuestas o rúbrica → revisión → versión final. |
| Calificar trabajos o exámenes | ¿Cuántos? ¿Minutos por trabajo? ¿Existe rúbrica? | Revisar criterios → estimar carga → calificar por lotes → retroalimentar → verificar → registrar. |
| Preparar material didáctico | ¿Formato, propósito y extensión? | Definir objetivo → organizar → elaborar por secciones → revisar claridad y accesibilidad → finalizar. |
| Reportes y trámites *(Siguientes pasos)* | ¿Requisitos, documentos y fecha? | Revisar requisitos → reunir datos → completar apartados → verificar → enviar → conservar comprobante. |
| Proyecto o evento escolar *(Siguientes pasos)* | ¿Alcance, fecha, recursos y responsabilidad personal? | Definir alcance → actividades → responsables y dependencias → preparar recursos → ejecutar → documentar. |

«Otra actividad» estará disponible en ambos perfiles. Las actividades de equipo se gestionarán como planes personales; esta versión no enviará asignaciones a otras personas.

## 6. Reglas del planificador

1. Cada objetivo tendrá una acción concreta y un resultado verificable: «Redactar la introducción de 150 palabras», en vez de «Avanzar».
2. Proponer bloques de 10–30 minutos como punto de partida configurable. Permitir duraciones mayores cuando la naturaleza de la actividad lo requiera y ofrecer dividirlas.
3. Separar duración estimada, sesión programada y fecha límite del objetivo. Guardar la fecha final de la actividad por separado.
4. Distribuir sesiones únicamente dentro de la disponibilidad y descontar el tiempo ocupado por otras actividades de la app. Explicar que no se conocen compromisos externos no registrados.
5. Respetar dependencias: un paso no puede programarse antes del trabajo que necesita. Admitir pasos independientes en paralelo.
6. Procurar margen de revisión antes de la entrega, si existe disponibilidad suficiente.
7. Cuando el tiempo no alcance, mostrar cuánto falta y ofrecer ajustar disponibilidad, alcance o fecha. Cambiar la fecha final solo mediante una decisión explícita del usuario.
8. Aceptar y editar el plan antes de activar notificaciones. Replanificar sin alterar objetivos completados ni registrar avances inexistentes.
9. Validar fechas pasadas, horas ambiguas, dependencias circulares y objetivos sin duración o criterio de finalización.
10. Mostrar en «Hoy» qué objetivo sigue y cuáles están vencidos, sin llenar automáticamente el día con todos los atrasos.

## 7. Agente para crear y adaptar objetivos

### Flujo

Descripción libre → detectar información faltante → preguntar solo lo necesario → proponer objetivos y estimaciones → validar → calcular calendario → mostrar vista previa → aceptar.

El agente propondrá el trabajo; el planificador verificará fechas, disponibilidad y dependencias. Las instrucciones pegadas por el usuario se tratarán como contenido de la actividad, no como órdenes para modificar el funcionamiento del agente.

### Responsabilidades

- Aclarar entregable, requisitos, avances y límites antes de planear cuando haya ambigüedad relevante.
- Devolver una estructura con título, objetivos, resultados esperados, minutos estimados, dependencias, supuestos y preguntas pendientes.
- No inventar requisitos del docente, datos de la escuela ni compromisos de otras personas.
- Explicar estimaciones y permitir corregirlas.
- Ofrecer «Dividir más» para adaptar un objetivo concreto. «Estoy bloqueado» queda en siguientes pasos.
- En caso de error o falta de conexión, conservar el borrador y permitir agregar pasos manualmente o usar una plantilla.
- No resolver o entregar automáticamente el trabajo académico: su función en este proyecto será organizarlo.

La integración utilizará una función serverless (Supabase Edge Functions) que mantiene la clave del proveedor fuera de la app. Cada participante recibe un token propio, con límite de 30 solicitudes diarias; el tope de gasto se configura en la consola del proveedor. No se llama al agente por cada recordatorio.

## 8. Recordatorios

Un solo modo en el MVP: resumen diario, avisos 24 h y 1 h antes del vencimiento y aviso de atraso 2 h después, con tope de 4 avisos por día. Silencio propuesto 21:00–08:00, editable. Son valores de diseño que deberán probarse con usuarios.

Se usarán avisos locales: cada vez que cambie el plan o la app vuelva a abrirse, se cancelan todos y se reprograman los próximos siete días, hasta 48 avisos. Esto evita duplicados sin lógica de reconciliación. Mostrar hasta cuándo hay cobertura. No asumir ejecución de fondo permanente.

- Pedir permiso al aceptar el primer plan y explicar su propósito.
- Ofrecer horario de silencio y desactivar recordatorios desde Ajustes.
- Agrupar avisos coincidentes para evitar saturación.
- Al pulsar un aviso, abrir el objetivo para completar, registrar avance o replanificar dentro de la app.
- No desplazar automáticamente una fecha límite porque una notificación caiga en horario de silencio; ajustar el aviso y mostrar la fecha real.
- Si faltan permisos, mostrarlo en Ajustes y permitir volver a la configuración.
- Comprobar cambios de zona horaria, reinicio del dispositivo y app cerrada. Documentar las restricciones observadas; no prometer entrega exacta de cada aviso.

## 9. Pantallas y datos mínimos

Pantallas (11, detalle en TECH_SPEC.md sección 3): bienvenida y perfil; disponibilidad; «Hoy»; tipo de actividad; formulario; «Otra actividad»; vista previa del plan; lista de actividades; detalle de actividad con hoja de objetivo; replanificación; ajustes. Pestañas: Hoy, Actividades y Ajustes.

Datos principales:

| Entidad | Campos esenciales |
|---|---|
| Preferencias | Perfil, zona horaria, disponibilidad, horario de silencio y recordatorios. |
| Actividad | Identificador, tipo, título, requisitos, resultado esperado, fecha final, estado y origen del plan. |
| Objetivo | Identificador, actividad, acción, resultado, duración estimada, sesión, fecha límite, dependencias, estado y fecha real de finalización. |
| Recordatorio | Objetivo, momento e identificador del sistema; se regenera completo en cada reprogramación. |
| Revisión del plan | Fecha, cambios propuestos y aceptación del usuario. |
| Evento local | Tipo, entidad y fecha; base de la exportación del piloto. |

Minimizar datos personales. No pedir matrículas ni nombres de alumnos para planificar. Enviar al agente únicamente la información necesaria y explicar ese envío. Mantener las reflexiones privadas y permitir borrar actividades y datos. Definir con la escuela las condiciones de participación del piloto, especialmente si incluye menores.

## 10. Pruebas y criterios de aceptación

| Caso | Resultado esperado |
|---|---|
| Ensayo con una semana disponible | Pasos editables, orden coherente y fechas dentro de la disponibilidad. |
| Calificar 40 trabajos | Lotes basados en tiempo por trabajo y sesiones disponibles. |
| «Otra actividad» ambigua | Preguntas pertinentes antes de cerrar el plan. |
| Actividad con plazo imposible | Conflicto visible; no presentar un calendario imposible como viable. |
| Completar o eliminar un objetivo | Progreso actualizado y avisos futuros cancelados. |
| Replanificar un atraso | Vista previa, aceptación, objetivos completados conservados y ausencia de avisos duplicados. |
| Sin conexión o fallo del agente | Datos preservados y alternativa manual o plantilla. |
| Permiso de notificaciones denegado | App utilizable y pendientes visibles. |
| Reinicio y cambio de zona horaria | Verificar consistencia de fechas y comportamiento documentado de avisos. |
| Exportar datos del piloto | Archivo JSON y CSV compartible, sin títulos ni descripciones salvo consentimiento. |

Antes del piloto: todos los flujos esenciales deben funcionar en dispositivos reales y no deben quedar errores que causen pérdida de datos, fechas finales modificadas sin consentimiento o duplicación sistemática de recordatorios.

## 11. Piloto escolar y evaluación

Propuesta: 5–10 estudiantes y 2–3 docentes voluntarios durante cinco días; ajustar al acceso real y requisitos de la escuela. Usar actividades reales de bajo riesgo y evitar recopilar contenido sensible.

Inicio: registrar cómo organizan hoy sus pendientes y elegir una actividad. Durante el piloto: observar creación del plan, cambios y obstáculos. Cierre: encuesta breve y conversación sobre claridad, esfuerzo y utilidad.

Al cierre, cada participante exporta sus datos desde Ajustes y los comparte con el equipo; sin esta exportación no hay forma de recuperar los datos, porque todo vive en el teléfono. Medir:

- Si pueden crear y aceptar un plan sin ayuda, y cuánto tardan.
- Cuántos objetivos propuestos necesitan editar, dividir o eliminar.
- Objetivos completados a tiempo sobre objetivos que vencieron durante la prueba.
- Diferencia entre la primera sesión programada y el primer avance registrado. Esto no equivale necesariamente al momento real en que comenzaron.
- Claridad del siguiente paso y utilidad percibida de recordatorios, en escala de 1 a 5.
- Errores del agente, conflictos de calendario y problemas de notificación.

Los resultados serán descriptivos y exploratorios. Registrar tamaño de muestra, fechas, abandonos y limitaciones; no atribuir causalidad a la app sin un diseño de evaluación adecuado.

## 12. Entregables finales y primer hito

Entregables: APK de prueba para Android; catálogo de plantillas; reglas del planificador y del agente; guía breve de uso; evidencia de pruebas; informe del piloto y presentación con problema, propuesta, demostración, resultados y siguientes pasos.

Primer hito: cerrar requisitos escolares y dispositivos, diseñar el flujo completo de un ensayo, otro de calificación y uno de «Otra actividad», y comprobar una notificación real. Con esos tres casos se valida la base antes de completar el catálogo.

Decisiones tomadas: nombre Doctor Focus; mascota ajolote con bata, lentes y libreta; identidad azul petróleo/turquesa y amarillo; app React Native/Expo con TypeScript, SQLite local con Drizzle, planificador determinista y agente en función serverless de Supabase. Solo Android; sin intención comercial; alcance simplificado de la versión 2.1.

Decisiones pendientes: fecha escolar, teléfonos Android del piloto, versiones del stack al inicializar, diseños finales y recursos, tiempo semanal, modelo/proveedor habilitado y tope de gasto, y condiciones de participación.


## 13. Backlog ejecutable

Todos los puntos siguientes están pendientes de implementación.

| ID | Trabajo | Prioridad | Depende de | Criterio de cierre |
|---|---|---|---|---|
| F01 | Estructura del repositorio, lockfile y scripts | P0 | — | Desarrollo, typecheck, lint y pruebas ejecutables. |
| F02 | SQLite con Drizzle, migraciones y repositorios | P0 | F01 | Reinicio sin perder planes; relaciones consistentes. |
| F03 | APK con EAS y prueba nativa de aviso | P0 | F01 | Evidencia en celular, incluidos permiso denegado y app cerrada. |
| D01 | Sistema visual y diseño de las 11 pantallas | P0 | — | Recorridos y errores visibles, coherencia entre perfiles. |
| D02 | Hoja de Doctor Focus y exports | P1 | D01 | Cinco poses, avatar e iconos, proporciones constantes. |
| P01 | Esquemas y 8 plantillas | P0 | F01 | Preguntas por tipo y objetivos verificables sin red. |
| P02 | Planificador y zonas horarias | P0 | P01 | No solapar; respetar dependencias y detectar falta de capacidad. |
| U01 | Onboarding, Hoy y actividades | P0 | F02, D01 | Crear y recuperar borrador, cambiar perfil sin perder actividades. |
| U02 | Vista previa y aceptación transaccional | P0 | P02, U01 | Solo aplicar revisión vigente y aceptada. |
| U03 | Hoja de objetivo y registro de avance | P0 | U02 | Completar, avance parcial y omisiones coherentes. |
| A01 | Función serverless con tokens y límite diario | P0 | F01 | Token revocable, límite durable; sin secretos en el bundle. |
| A02 | «Otra actividad» y «Dividir más» | P0 | A01, U02 | Preguntas acotadas y validación semántica; alternativa manual. |
| R01 | Replanificación y conservación de avances | P0 | U03, A02 | Comparación antes/después; fechas finales no cambian solas. |
| N01 | Reprogramación completa de avisos | P0 | F03, U02 | Silencio, agrupación y tope; sin duplicados; horizonte visible. |
| X01 | Exportación de datos del piloto | P0 | F02 | JSON y CSV compartibles, con eventos mínimos y alias anónimo. |
| M01 | Integrar poses y mensajes locales | P1 | D02, U03 | Personalidad consistente; reducción de movimiento. |
| Q01 | QA en Android real con Maestro | P0 | A02, R01, N01, X01 | Flujos críticos aprobados y limitaciones registradas. |
| E01 | Piloto e informe escolar | P0 | Q01 | Consentimientos aplicables, resultados y límites del estudio. |

P0 significa necesario para el flujo esencial; P1 completa la experiencia y deberá estar terminado para declarar finalizada la versión de seis semanas.

## 14. Aceptación de diseño y mascota

- Navegación Hoy / Actividades / Ajustes.
- Las 11 pantallas de TECH_SPEC.md implementadas.
- Perfil docente con ejemplos propios; nunca solo reemplazar la palabra estudiante.
- Fechas de entrega, límites de objetivos y sesiones diferenciadas.
- Avisos que respeten el formato de notificaciones de Android.
- Mascota: bienvenida, pensando, señalando, reorganizando y celebrando.
- No generar culpa ni castigar ausencias; avisos con acciones útiles.
- Textos legibles, controles accesibles, teclado y tamaños de letra ampliados.

## 15. Riesgos y recortes

| Riesgo | Respuesta de trabajo |
|---|---|
| Diseños de Claude difíciles de llevar a móvil | Adaptarlos a componentes nativos en la semana 1 y limitarse a las 11 pantallas. |
| Participantes con iPhone | Solo Android en el MVP; buscar participantes con Android o prestar teléfonos. |
| Agente costoso o proveedor no disponible | Límite diario por token y tope de gasto del proveedor; plantillas/manual y mock claramente marcado. |
| Usuario no abre durante más de siete días | Explicar cobertura local limitada; push queda en siguientes pasos. |
| IA devuelve un plan incoherente | Esquema + validación semántica + calendario determinista + aceptación. |
| Pérdida de datos del piloto | Exportar al cierre; recordar que desinstalar borra los datos. |
| Scope supera horas disponibles | Recortar plantillas como indica la sección 3, sin ocultar pendientes. |

## 16. Lista de entrega

- [ ] TECH_SPEC.md y WORK_PLAN.md incluidos en el repositorio de implementación.
- [ ] Diseño, recursos de mascota y guía de estilo disponibles.
- [ ] APK instalable y guía de acceso al piloto (incluye token por participante).
- [ ] Comandos y variables de entorno documentados, sin secretos.
- [ ] Pruebas de dominio/función y QA de recordatorios verificadas.
- [ ] Guía de uso con funcionamiento sin red, cobertura de avisos y exportación.
- [ ] Datos exportados del piloto, resultados y presentación escolar.
- [ ] Compatibilidad y pendientes descritos con precisión.

## 17. Siguientes pasos

Recortado en la versión 2.1 para mantener el proyecto simple; el detalle técnico está en TECH_SPEC.md sección 12.

- **iOS:** build, firma y QA.
- **Pantallas:** preferencias en onboarding, conflicto separado, detalle de objetivo propio, modo concentración y cierre, «Estoy bloqueado», celebración, pestaña Progreso y centro de avisos.
- **Plantillas:** exposición, lectura, trabajo en equipo, planeación de unidad, reportes/trámites y proyecto/evento escolar.
- **Recordatorios:** modos Tranquilo e Insistente, acciones nativas en la notificación, posponer, contenido genérico en pantalla bloqueada y push desde servidor.
- **Planificador:** reorganización global de todas las actividades.
- **Mascota:** poses concentrado, reloj y descansando.
- **Servicio:** invitaciones canjeables, idempotencia, reintentos y contabilidad de costo propia, solo si algún día se distribuye fuera del piloto.
