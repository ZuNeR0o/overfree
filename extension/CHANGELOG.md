# Cambios

## 0.1.15

- **Vista previa de fórmulas** al pasar el ratón por `$…$`, `\(…\)`, `\[…\]`, `equation`, `align`… Usa los `\newcommand` y `\DeclareMathOperator` del proyecto. Ajuste `folio.mathPreview`.
- **F2 para renombrar una etiqueta**: cambia el `\label` y todas sus referencias (`\ref`, `\eqref`, `\cref{a,b}`…) en todos los archivos del proyecto.
- **Proyectos en Google Drive, OneDrive o Dropbox**: avisa si el proyecto está abierto en otro equipo (`.folio/lock.json`, renovado cada 2 minutos) y de las copias en conflicto (`main (1).tex`), con botón para compararlas. Ajuste `folio.sync.warnings`.
- **Exportar proyecto en ZIP** (botón *ZIP* en Herramientas): sin auxiliares, ocultos ni copias en conflicto, con el PDF. Listo para entregar o subir a Overleaf.

## 0.1.14

- **Actualización automática en Antigravity**: Antigravity rechaza las dos vías de instalación del editor («No Servers»). Ahora se instala con el CLI del propio editor (su ejecutable + `out/cli.js`, como `antigravity --install-extension`), sin depender de dónde esté la carpeta `bin`.

## 0.1.13

- **El PDF se guarda en la carpeta del proyecto** en cada compilación (`main.tex` → `main.pdf`). Antes solo quedaba en la carpeta de compilación.
- **Guardar PDF como…** (botón en Herramientas y comando): elige nombre y carpeta. Si lo guardas dentro del proyecto, ese archivo se actualiza en cada compilación (ajuste `folio.pdf.name`, que se guarda en `.vscode/settings.json` del proyecto y viaja con él por Drive).

## 0.1.12

- **La actualización automática falla en Antigravity con «No Servers»**: si el editor rechaza la instalación por la API, se prueba la acción *Install from VSIX* y, por último, el CLI del propio editor (`antigravity --install-extension`).

## 0.1.11

- **Herramientas y Esquema en el Explorador**, bajo los archivos del proyecto: subir imágenes o PDF, renombrar y crear carpetas sin cambiar de panel. Herramientas ocupa mucho menos (botones compactos).
- **Pegar una captura** (`Ctrl+V`) en un `.tex`: se guarda en `figuras/` y se inserta el `figure`. Soltar una imagen o PDF de fuera del proyecto (con `Mayús`) la copia también a `figuras/`.
- **Clic derecho en el Explorador → Insertar en el documento LaTeX**: una imagen como `figure`, un `.tex` como `\input`.
- Los **auxiliares de compilación** van a la caché local del usuario, fuera del proyecto: una carpeta en Google Drive u OneDrive ya no sincroniza cientos de temporales. *Overfree: Borrar archivos auxiliares* borra también el antiguo `.folio/build`.
- Si hay una versión nueva de la extensión, además del aviso aparece **«Overfree X» en la barra de estado**.
- Requiere VS Code 1.97 o posterior (Antigravity lo cumple).

## 0.1.10

- **Panel Herramientas** en la barra lateral de Overfree, como la barra de la app: compilar, ver PDF, ir al PDF, revisar, motor y Auto, formato de texto, listas, fórmulas, figura, tabla, tabla desde Excel, enlace y cita por DOI. Siempre visible, sin depender del ancho del editor.
- **Barra del editor ampliada**: Ir al PDF, estilo del párrafo, negrita, cursiva, fórmula, ecuación, listas, enlace, figura y tabla como botones; el resto en *Más formato LaTeX*.
- Las actualizaciones se buscan **al abrir el editor** (como mucho una vez por hora) en vez de una vez al día.

## 0.1.9

- **Ir a la definición** (`F12` / `Ctrl+Clic`): de `\ref` a su `\label` y de `\cite` a su entrada del `.bib`. `\input`, `\include`, `\includegraphics` y `\bibliography` son enlaces.
- **Al pasar el ratón**: datos de la cita, contexto del `\label` y miniatura de la imagen.
- **Correcciones rápidas** (`Ctrl+.`): `sin` → `\sin`, `$$…$$` → `\[…\]`, comillas rectas → ``` ``…'' ```. Los avisos marcan solo el texto afectado.
- **Esquema del proyecto** en la barra lateral de Overfree, siguiendo los `\input`/`\include`.

## 0.1.8

- **Se actualiza sola** desde GitHub Releases: una vez al día busca una versión nueva, pregunta, descarga el `.vsix` (solo de las releases de este repositorio), lo instala y ofrece recargar la ventana. Ajuste `folio.checkForUpdates` y comando *Overfree: Buscar actualizaciones de la extensión*.

## 0.1.7

- **Abrir proyecto…**: lista los proyectos de la app Overfree (y los de Documentos/Folio) y abre el elegido como carpeta; también «Abrir otra carpeta…». En la vista *Acciones* y en su barra.
- Los botones del editor (Compilar, Ver PDF, Formato LaTeX) desaparecían al hacer clic en el PDF: ahora dependen del archivo del editor, no del foco.
- Si el editor aún no conoce un ajuste nuevo tras actualizar el .vsix, se ofrece *Recargar ventana* en vez de un error.

## 0.1.6

- **Auto**: compilación automática al escribir (botón en la barra de estado o `folio.compileOnType`).
- **Motor en la barra de estado**, con clic para elegir Automático, pdfLaTeX, XeLaTeX o LuaLaTeX.
- **Formato** como en la app: botón *Formato LaTeX* en la barra del editor y en el menú contextual; `Ctrl+B` / `Ctrl+I` en LaTeX.
- **Autocompletado**: comandos, entornos, `\ref` con las etiquetas del proyecto, `\cite` con los `.bib`, archivos y paquetes.
- **Esquema** de secciones (vista Outline, migas de pan, `Ctrl+Shift+O`) y **conteo de palabras**.
- Ajuste de línea (`editor.wordWrap`) activado por defecto en LaTeX.

## 0.1.5

- El visor PDF se veía en blanco en Antigravity (y en VS Code anteriores a ~1.14x): pdf.js usaba funciones de JavaScript que su navegador no tiene. Ahora se usa la versión compatible de pdf.js.
- Si una página no se puede dibujar, el error se muestra en vez de dejar la página en blanco.

## 0.1.4

- Motor automático más listo: los documentos con babel `bidi=basic` u `onchar=` (p. ej. `\babelprovide[import, onchar=ids fonts]`), `luacode` o paquetes `lua*` se compilan con **LuaLaTeX**. Antes iban a XeLaTeX y fallaban.
- Los proyectos de la app Overfree con motor «Automático» (`"engine": "auto"` en `.folio/project.json`) detectan el motor en vez de usar pdfLaTeX.

## 0.1.3

- Folio pasa a llamarse **Overfree**, con logo nuevo (la «O» abierta y el cubículo 246). Los comandos y ajustes (`folio.*`) no cambian: tu configuración se conserva.

## 0.1.2

- Icono de Folio en la barra de actividad (como PlatformIO), con una vista *Acciones*: compilar, ver el PDF, SyncTeX, revisar, tablas, DOI, registro, limpiar y ajustes.

## 0.1.1

- SyncTeX: el doble clic en el PDF podía llevar al archivo equivocado (p. ej. al \input siguiente)
  cuando el párrafo terminaba justo antes de un \section o \input. Ahora manda el carácter pulsado.
- Barra del visor PDF: en paneles estrechos el número de página se partía en varias líneas y el buscador
  se cortaba.
- Pruebas de integración dentro de VS Code con TeX real (`npm run test:integration`).

## 0.1.0

Primera versión: compilación con el TeX del sistema (mismas pasadas que la app Folio, auxiliares en
`.folio/build`), errores traducidos en Problemas, visor PDF con SyncTeX en los dos sentidos, revisión
en vivo y del proyecto, tablas desde Excel/CSV, figuras al soltar imágenes y referencias por DOI.
