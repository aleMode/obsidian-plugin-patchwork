# Patchwork Boards: technical manual

How the plugin is built and how its parts fit together. The user-facing
side is [`docs/user-guide.md`](user-guide.md); the product rules, the data
model and the history of every decision are in [`SPEC.md`](../SPEC.md)
(cited here as "SPEC §n"); measured performance is in
[`docs/perf.md`](perf.md).

## 1. What it is

An Obsidian plugin (TypeScript, bundled with esbuild) with one custom view
for `.patchwork` files: a pan-and-zoom board of fixed-size pages whose
modules are live references to vault notes, PDFs and images, plus free
text, shapes and trackers. Exports go through Chromium's print engine and
`@cantoo/pdf-lib`.

- **Plugin id** `patchwork-boards` (the id `patchwork` belongs to another
  plugin in the community directory). The file extension stays
  `patchwork`, and so do the view types (`patchwork-board`,
  `patchwork-inspector`, `patchwork-outline`).
- **Desktop only** (`isDesktopOnly: true`): PDF export calls
  `webContents.printToPDF` through `@electron/remote`, the plugin's only
  Electron use, isolated in `src/export/printAdapter.ts`.
- **Minimum Obsidian 1.6.7:** the newest API it relies on is
  `FileManager.trashFile` (1.6.6), and 1.6.7 is the oldest version tested
  (`docs/open-questions.md` Q12). Newer APIs (the 1.13 declarative settings)
  are used only as optional overrides, with the old path kept.
- **One runtime dependency:** `@cantoo/pdf-lib` (MIT), justified by spike S8
  (Chromium cannot place vector PDF content, bookmarks or page labels).
  Its licence and its dependencies' are appended to `main.js` at build time.

## 2. Repository layout

```
manifest.json, versions.json   the plugin manifest and version map
package.json                   scripts, dev dependencies, @cantoo/pdf-lib
esbuild.config.mjs             src/main.ts → main.js; PW_DEV; licence notices; dev-vault copy
eslint.config.mts              eslint-plugin-obsidianmd's recommended rules
vitest.config.ts               tests/; `obsidian` aliased to tests/fakes/obsidian.ts
styles.css                     all CSS, every selector under `pw-`
src/                           the plugin (§4)
tests/                         Vitest unit tests, mirroring src/, and their fakes
scripts/e2e/                   end-to-end suites run inside a real Obsidian (§7)
scripts/perf/                  performance probes (results in docs/perf.md)
scripts/launchObsidian.*       a dev Obsidian on test-vault/ with CDP on port 9222
scripts/makeFixtures.mjs       regenerates the binary fixtures in test-vault/
test-vault/                    the development vault (committed fixtures only)
docs/                          user guide, this manual, and the working records
SPEC.md                        product and technical spec, data model, changelog
```

## 3. Build, test, develop

Node 24 (CI runs Ubuntu and Windows).

| Command | What it does |
|---|---|
| `npm install` | dependencies |
| `npm run dev` | watch build into `test-vault/.obsidian/plugins/patchwork-boards/`, with `PW_DEV` on |
| `npm run build` | type-check, then the production `main.js` at the repository root |
| `npm test` | Vitest |
| `npm run lint` | ESLint with Obsidian's plugin rules |
| `npm run check` | build, lint, test: what CI runs and every change must pass |
| `npm run e2e` | the end-to-end suites against a running dev Obsidian (§7) |
| `npm run fixtures` | regenerate `test-vault/Images/Map.png` and `test-vault/PDFs/Sample rulebook.pdf` |

`PW_DEV` (esbuild `define`, declared in `src/buildFlags.d.ts`) is true in
development builds only. Development tools live in `src/dev/` and are
reached only from `if (PW_DEV)`, so a production build drops them: today
the "Generate stress-test board" command and `plugin.createStressBoard`,
which `scripts/perf/` calls.

## 4. Architecture

```
model  ←  store  ←  view / modules / sources / render / export / ui
```

| Folder | What it holds |
|---|---|
| `src/model/` | PURE, no Obsidian or DOM import, unit-tested: the schema (`schema.ts`), defaults and presets, `migrate`, `validate`, `serialize`; units, geometry, snapping, guides, align, arrange; ordering and numbering, masters, the table of contents; tiling, sheet plans and export plans; shapes, trackers, tints and contrast; linked-frame text flow (`flow`, `textBlocks`); links and subpaths, tasks, freshness of frozen notes; the canvas export; a streaming PNG writer (`png.ts`); stress boards. |
| `src/store/` | `BoardStore`: immutable snapshots, undo and redo (200 steps, structural sharing), drag coalescing. `pageOps`: the edits. `saveGuard`: the external-change decision (§5). |
| `src/view/` | `PatchworkView` (a `TextFileView`: file I/O, read-only, conflicts), `BoardViewport` (camera, input, selection, toolbar, rendering of pages), `camera`, `boardMenus`, `boardContent` (adding and dropping content, freeze, crops), `boardClipboard`, `boardExport`, `ContextBar`, `PropertiesPopover` / `PropertiesForm`, the outline (`OutlinePanel`, `OutlineRenderer`, `OutlineView`), `InspectorView`, `InlineEdit` (editing in place), `liveContent` (Use mode), `paperScope` (the light paper look, SPEC §5.5), `furniture` (numbers, headers, footers), `shield` (keeps board gestures out of module content), `errorView`. |
| `src/modules/` | `ModuleHost` (mounts content for visible pages only, unmounts the rest, re-renders on source changes) and one renderer per type: note, PDF, image, ToC, shape, tracker; `flowLayout` (linked frames), `overflow`, `style`. |
| `src/sources/` | `markdownSource` (file, subpath, lines), `noteSlice`, `pdfSource` (shared documents with reference counts, render slots, outline, text search), `linkTracker` (follows renames), `dropLinks`, `fileKinds`, `cssClasses`. |
| `src/render/` | `bitmapCache` (LRU of PDF renders under the memory budget), `lru`, `thumbnails` (zoomed-out previews, 32 MB). |
| `src/export/` | `printAdapter` (Electron, isolated), `printHost` (the offscreen print host and its settle step), `assemble` (the pdf-lib stage), `exportPdf` (orchestration), `exportPng`, `problems` (what did not settle). |
| `src/ui/` | Modals: `CropModal`, `ExportModal`, `ExportProblemsModal`, `PatchworkSettingsModal`, `ShortcutsModal`, `StressBoardModal` (dev), pickers, prompts, `formHelpers`. |
| `src/dev/` | Development-only tools (§3). |
| `src/main.ts` | The plugin: view and extension registration, commands, the ribbon, the file-menu entry, caches, settings. |
| `src/settings.ts` | Plugin settings (PDF render cache, overflow marker, panel state), with the 1.13 declarative definitions and the classic tab. |

Known gaps against SPEC, kept as issues rather than done: `export/` imports
three helpers from `view/` (`paperScope`, `furniture`, `moduleTitle`); PDF
renders wait in a FIFO with a generation check, not the priority queue of
SPEC §8.5 (mounting is ordered, visible pages first); `PropertiesForm` and
`ContextBar` describe each module type separately (`docs/review-2026-11.md`
§4).

### Data flow

1. Opening a `.patchwork` file opens `PatchworkView`. `setViewData` parses,
   migrates and validates (`model/`); an unreadable file shows `errorView`
   and is never written.
2. `BoardViewport` renders pages from the store's snapshot; `ModuleHost`
   mounts module content for visible pages, most important first, a few
   milliseconds per frame.
3. An edit goes through `BoardStore.update` with a `pageOps` function: a new
   snapshot, an undo step (a drag is one), a re-render, and a debounced save.
4. A vault change re-renders only the modules whose **dependency set**
   (the source file plus everything it embeds, transitively, from the
   metadata cache) contains the changed file. PDFs drop their cached
   document and bitmaps.

## 5. Files and saving

- **The file** is JSON (SPEC §6): `board` (settings, numbering, header and
  footer, export choices, mode), `pages` (position and size in mm, modules),
  `views`. Positions and sizes are millimetres. Unknown keys are kept and
  written back (`migrate` / `serialize`).
- **Saving** goes through `TextFileView.requestSave()`, wrapped by the
  external-change check: before writing, the view reads the file; if it
  changed since it was loaded (a sync, another device), `saveGuard` decides,
  and the local version is saved as `Name (conflict YYYY-MM-DD HHMM).patchwork`
  instead of overwriting.
- **A newer `version`** opens read-only (`validate`), and so does a file
  that fails validation.
- **The mode** (`board.mode`) is saved outside the undo history.
- **Plugin settings** are in `.obsidian/plugins/patchwork-boards/data.json`.

## 6. Export pipeline

Two stages (SPEC §9.1):

1. **HTML (Chromium).** `printHost` builds an offscreen
   `div.pw-print-host.print` with one sheet per page at its native size
   (CSS named pages), renders the modules (notes through the Markdown
   renderer in the light paper scope; raster PDF regions as canvases at the
   export DPI; vector PDF regions left empty), waits for everything to
   settle (render promises, fonts, image decode, a 300 ms quiet period, 10 s
   timeout), and prints with `printToPDF` (`printAdapter`).
2. **Assembly (`@cantoo/pdf-lib`).** `assemble` draws each vector PDF region
   as a clipped embedded page, builds the output sheets (native, fixed
   sheets with scaling, tiles, booklets), adds bleed, crop marks, TrimBox and
   BleedBox, bookmarks, `/PageLabels`, ToC link annotations and metadata.

A PDF region is vector unless something is stacked above it where it
paints, it is inverted, ink saver is on, or the quality is *Smallest file*.
PNG export renders the final PDF with PDF.js, sheet by sheet, in strips of
tiles under the 8192 px canvas cap, streamed into one PNG per sheet
(`model/png.ts`) with the DPI recorded. Every export canvas is probed (one
pixel drawn and read back), because Chromium fails silently past its limits
(spike S4). `.canvas` export is `model/canvasExport.ts`.

## 7. Tests

- **Unit tests** (`tests/`, Vitest, Node): the model in depth, the store,
  sources, render caches and parts of the view. `tests/fakes/obsidian.ts`
  stands in for the `obsidian` module.
- **`tests/publishRules.test.ts`** holds the community directory's rules:
  the id (unique, `patchwork-boards`), name, description, desktop-only,
  Electron only in the print adapter, versions in step, the MIT licence,
  the README's privacy section and image, links that work on the listing,
  command ids and no default hotkeys.
- **End-to-end** (`scripts/e2e/`, 37 suites): start a dev Obsidian
  with `scripts/launchObsidian.ps1` (Windows) or `.sh` (isolated profile,
  remote debugging on port 9222), then `npm run e2e`. The runner reloads the
  plugin, resizes the window to 1920 × 1040, and runs each suite in the app
  (`.js`) or with real input events (`.mjs`). Not run in CI.
- **Performance** (`scripts/perf/`): pan, open and export probes on a stress
  board; results and history in `docs/perf.md`.
- **Manual QA:** `docs/qa.md`.

## 8. Releasing

1. Move *Unreleased* in `CHANGELOG.md` under the new version; commit.
2. `npm version <x.y.z>` updates `package.json`, `manifest.json` and
   `versions.json` and tags without a `v` (`.npmrc`).
3. `git push --follow-tags`. The release workflow runs `npm run check`, attests `main.js`,
   `manifest.json` and `styles.css` (build provenance) and drafts a GitHub
   release with them.
4. Install the three files into a fresh vault, try it, then publish the
   draft. The directory installs from the release whose tag equals the
   manifest's `version`.
5. The community directory (community.obsidian.md) reviews every new release
   automatically, against its developer policies and
   `eslint-plugin-obsidianmd`; a failing review is fixed with a new release.
