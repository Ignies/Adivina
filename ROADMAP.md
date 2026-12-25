# MiniS 1.0 — Roadmap maestro
Fecha: 2026-12-25. Estado inicial: beta 22, aceptación pendiente. No se asignan notas sin evidencia.
## Puerta de calidad obligatoria
Cada paquete y cada juego se evalúa por separado. Todos los departamentos aplicables y la media ponderada deben ser estrictamente >8/10; objetivo 9. No redondear para aprobar. N/A justificado, redistribuir pesos. Sin P0/P1, CI verde, pruebas de dispositivo cuando corresponda. Una compilación verde no equivale a aceptación. Rehacer y reevaluar antes de cerrar. Las betas pueden desplegarse para pruebas, no se etiquetan 1.0 hasta aprobar.
| Departamento | Peso | Evidencia |
|---|---:|---|
| Dirección artística y recursos | 12% | capturas comparativas, sprites limpios, licencias |
| UI/UX | 12% | pruebas de tareas, navegación, tamaños y estados |
| Jugabilidad y funcionalidad | 18% | recorridos completos y regresiones |
| Contenido y progresión | 10% | cobertura, balance, revisión editorial |
| SFX, música y voz | 10% | escucha real, mezcla, transiciones y mute |
| VFX e iluminación | 8% | captura de movimiento, sincronización, fallback |
| Rendimiento y estabilidad | 10% | mediciones en dispositivos objetivo |
| Accesibilidad y localización | 8% | axe, contraste, ES/CA/EN, movimiento reducido |
| Arquitectura, seguridad y QA | 12% | tests, revisión, recuperación, amenazas |
## Paquetes de trabajo
Todos pendientes de aceptación; implementaciones parciales existentes deben auditarse.
| ID | Entrega | Criterio verificable |
|---|---|---|
| M00 | Auditoría y baseline | inventario de juegos, CI, recursos, bugs, capturas, scorecards por juego |
| M01 | Identidad MiniS y launcher | portada por juego, ajustes globales, navegación consistente, claro/oscuro, inicio rápido |
| M02 | Infraestructura y recursos | módulos, manifiestos con licencia y hash, importación verificada, caché offline, migraciones, pruebas de actualización |
| M03 | Motor 2D | WebGL con fallback, atlas, cámara, culling, animación direccional, luces y sombras, agua, viento, lluvia, partículas; medir FPS |
| M04 | Audio y VFX compartidos | muestras reales, ambientes en loop sin cortes, música por estado, mezcla, voz, VFX elementales, pausa y limpieza |
| M05 | Adivina | sensores calibrados, fallback táctil, rondas, equipos, reglas, combos, barajas, resultados, comentarista expresiva |
| M06 | Adivina Kids | contenido revisado por edad, 150 palabras por idioma mínimo, humor amable, accesibilidad, cooperación |
| M07 | Ahorcado | voz y teclado, reglas, pistas, dificultad, multijugador local, permisos y fallback |
| M08 | Caos | manos privadas, juez, rondas, barajas originales, filtro de contenido, balance y rematch |
| P01 | Pokey: arte | 400 criaturas originales limpias, transparencia, dirección revisada, recolor, personajes y tiles coherentes |
| P02 | Pokey: mundo | región 512x512, 24 localidades diferenciadas, rutas conectadas, interiores, cuevas, barcos, mapa, colisiones, NPC |
| P03 | Pokey: combate | turnos, IA, ataques, estados, críticos, cambio de criatura, objetos, captura, VFX/SFX, animaciones sin carreras |
| P04 | Pokey: progresión | XP individual, niveles, evoluciones, habilidades, equipo, enciclopedia, hábitats, economía, inventario |
| P05 | Pokey: aventura | historia original, misiones, entrenadores, desafíos regionales, jefes, final y posjuego |
| P06 | Pokey: persistencia | partidas múltiples, migraciones, export/import, recuperación, pruebas de corrupción |
| M09 | Backend multijugador | Bun/WebSocket propuesto, autenticación, salas, autoridad servidor, reconexión, rate limits, privacidad, despliegue separado |
| P07 | Pokey online | PvP, intercambio, exploración compartida, cooperación, pruebas de concurrencia y anti-cheat |
| M10 | Plataforma online | salas para juegos compatibles, perfiles, logros, clasificación, moderación y borrado de datos |
| M11 | Localización y contenido | ES/CA/EN completos, 1000 entradas alineadas Adivina como objetivo, revisión de textos y licencias |
| M12 | QA y rendimiento | Android/iOS reales, escritorio, offline, actualización, accesibilidad, memoria, batería, objetivo 60 FPS medido |
| M13 | Release 1.0 | todas las notas >8, sin P0/P1, CI verde, evidencias archivadas, notas de versión y rollback |
## Dependencias
M00 -> M01/M02 -> M03/M04 -> P01/P02 -> P03/P04 -> P05/P06 -> P07. M05-M08 pueden avanzar tras M02/M04. M09 precede P07/M10. M11/M12 preceden M13. No introducir backend obligatorio para juegos locales.
## Registro de evaluación
Por paquete: commit, fecha, alcance, nueve notas con evidencia, media ponderada, dispositivos, bugs, decisión PASS/REWORK/BLOCKED, siguiente acción. Sin evidencia = NE (no evaluado), nunca PASS.
## Primera acción
M00: verificar despliegue beta22, importaciones Kenney, VFX pendientes, rutas y dark mode, inventario de pruebas; establecer baseline real antes de M03. El roadmap anterior se conserva como referencia histórica.
