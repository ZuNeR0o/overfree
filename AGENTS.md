# Contexto del Proyecto: overfree

## Protocolo de Relevo Automático (Claude Code & Gemini / agy)
**REGLA OBLIGATORIA AL FINALIZAR CADA TAREA:** Actualiza la sección **Estado Actual** al final de `AGENTS.md` (máximo últimas 3 entradas) con fecha, modelo, archivos modificados y siguiente paso. Al iniciar un hilo nuevo, lee primero **Estado Actual**.

---

- **Reindexación de Codegraph:** Si creaste, eliminaste o moviste archivos o funciones, ejecuta `codegraph index` antes de cerrar la tarea.

## Estado Actual
- **[2026-11-27 · Opus 5.5]:** Extensión (bloque propuesto por Gemini): `extension/src/navigation.ts` (F12 en \ref/\cite, DocumentLinks en \input/\includegraphics, hover cita/ref/imagen, vista `folio.outline` multiarchivo), `extension/src/texargs.ts` (puro, con prueba), `quickFixProvider` en `diagnostics.ts`. `Problem` admite `col`/`length` y `src/checks.ts` los da para sin/$$/comillas (rango exacto). 17 unitarias + 20 integración OK. **Publicada extension-v0.1.9.**
- **[2026-11-27 · Opus 5.5]:** Extensión 0.1.10: panel webview `folio.tools` (`extension/src/toolsView.ts`, comandos en lista blanca), botones de formato en `editor/title`, actualizaciones al abrir (`MIN_GAP` 1 h). Nuevo `scripts/release-extension.sh` (publica y borra las releases `extension-v*` anteriores; conserva etiquetas). Releases compactadas: solo quedan la última de la app y la de la extensión. Captura en `extension/media/captura-interfaz.png` (README).
- **[2026-11-29 · Opus 5.5]:** Extensión 0.1.11: `folio.tools`/`folio.outline` en el contenedor `explorer`; Herramientas compacto. `tools.ts`: pegar imagen (DocumentPasteEditProvider, `yieldTo` Text) y soltar imagen externa → copia a `figuras/` (`figureTarget`) con `WorkspaceEdit.createFile`; comando `folio.insertFile` (explorer/context). `compile.ts` `buildDir()`: auxiliares en caché del usuario (LOCALAPPDATA/XDG/~/.cache), fallback `.folio/build` si la ruta no es ASCII. `update.ts`: aviso también en la barra de estado. engines ^1.97. 17 unitarias + 22 integración OK.
