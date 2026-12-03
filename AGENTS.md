# Contexto del Proyecto: overfree

## Protocolo de Relevo Automático (Claude Code & Gemini / agy)
**REGLA OBLIGATORIA AL FINALIZAR CADA TAREA:** Actualiza la sección **Estado Actual** al final de `AGENTS.md` (máximo últimas 3 entradas) con fecha, modelo, archivos modificados y siguiente paso. Al iniciar un hilo nuevo, lee primero **Estado Actual**.

---

- **Reindexación de Codegraph:** Si creaste, eliminaste o moviste archivos o funciones, ejecuta `codegraph index` antes de cerrar la tarea.

## Estado Actual
- **[2026-11-29 · Opus 5.5]:** Extensión 0.1.12 (publicada): `update.ts` `installVsix()` — Antigravity rechaza `workbench.extensions.installExtension` con «No Servers»; alternativas: `workbench.extensions.command.installFromVSIX` y CLI (`editorCli()`: `<appRoot>/../../bin`, `--install-extension --force`). Prueba de integración del CLI. 17 + 23 OK. Siguiente: confirmar en Antigravity qué vía de instalación funciona.
- **[2026-12-02 · Opus 5.5]:** Extensión 0.1.13: tras compilar, el PDF se copia al proyecto (`pdfTarget()` en `extension.ts`: ajuste `folio.pdf.name` o `<principal>.pdf`; nunca fuera del proyecto). Comando `folio.savePdfAs` (diálogo; si es dentro del proyecto fija `folio.pdf.name`), botón «Guardar PDF…» en Herramientas. 17 + 24 OK. Siguiente: confirmar en Antigravity que el actualizador 0.1.12+ instala (CLI).
- **[2026-12-02 · Opus 5.5]:** Extensión 0.1.14 (sin publicar): en Antigravity fallan `installExtension` e `installFromVSIX` («No Servers») y `<appRoot>/../../bin` no existe en Windows. `editorCli()` ahora = `process.execPath` + `<appRoot>/out/cli.js` con `ELECTRON_RUN_AS_NODE=1` y sin `VSCODE_IPC_HOOK_CLI` (instalación independiente de la ventana). Probado: instala el .vsix en un `--extensions-dir` temporal. 17 + 24 OK.
