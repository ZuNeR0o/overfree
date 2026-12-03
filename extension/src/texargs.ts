// Utilidades de texto para navegación, hover y correcciones rápidas (sin vscode: se prueban en Node).

/** Corrección de un aviso de la revisión del proyecto a partir del texto que señala, o null. */
export function quickFix(marked: string): { title: string; text: string } | null {
  if (/^[a-z]+$/.test(marked)) return { title: `Cambiar por \\${marked}`, text: `\\${marked}` };
  const dd = /^\$\$([\s\S]*)\$\$$/.exec(marked);
  if (dd) return { title: "Cambiar $$ … $$ por \\[ … \\]", text: `\\[${dd[1]}\\]` };
  const q = /^"([^"\n]*)"$/.exec(marked);
  if (q) return { title: "Usar comillas de LaTeX ``…''", text: `\`\`${q[1]}''` };
  return null;
}

/** Fin (línea y columna desde 0) de un tramo de `length` caracteres que empieza en line/col de `text`. */
export function endOf(text: string, line: number, col: number, length: number) {
  const lines = text.split("\n");
  let l = line;
  let c = col + length;
  while (l < lines.length - 1 && c > lines[l].length) {
    c -= lines[l].length + 1;
    l++;
  }
  return { line: l, col: c };
}

/** Argumento de \cmd{a,b,c} bajo la columna `ch` de `line`: comando, clave y sus columnas. */
export function argAt(line: string, ch: number): { cmd: string; key: string; start: number; end: number } | null {
  for (const m of line.matchAll(/\\([A-Za-z]+)\*?\s*(?:\[[^\]]*\]\s*)*\{([^}]*)\}/g)) {
    const open = m.index! + m[0].length - m[2].length - 2; // posición de la «{» (el match acaba en «}»)
    if (ch <= open || ch > open + m[2].length + 1) continue;
    let start = open + 1;
    for (const part of m[2].split(",")) {
      const end = start + part.length;
      if (ch >= start && ch <= end) {
        const lead = part.length - part.trimStart().length;
        const key = part.trim();
        return key ? { cmd: m[1], key, start: start + lead, end: start + lead + key.length } : null;
      }
      start = end + 1;
    }
  }
  return null;
}

type Src = { path: string; text: string };

/** Primer \label{key} del proyecto: archivo y línea (desde 0). */
export function findLabel(texts: Src[], key: string) {
  for (const f of texts) {
    const lines = f.text.split("\n");
    const i = lines.findIndex((l) => l.replace(/(^|[^\\])%.*$/, "$1").includes(`\\label{${key}}`));
    if (i >= 0) return { path: f.path, line: i, lines };
  }
  return null;
}

/** Entrada @tipo{key, …} de los .bib: archivo, línea (desde 0) y campos principales. */
export function findBibEntry(bibs: Src[], key: string) {
  const esc = key.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  for (const f of bibs) {
    const m = new RegExp(`@(\\w+)\\s*\\{\\s*${esc}\\s*,([\\s\\S]*?)(?=\\n\\s*@|$)`).exec(f.text);
    if (!m) continue;
    const field = (name: string) =>
      new RegExp(`\\b${name}\\s*=\\s*[{"]?([^\\n]*?)[}"]?\\s*,?\\s*$`, "im").exec(m[2])?.[1].replace(/[{}]/g, "").trim() ?? "";
    return {
      path: f.path,
      line: f.text.slice(0, m.index).split("\n").length - 1,
      type: m[1].toLowerCase(),
      author: field("author"),
      title: field("title"),
      year: field("year"),
      venue: field("journal") || field("booktitle") || field("publisher"),
    };
  }
  return null;
}

// ---------- fórmulas ----------

const MATH_ENVS = "equation|align|gather|multline|flalign|alignat|eqnarray|math|displaymath";

/** Fórmula que contiene `offset` ($…$, \(…\), \[…\], $$…$$ o un entorno matemático), o null.
 *  `tex` es lo que se pasa al renderizador (los entornos van enteros). */
export function mathAt(text: string, offset: number): { tex: string; display: boolean; start: number; end: number } | null {
  // los comentarios se cambian por espacios para no mover las posiciones
  const t = text.replace(/(^|[^\\])(%.*)$/gm, (_, a: string, c: string) => a + " ".repeat(c.length));
  const env = new RegExp(`\\\\begin\\{(${MATH_ENVS})(\\*?)\\}[\\s\\S]*?\\\\end\\{\\1\\2\\}`, "g");
  for (const m of t.matchAll(env)) {
    if (offset >= m.index! && offset <= m.index! + m[0].length) {
      // equation/math/displaymath: el contenido; align y compañía se mantienen como entorno
      const inner = /^(equation|math|displaymath)$/.test(m[1]) ? m[0].replace(/^\\begin\{[^}]*\}|\\end\{[^}]*\}$/g, "") : m[0].replace(/\*?\}/, "*}").replace(/\*?\}$/, "*}");
      return { tex: inner.replace(/\\label\{[^}]*\}/g, "").trim(), display: true, start: m.index!, end: m.index! + m[0].length };
    }
  }
  // (?<!\\): «\\[1em]» (salto de línea) no abre una fórmula, ni «\$» un $…$
  const re = /(?<!\\)\$\$([\s\S]+?)\$\$|(?<!\\)\\\[([\s\S]+?)\\\]|(?<!\\)\\\(([\s\S]+?)\\\)|(?<!\\)\$((?:\\.|[^$\\])+?)\$/g;
  for (const m of t.matchAll(re)) {
    if (m.index! > offset) break;
    if (offset <= m.index! + m[0].length) {
      const tex = (m[1] ?? m[2] ?? m[3] ?? m[4]).trim();
      return tex ? { tex, display: m[4] === undefined && m[3] === undefined, start: m.index!, end: m.index! + m[0].length } : null;
    }
  }
  return null;
}

/** \newcommand, \renewcommand, \def y \DeclareMathOperator del texto, para el renderizador. */
export function mathMacros(source: string): string {
  const text = source.replace(/(^|[^\\])%.*$/gm, "$1");
  const out: string[] = [];
  for (const m of text.matchAll(/\\(?:re)?newcommand\*?\s*\{?\\[A-Za-z]+\}?(?:\[\d\])?(?:\[[^\]]*\])?\s*\{(?:[^{}]|\{(?:[^{}]|\{[^{}]*\})*\})*\}/g)) out.push(m[0].replace(/^\\(?:re)?newcommand\*?/, "\\newcommand")); // MathJax no admite la forma con *
  for (const m of text.matchAll(/\\DeclareMathOperator(\*?)\s*\{?(\\[A-Za-z]+)\}?\s*\{([^{}]*)\}/g))
    out.push(`\\newcommand{${m[2]}}{\\operatorname${m[1]}{${m[3]}}}`);
  return out.join("\n");
}

// ---------- etiquetas ----------

export const REF_CMDS = "ref|eqref|pageref|autoref|cref|Cref|vref|nameref|labelcref|cpageref";

/** Posiciones (desplazamientos) de `key` en \label{key} y en las referencias (\ref{key}, \cref{a,key}…). */
export function labelOccurrences(text: string, key: string): { start: number; end: number }[] {
  const out: { start: number; end: number }[] = [];
  const t = text.replace(/(^|[^\\])(%.*)$/gm, (_, a: string, c: string) => a + " ".repeat(c.length));
  for (const m of t.matchAll(new RegExp(`\\\\(label|${REF_CMDS})\\*?\\s*(?:\\[[^\\]]*\\]\\s*)?\\{([^}]*)\\}`, "g"))) {
    let off = m.index! + m[0].length - 1 - m[2].length;
    for (const part of m[2].split(",")) {
      const lead = part.length - part.trimStart().length;
      if (part.trim() === key) out.push({ start: off + lead, end: off + lead + key.length });
      off += part.length + 1;
    }
  }
  return out;
}

/** Original de una copia en conflicto de Drive/OneDrive («main (1).tex», «main [Conflict].tex»…), o null. */
export function conflictOriginal(name: string): string | null {
  const m = /^(.+?)(?: \(\d+\)| \[Conflict\]|-[^-]+-conflict(?:ed)?(?:-\d+)?| \([^)]*conflicted copy[^)]*\))(\.[A-Za-z]+)$/i.exec(name);
  return m ? m[1] + m[2] : null;
}
