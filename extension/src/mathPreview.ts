// Vista previa de fórmulas al pasar el ratón. El hover de VS Code solo admite Markdown con imágenes
// (sin CSS, así que KaTeX no sirve): MathJax genera un SVG que va como imagen data:.

import * as vscode from "vscode";
import { mathAt, mathMacros } from "./texargs";
import type { TexProject } from "./texproject";
import { projectTexts } from "./tools";

type Render = (tex: string, display: boolean) => string;
let render: Promise<Render> | null = null;

/** MathJax se carga en el primer hover (no retrasa la activación); una sola vez aunque lleguen dos. */
function renderer(): Promise<Render> {
  return (render ??= load());
}

// shortcut: un único documento MathJax, así que un \newcommand borrado sigue definido hasta recargar la ventana
async function load(): Promise<Render> {  const [{ mathjax }, { TeX }, { SVG }, { liteAdaptor }, { RegisterHTMLHandler }, { AllPackages }] = await Promise.all([
    import("mathjax-full/js/mathjax.js"),
    import("mathjax-full/js/input/tex.js"),
    import("mathjax-full/js/output/svg.js"),
    import("mathjax-full/js/adaptors/liteAdaptor.js"),
    import("mathjax-full/js/handlers/html.js"),
    import("mathjax-full/js/input/tex/AllPackages.js"),
  ]);
  const adaptor = liteAdaptor();
  RegisterHTMLHandler(adaptor);
  // bussproofs necesita el DOM del navegador; sin noerrors, un error se ve como mensaje y no como el código
  const packages = AllPackages.filter((p: string) => p !== "bussproofs" && p !== "noerrors");
  const doc = mathjax.document("", { InputJax: new TeX({ packages }), OutputJax: new SVG({ fontCache: "local" }) });
  return (tex, display) => adaptor.innerHTML(doc.convert(tex, { display }));
}

/** SVG de la fórmula como URI data:, con el color del tema. */
export async function mathSvg(tex: string, display: boolean, dark: boolean): Promise<string> {
  const svg = (await renderer())(tex, display).replace(/currentColor/g, dark ? "#e8e8e8" : "#1f1f1f");
  return `data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`;
}

export function registerMathHover(getProject: (doc: vscode.TextDocument) => Promise<TexProject | null>) {
  return vscode.languages.registerHoverProvider([{ language: "latex" }, { language: "tex" }], {
    async provideHover(doc, pos) {
      if (!vscode.workspace.getConfiguration("folio", doc.uri).get<boolean>("mathPreview", true)) return null;
      const text = doc.getText();
      const m = mathAt(text, doc.offsetAt(pos));
      if (!m) return null;
      // las macros del documento y del resto del proyecto (\newcommand en el preámbulo…)
      const project = await getProject(doc);
      const sources = project ? (await projectTexts(project, /\.(tex|sty)$/i)).map((f) => f.text) : [text];
      const macros = mathMacros(sources.join("\n"));
      const kind = vscode.window.activeColorTheme.kind;
      const dark = kind === vscode.ColorThemeKind.Dark || kind === vscode.ColorThemeKind.HighContrast;
      let uri: string;
      try {
        uri = await mathSvg(`${macros}\n${m.tex}`, m.display, dark);
      } catch {
        return null;
      }
      const md = new vscode.MarkdownString(`![fórmula](${uri})`);
      return new vscode.Hover(md, new vscode.Range(doc.positionAt(m.start), doc.positionAt(m.end)));
    },
  });
}
