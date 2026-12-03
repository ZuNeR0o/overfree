// Proyectos en carpetas sincronizadas (Google Drive, OneDrive, Dropbox) usados en varios equipos:
// - .folio/lock.json dice qué equipo tiene el proyecto abierto (se renueva cada 2 min); si es otro
//   y está al día, se avisa: editar en los dos a la vez acaba en copias en conflicto.
// - Avisa de las copias en conflicto («main (1).tex») y permite compararlas con el original.

import { existsSync, readFileSync, unlinkSync } from "node:fs";
import * as fs from "node:fs/promises";
import { hostname } from "node:os";
import * as path from "node:path";
import * as vscode from "vscode";
import { conflictOriginal } from "./texargs";
import { listProjectFiles, type TexProject } from "./texproject";

const BEAT = 2 * 60 * 1000;
const STALE = 5 * 60 * 1000; // margen para lo que tarda Drive en sincronizar
const ME = hostname();

type Lock = { host: string; time: number };
const lockPath = (root: string) => path.join(root, ".folio", "lock.json");
const watched = new Map<string, NodeJS.Timeout | null>();
const warnedConflicts = new Set<string>();
const lastScan = new Map<string, number>();
// solo en carpetas sincronizadas o proyectos de Overfree: no dejar .folio/ en repositorios ajenos
const SYNCED = /google ?drive|mi unidad|my drive|onedrive|dropbox|icloud|nextcloud|mega/i;

function readLock(root: string): Lock | null {
  try {
    const l = JSON.parse(readFileSync(lockPath(root), "utf8"));
    return typeof l?.host === "string" && typeof l?.time === "number" ? l : null;
  } catch {
    return null;
  }
}

async function writeLock(root: string) {
  await fs.mkdir(path.dirname(lockPath(root)), { recursive: true });
  // un enlace simbólico plantado haría escribir en otro sitio
  if ((await fs.lstat(lockPath(root)).catch(() => null))?.isSymbolicLink()) throw new Error("lock.json es un enlace");
  await fs.writeFile(lockPath(root), JSON.stringify({ host: ME, time: Date.now() }));
}

/** Llamar al abrir un archivo del proyecto: avisa si otro equipo lo tiene abierto y busca conflictos. */
export async function watchProject(p: TexProject) {
  if (!vscode.workspace.getConfiguration("folio", vscode.Uri.file(p.root)).get<boolean>("sync.warnings", true)) return;
  if (!vscode.workspace.isTrusted) return;
  if (!watched.has(p.root) && (SYNCED.test(p.root) || existsSync(path.join(p.root, ".folio")))) {
    watched.set(p.root, null); // antes de cualquier await: dos llamadas seguidas no avisan dos veces
    const other = readLock(p.root);
    if (other && other.host !== ME && Date.now() - other.time < STALE) {
      const mins = Math.max(1, Math.round((Date.now() - other.time) / 60000));
      void vscode.window.showWarningMessage(
        `Overfree: «${path.basename(p.root)}» está abierto en el equipo ${other.host} (visto hace ${mins} min). ` +
          "Si lo editas aquí a la vez, la sincronización (Drive, OneDrive…) creará copias en conflicto. Ciérralo allí y espera a que termine de sincronizar.",
      );
    }
    try {
      await writeLock(p.root);
    } catch {
      return; // carpeta de solo lectura: sin aviso entre equipos
    }
    watched.set(
      p.root,
      setInterval(() => void writeLock(p.root).catch(() => undefined), BEAT),
    );
  }
  await checkConflicts(p);
}

export async function checkConflicts(p: TexProject) {
  // se llama al cambiar de editor y al escribir: como mucho una vez por minuto
  if (Date.now() - (lastScan.get(p.root) ?? 0) < 60_000) return;
  lastScan.set(p.root, Date.now());
  for (const rel of await listProjectFiles(p.root)) {
    const orig = conflictOriginal(path.posix.basename(rel));
    if (!orig || warnedConflicts.has(path.join(p.root, rel))) continue;
    const origRel = path.posix.join(path.posix.dirname(rel), orig);
    if (!existsSync(path.join(p.root, origRel))) continue;
    warnedConflicts.add(path.join(p.root, rel));
    void vscode.window
      .showWarningMessage(`Overfree: «${rel}» parece una copia en conflicto de «${origRel}» (dos equipos editaron a la vez).`, "Comparar")
      .then((c) => {
        if (c) void vscode.commands.executeCommand("vscode.diff", vscode.Uri.file(path.join(p.root, origRel)), vscode.Uri.file(path.join(p.root, rel)), `${origRel} ↔ ${rel}`);
      });
  }
}

/** Al cerrar: libera los bloqueos de este equipo (síncrono: deactivate no espera). */
export function releaseLocks() {
  for (const [root, timer] of watched) {
    if (timer) clearInterval(timer);
    if (readLock(root)?.host === ME) {
      try {
        unlinkSync(lockPath(root));
      } catch {
        // ya no está
      }
    }
  }
  watched.clear();
}
