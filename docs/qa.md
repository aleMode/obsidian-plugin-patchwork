# Manual QA

Checks that need a human (a real printer, a real PDF viewer, eyes on the screen). Automated checks run through `npm run e2e` (`scripts/e2e/`, against a dev Obsidian started with `scripts/launchObsidian.ps1` or `.sh`); this list is what they can't cover.

**Before a release:** run `npm run check` and `npm run e2e`, then the open boxes below and the walkthrough at the end, in a dev Obsidian on `test-vault/` with the production build (`npm run build`, copy `main.js`, `manifest.json`, `styles.css` into `test-vault/.obsidian/plugins/patchwork-boards/`). Tick a box with the date and what you saw; a failure becomes a GitHub issue, or a fix with a test.

## Carried over from spikes

- [ ] **Printed scale.** Print `.dev/spike-output/s8-vector.pdf` page 1 at 100% / actual size. The beige Goblin box must measure 95 × 84 mm. (2026-10-19: checked on screen against A4 width only; looked right. No printer available.)
- [x] Vector PDF crops are sharper than 200 dpi raster at high zoom (2026-10-19).
- [x] Text in vector crops is selectable (2026-10-19).
- [x] Hidden text outside a crop is found by search, as expected (2026-10-19).
- [x] Bookmarks and page labels ("i", "7") show in the viewer (2026-10-19).
- [ ] Tiles: view `s8-tiles.pdf` as a contact sheet (or print) and confirm the frame lines up across all 15 sheets. (2026-10-19: only two pages visible at a time; looked fine.)

## M0

Automated (`npm run e2e`, all passing 2026-10-19): file view and save guard (18 checks), board input (15), modules (21), export (19). The M0 acceptance criterion is covered by `scripts/e2e/export.js` ("note text is vector", "vector PDF crop keeps its text", page sizes, pixel positions).

Manual:
- [x] Create a board with "New board", add an A4 page, a note section and a PDF crop via the toolbar, move them, export. Open the PDF in two viewers; select text in the note and in the crop.
- [x] Light and dark app themes: paper stays light in both, on screen and in the export.
- [x] A community theme (e.g. Minimal) with dark mode: paper still light.
- [ ] 2× display scaling (not available on the dev machine): PDF crops sharp, labels readable.
- [x] Zoom from 2% to 800% with Ctrl+wheel and a trackpad pinch; modules switch to outlines below 25%.
- [x] Edit a source note while its board is open: the module updates.
- [x] Edit the board file in a text editor while the board has unsaved changes: a conflict copy appears and the dialog offers "Use my version". (2026-10-20: not reproducible by hand, since unsaved changes only exist for ~2 s before autosave; an outside edit after that reloads cleanly, which is what was observed. The conflict path is covered by `scripts/e2e/fileView.js`.)
- [ ] Printed scale: print an exported A4 page at 100%; a 90 mm wide module measures 90 mm. (Deprioritized: no printer; on-screen checks matched.)

## Use mode (2026-10-20)

Automated: `scripts/e2e/usemode.mjs` (19 checks: switch, remembered mode, no undo step, hidden chrome, app theme, pan instead of move, no selection, links to a reused side pane, note and text-box checkboxes, frozen refuses, tints). Stress board in Use mode pans like Arrange (whole board p50 16.6 ms).

Manual:
- [ ] Light and dark themes, and a community theme: faint panels and tinted cards readable in each.
- [ ] Ctrl/Cmd-hover on a link shows the page preview.
- [x] Dataview, Tasks, Buttons, Meta Bind, Bases blocks in a note module respond in Use mode. 2026-10-20, real mouse input over CDP, fixture `Dashboard/Plugin blocks.patchwork` (Dataview 0.5.70, Tasks 8.6.0, Buttons 0.9.13, Meta Bind 1.5.1, Bases core):
  - Dataview: task checkbox ticks the source note; list links open to the side.
  - Tasks: query checkbox completes the task (with its ✅ date); the filter field takes typing (Space types, doesn't pan).
  - Buttons: a command button runs its command.
  - Meta Bind: the toggle writes its frontmatter field; a command button runs.
  - Bases: the table renders; its links (spans, with Bases' own handler) now open to the side instead of replacing the dashboard.
  - With Tasks loaded, Patchwork's own checkbox write-back still changes exactly one character (usemode.mjs 19/19).
- [ ] A PDF export of a patchwork with tinted modules: light tints, coloured edges.

## PDF embeds in notes (2026-10-20, Q9)

Automated: `scripts/e2e/pdfembed.js` (8 checks: no Obsidian viewer, page drawn at its shape, text after it laid out, sharper after zooming in, vector at best quality in the right place, picture at small quality).

Manual:
- [ ] A note with `![[some.pdf#page=N]]` in a note module: the note's text shows, the page appears where the embed is, crisp a moment after zooming in (redrawn when the zoom settles, like PDF modules).
- [ ] Export at best quality: the embedded page is sharp and its text selectable in a PDF viewer; at small quality it is a picture.

## Editing frames in place, editor padding, Delete key (2026-10-21)

Automated: `scripts/e2e/inline.mjs` (frame editors open on exactly the part the frame shows, splice back into the head text box and the head note file, Enter and double-click trigger it, one undo step, editor padding); Delete on a selection is in `select.mjs` and `board.mjs`.

Manual:
- [ ] Second frame of a long note: double-click it, change a word, Escape. Only that word changes in the note file; the first frame is unchanged.
- [ ] A frame left empty (text all fits in the first) opens an empty editor; typing adds a paragraph at the end of the note.
- [ ] The text area has a hairline of room from the module border, also on a module with a thick border.
- [ ] Select a module by clicking it, press Delete (Canc) and Backspace: it goes, Ctrl+Z brings it back. Typing in the editor does not delete modules.

## Small text on screen (2026-10-21)

Automated: `scripts/e2e/legibility.js` (no change at 100 %, hairline stroke and a lighter colour on dark paper and a darker one on light paper at 60 %, full strength at 40 %, wrapping unchanged, a module's own text colour kept, nothing outside the board layer touched).

Manual:
- [ ] A dark-paper board (app theme) at 60 %: body text looks about as solid as at 115 %; headings and bullets too; no halo, nothing looks bold.
- [ ] Same on the white paper: text is dark and solid, not grey.
- [ ] A module with a text colour or a light tint keeps its colour (darker or lighter in the direction it already leans, never washed out).
- [ ] Zoom 100 % → 60 % → 100 %: text changes smoothly once the zoom settles, and is identical to before at 100 %.
- [ ] Export to PDF and PNG: text looks exactly as before (no stroke, no brightening).
- [ ] 2× display scaling (not available on the dev machine): the effect is subtler, text is not too heavy.

## Zoom controls (2026-10-21)

Automated: `scripts/e2e/zoomSteps.js` (stops from and between stops, limits, label resets to 100 % about the centre, a notch is 10 %, a fast notch is still 10 %, a small delta is proportional); `board.mjs` (Ctrl+wheel around the cursor).

Manual:
- [ ] Ctrl + mouse wheel: one notch changes the zoom by about 10 %, in both directions, around the cursor. A trackpad pinch still feels smooth and not slower than before.
- [ ] + and -: from 100 % you get 125, 150, 200...; from a zoom the wheel left you on (say 67 %) the next stop (75 %, or 50 % with -). Nothing happens past 800 % or below 2 %.
- [ ] Click the zoom label: exactly 100 % (A4 page about 794 px wide), centred on what was in the middle of the view. It has a hover state and the tooltip "Reset to 100%"; the toolbar does not shift as the number changes.
- [ ] Use mode: the toolbar hides +/- and the label as before; Ctrl+wheel still zooms by 10 %.

## Shapes (2026-10-26)

Automated: `tests/model/shapes.test.ts` (geometry, heads, dashes, drag helpers, file format), `scripts/e2e/shapes.mjs` (real mouse: draw by dragging, Shift circle, Shift-horizontal arrow, click to place, one undo step per drawing, hit-testing of unfilled/filled/diagonal shapes, endpoint handles, Escape, context bar).

Manual:
- [ ] Shape menu → each of the five items arms the tool; drawing works on any page, also over an existing note or PDF; nothing happens if you press on empty board (the tool stays armed).
- [ ] Drawing from bottom-right to top-left gives the same shape; the shape stays inside the page.
- [ ] Zoomed out to 25 %: shapes are still there (drawn small, not boxes); zoomed in to 400 %: lines and outlines stay sharp, and a hairline stays easy to grab.
- [ ] A rectangle over a PDF crop with no fill: you can still click, drag and crop the PDF through it; with a fill, the shape takes the clicks.
- [ ] A long diagonal arrow across text: only the line itself is grabbable.
- [ ] Dashed and dotted outlines look right on an ellipse, a rounded rectangle and a line; dots are round.
- [ ] Arrow heads: end, start, both; open arrow; dot. A very short arrow still shows its head. A thick arrow (Heavy) has a proportionally larger head.
- [ ] Change the kind in ⋯: rectangle → line gives a diagonal; line → ellipse keeps colour and size.
- [ ] Duplicate (Ctrl+D), nudge with arrows, align and distribute shapes with other modules; lock one and try to drag it.
- [ ] Use mode: shapes are drawn but inert; a drag over them still pans.
- [ ] Export PDF: shapes are vector (zoom in a viewer), colours match, opacity respected. PNG likewise. Dark app theme: shapes keep their paper colours.
- [ ] A shape on a master page shows on every page that uses it and cannot be selected there.
- [ ] Open a patchwork written by this version in an older one (if you have one): the shapes show as "Unknown module type" and are kept when saved.


## Review follow-ups (2026-11-14)

Popout windows are supported from v0.18 (review Q5). Automated checks ran over CDP in the main window only.

- [ ] **Popout:** drag a patchwork tab into its own window. Paper is light with dark text; switching the app theme keeps it right in both windows.
- [ ] **Popout export:** export from the popout and from the main window; the two PDFs are the same.
- [ ] **Popout crop editor and dialogs** open in the popout, not behind it in the main window.
- [ ] **Master pages:** try to add *Next frame* on a master, drag a linked frame onto a master, and mark a page holding a frame as master. Each is refused with a notice.
- [ ] **Use mode undo:** in Arrange move something, switch to Use, tick a checkbox, press Ctrl+Z twice. Only the tick is undone. Back in Arrange, Ctrl+Z undoes the move.
- [ ] **Several PDFs dropped:** drop two PDFs from the file explorer onto a page. Their crop editors open one after another ("1 of 2", "2 of 2").
- [ ] **Undo after a new note:** add a note from the picker; it fits its text. One Ctrl+Z removes it (the fit is not a separate step).
- [ ] **Copy and paste:** copy two items, paste on another page and into another patchwork; paste text copied from a browser (text box) and a screenshot (image saved under the attachment folder).
- [ ] **Context bar:** select an item; the bar is open. Move the pointer away; it folds into the pill. Drag the item; the bar hides and comes back after the drop.
- [ ] **Crop editor on a real rulebook:** jump to page 187 with the page field, zoom to 300 %, double-click a paragraph and a table.
- [ ] **Settings search (Obsidian 1.13+):** type "render cache" in Obsidian's settings search; Patchwork's setting is found.

## Walkthrough (every feature, in the order that gives the most signal)

Folded in from the testing guide written during development (2026-10-20 to 2026-11-10). Each feature is covered by the e2e suites too, so this is for feel, visuals and anything a script can't judge.

### Test list (since the interface pass)

Tick these off; details for each are in the sections below.

**Export (the bug you found)**
- [x] Your `Untitled patchwork`: export again. The note shows its own text (sharp, selectable), not the PDF page.
  - [x] works, but the text of the embedded psf that should be cut is still visible. not a huge issue, blur is gone and the .md text is selectable
    - Looked at: what the box cuts off is not drawn, but the cut-off text stays in the file as hidden, selectable text (same as a cropped PDF module; removing it would need rewriting the PDF's content). Confirmed: you only saw it when selecting, so it stays as is.
- [x] A note module showing just the `## PDF embed` section of `Spells/Spell list.md`: the page appears in the note on the board, sharpens a moment after zooming in, and exports sharp with selectable text (best quality) or as a picture (small quality).

**Use mode**
- [x] `Dashboard/Dashboard.patchwork` opens in Use: no rulers, grid, labels or handles; faint panels; coloured cards. Try light and dark themes.
- [x] Arrange | Use switch: reopen the file, it keeps the mode; Ctrl+Z doesn't switch back.
- [x] Nothing moves: drags on text select text, drags elsewhere pan; right-click, double-click, Delete, arrows do nothing.
- [x] Links open in one side pane, reused by the next link; Ctrl/Cmd-click opens a new tab; Ctrl/Cmd-hover previews.
- [x] Checkboxes: note tasks tick in `Dashboard/Session.md`; text-box tasks tick and undo; a frozen note refuses.
- [x] Colours: palette on the context bar (Arrange) and Style tab → Colour / Custom colour; tinted cards in a PDF export.
- [x] Plugins (enable Dataview, Tasks, Buttons, Meta Bind; Bases in core plugins): `Dashboard/Plugin blocks.patchwork`, every block responds; Bases links open to the side.
- [x] Embedded PDF pages looked soft in the editor at normal zoom: now drawn at twice the pixels on the board (3.5× the edge sharpness by pixel measure). Check by eye at 100 % and at a fitted zoom.
- [x] Softness on the board at normal zoom (e.g. 94 %): PDF regions are now drawn at 1.5× the pixels (they were ~1:1, and up to 16 % under what the zoom needed), and the board layer sits on whole device pixels. Check PDF modules and note text at 94 %, 100 % and a fitted zoom. Notes' own text was already sharp.
  - Headings stay slightly soft at any zoom but 100 %: the board scales one layout instead of laying text out at each zoom (Q19, accepted).
- [x] The dashboard looked slightly blurry: Chromium kept the board layer's first raster scale and stretched it. Fixed: the layer is re-rasterised when zoom settles (text 60 % sharper by pixel measure). Check by eye on `Dashboard/Dashboard.patchwork`, then zoom in and out.

**Smaller changes**
- [x] Opening a patchwork always fits it to the view (it sometimes opened at 2 % zoom).
- [x] Words: "Freeze text", "Warn if this PDF changes", "Text frame" in menus, the bar and the properties.
- [x] 16:9 slide pages show "16:9 slide" as their size, not "Custom".
- [x] Ruler numbers use the interface font (small, crisp).
- [x] Properties popover open while dragging an item: smooth, values update.
- [x] Editing a text box in place: the formatting bar follows the box when you pan or zoom (Ctrl+wheel).
- [x] PNG export of several pages writes every image (now written one at a time).
- [x] Close every patchwork, wait a minute: Obsidian's memory drops (render cache freed); reopening re-renders.

### Use mode (a patchwork as a dashboard)

Plan and decisions: `docs/use-mode-plan.md`. Open `Dashboard/Dashboard.patchwork` in the test vault: it opens in Use mode.

- **Switch:** the **Arrange | Use** switch at the left of the toolbar, or the command *Switch between arrange and use*. Close and reopen the file: it comes back in the mode you left it in. Ctrl+Z after switching doesn't switch back.
- **Look:** no rulers, grid, page labels or handles; pages are faint panels in your theme (try light and dark); the toolbar is just the switch, zoom to fit and View (minimap still toggles there). Master pages are hidden.
- **Nothing moves:** drag on a module's text (selects text), on the page's background or empty board (pans). Right-click, double-click, Delete and arrow keys do nothing.
- **Links:** click [[Goblin]] in *Prep*: it opens in a pane to the side. Click Fireball in *Party*: the same side pane switches to it. Ctrl/Cmd-click opens a new tab; Ctrl/Cmd-hover shows the page preview.
- **Checkboxes:** tick "Prepare the ambush map": open `Dashboard/Session.md`, the line is ticked. Untick it. Tick a task in *Table notes* (a text box): Ctrl+Z unticks it. Tick twice very fast: the second may say the note changed (the module re-renders first); that is the safety check.
- **Colours:** in Arrange, select a module → the palette button on the context bar: Red … Purple, or "Custom colour…" (Style tab). The cards look right in both themes and in a PDF export (light values).
- **Plugins:** Dataview, Tasks, Buttons and Meta Bind are downloaded into the test vault (`.obsidian/plugins`, git-ignored) but not switched on: enable them in Settings → Community plugins, and Bases in Core plugins. Then open `Dashboard/Plugin blocks.patchwork`: tick Dataview's and Tasks' checkboxes (Session.md changes), type in the Tasks filter, press the Buttons and Meta Bind buttons (they toggle the sidebars), flip Meta Bind's "Ready" toggle (frontmatter), click a Bases row (opens to the side).
- **Fixed:** opening a patchwork sometimes showed it at 2 % zoom (a speck in the corner); it should now always fit.

### Interface pass

Everything here is also described in `docs/ui-reorganisation.md`.

#### Context bar and properties popover
- Select a page or an item: a small **⋯** pill appears above it; hover it (or click it) and it opens into the bar, which stays open while you are near it, while a menu or the popover is open or a field has focus, and closes shortly after you move away. Page: name, size, orientation, background, master. Note: section ▾, overflow ▾, Freeze text, Edit, Open. PDF: Crop, page ‹ n ›, fit ▾, invert. Text: Edit. Image: Change, fit ▾. Tracker: kind ▾, Edit, print blank. Shape: fill, outline colour, thickness, dash, corners or arrowheads. Text frame: "Frame 2 of 3", Next frame. Table of contents: Heading. Several items: Align ▾, Distribute ▾, Lock, Delete.
- Pan so a selected item sits just under the toolbar, let the bar fold into the pill, then hover the pill: the bar opens right there, under the pointer, and its buttons can be clicked.
- In the properties popover, row labels line up with the middle of their fields. Rows with a dotted label explain themselves in a tooltip after about half a second on hover (Layout → Safe area, Header & footer → Header); no explanation text sits under the rows.
- The `⋯` button opens the **properties popover** next to the item: tabs *Content / Layout / Style / Advanced* (a page: *Page / Layout / Numbers*). Typing in it edits live; Escape or a click on the board closes it. It should never sit on top of the item you are editing.
- Check: the bar follows the item while you pan and zoom, hides while you drag, comes back where the item lands, and stays reachable for a page bigger than the screen. Typing Delete or the arrow keys in a popover field must not delete or move the item.
- Adding text, a tracker or a table of contents opens the popover on it. The sidebar inspector no longer opens by itself: **View → Inspector and outline** if you want the dock.

#### Outline and views panel
- Toolbar **View → Outline and views** (or the command *Toggle outline and views panel*) opens a floating panel at the left of the board: saved **Views** (+ saves the current camera, click goes back, hover for rename and delete) and the **Pages** with their items. Click a row to select it; Shift-click adds to the selection. The panel is only as big as its list needs; drag it by its title (double-click the title to put it back). Selecting a row brings the item into the comfortable middle of the view: an item already there does not move the view, one near the edge or under the panel is moved just enough, one off screen is brought in. It updates as you edit. Whether it is open, and where you put it, is kept in the plugin settings of the vault, so it comes back after restarting Obsidian however you start it. The sidebar dock still exists under **View → Inspector and outline in the sidebar**.

#### Where settings live
- **Toolbar → Settings** is for the whole patchwork only (units, grid, numbering, header and footer, appearance, title).
- **Right-click a page** → Page settings, Size and position, Page numbers, header and footer. **Right-click an item** → Item settings, Size and position, Style. They open the same popover as the ⋯ button, on the right tab.

#### Text formatting
- A text box's bar has **Alignment ▾**, a **text colour** swatch and **A−** / **A+** (text size). The popover's **Style** tab has the same plus **Font**. They apply to the whole box, headings and bold included, on screen and in exports.
- While editing, a **formatting toolbar** floats above the box: bold, italic, strikethrough, code, headings 1–3, bulleted and numbered lists, quote, link. It wraps the selection or marks the lines you have selected, and Ctrl+Z undoes it. Clicking it never ends the edit. (Ctrl+B and Ctrl+I also work when Obsidian lets them through.)
- Text boxes and notes now carry the same classes Obsidian's reading view has (`markdown-rendered`, `markdown-preview-view`), so theme and snippet rules written for notes apply to both, and a note's `cssclasses` frontmatter is applied to its module.

#### Editing in place
- Double-click a text box or a note (or select it and press **Enter**, or press **Edit** on the bar): a text area with the raw markdown opens over it, in the module's own padding and border; the rendered text is hidden meanwhile. **Escape** or clicking elsewhere finishes. (Ctrl+Enter is not used: Obsidian's own hotkeys take it.)
- **Text box:** saved into the patchwork; one Ctrl+Z undoes the whole edit.
- **Note:** only the part the module shows is rewritten in the note's file (a section, a line range, whole note); the rest of the file is untouched. Try a section with *Include heading* on, retype its heading: the module follows the new heading. Editing a note that someone else (or Sync) changed while the text area was open must not overwrite it: you get a notice and your text on the clipboard.
- A **frozen** note says to unfreeze first. Scroll or zoom away mid-edit: what you typed is kept.
- Typing Delete, Backspace or arrows in the text area must not delete or move the item.

### Added in M5

#### Zoomed-out previews (M3 leftover)
- Zoom out below 25 %: PDF regions and images you've seen at working zoom show as small previews instead of flat boxes; notes and text show faint lines. Panning a 100-page board stays at 60 fps (`docs/perf.md`).

#### Small spec items filled in
- Toolbar → **Settings** → Appearance → **Font**, e.g. `Georgia, serif`: notes, text and headers on the pages use it, on screen, in exports, and when linked frames measure their text.
- A module whose note, PDF or image was deleted shows **Pick another…** right on the board. For a PDF, the crop editor opens after picking, to check the crop.
- Right-click a page → **Zoom to page**; command *Zoom to selection* fits whatever is selected.
- A page wider or taller than 5080 mm gets a warning in the inspector: export it on a sheet size (tiles).

#### Shapes

- Toolbar **Shape** (or the command *Patchwork: Draw shape on page*) opens a menu: Rectangle, Rounded rectangle, Ellipse, Line, Arrow. Pick one, then **drag on a page**. The cursor is a crosshair until you have drawn one (Esc cancels).
- **Shift** while dragging: rectangle → square, ellipse → circle, line/arrow → 0°, 45°, 90°… A plain **click** (no drag) places a 40 × 30 mm shape centred where you clicked. The grid snaps drawing, as for moving; hold Alt to skip it.
- Select a shape and the bar above it has: fill colour (rectangles and ellipses), outline colour, thickness (Hairline … Heavy, and "No outline" for boxes), solid/dashed/dotted, corners (rectangles) and, for a line, arrowheads (none, end, start, both). **⋯** has the rest: change the kind, exact widths in your unit, both ends' heads (arrow, open arrow, dot), corner radius, opacity.
- A selected **line** shows a round handle on each end instead of the eight square ones. Drag an end to move just that end (Shift: 45° steps); the other end stays put.
- **Clicking** only counts on what is painted: the outline, or the inside of a filled shape. An unfilled rectangle (or the empty corner of a diagonal line) does not block a note or PDF beneath it. Thin lines have a generous grab area.
- Everything else works as for any item: move, resize (boxes), align, snap, lock, duplicate, Delete, undo (a whole drawing gesture is one undo step), put on a master page for decoration that appears on many pages.
- Export to PDF/PNG: shapes are drawn as vector, in the colours you chose (also on a dark theme), with the module opacity. Export to canvas leaves shapes out (and says so).
- Shapes have no text. Put a text box over one for a label.

#### Trackers
- Toolbar → **More** → Counter, Boxes or Checklist. Click − / + on a counter, click boxes (clicking the last filled one empties it), tick checklist items. Every click is one undo step and is saved.
- Clicking the tracker anywhere except its controls selects it; drag to move. Lock it to keep it in place while playing.
- Inspector: kind, value, min/max/step, number of boxes, checklist items (one per line; ticks stay with their line), **Print blank**. Export: the state prints without the −/+ buttons; with Print blank, empty boxes and an empty value to fill in by pencil.

#### Linked text frames
- Right-click a note or text module → **Continue in a new frame** (or command *Continue selected text in a new frame*). A frame of the same size appears on the same page, in free space under or beside the last frame (smaller if only a strip is left; never a new page). Drag it wherever the text should go. Text that doesn't fit the first box continues there; the last frame gets the red overflow marker if text is still left.
- The cut falls between source lines: lines of a paragraph written with single line breaks, list items (an ordered list keeps counting: the next frame starts at 4.), table rows (the next frame repeats the table's header) and lines of a quote or callout (the callout's title repeats). Code blocks, math and headings move whole. Shrink a frame a few mm: only the last line or two should move on, not the whole section.
- Resize either box, edit the text or the note: the split updates. A heading is never stranded at the bottom of a frame.
- Add more frames from a frame's right-click menu or the inspector (*Add another frame*). Delete a middle frame: the chain closes up. Export: each page prints its share.
- Cut a frame (Ctrl/Cmd+X) and paste it on another page: it joins the end of its chain, and no frame says "Another frame already continues the same text". On an older board where two frames do continue one text, the extra frame shows *Attach to end of chain*; dragging either frame around doesn't swap which one shows the text.
- Worth checking with your real notes: callouts, tables, embeds and images, and how the split looks.

### Added in M4

#### Dark PDFs, invert, ink saver
- Toolbar → **Settings** → Appearance → **PDF regions in dark mode**: with Obsidian in a dark theme, PDF regions on the board are shown colour-inverted (hues kept). Viewing only; exports unchanged.
- Select a PDF module → **Invert colours**: for rulebook pages with dark backgrounds. Applies on screen and in exports (such modules export as images).
- Export dialog → **Ink saver**: PDF regions and images print grayscale and lighter. Notes and text are unchanged. Pages with a dark background stay dark by decision (2026-10-20): use **Invert colours** on those modules.

#### Freeze and stale sources
- Right-click a note module → **Freeze text (snapshot)** (or the bar's **Freeze text**). A "Frozen YYYY-MM-DD" tag appears. Edit the note: the module keeps the old text and the tag turns orange ("note changed"). **Update snapshot** or **Unfreeze** in the properties (⋯ → Content). Exports print the snapshot, never the tag.
- PDF crops now remember which version of the file they were made on. Replace a PDF with a different file under the same name (e.g. a new rulebook version): its crops get an orange "PDF changed: check this crop" tag until you re-edit the crop or press ⋯ → Advanced → Warn if this PDF changes → **Mark as checked**. Crops made before today have no record; **Turn on** adds one.

#### Table of contents
- Command palette → **Patchwork: Add table of contents to page** (on the selected page). It lists every named page with its number, dot leaders in between; unnamed pages, masters and its own page are left out. Rename or reorder pages and it updates.
- Inspector → Heading: default "Contents", custom, or none.
- Export and open the PDF: clicking an entry jumps to that page (also on A4 sheets, booklets, with bleed).

#### Master pages
- Select a page → Inspector → **Master page** on. It gets a dashed outline, its label reads "Master: …", it shows its header/footer templates as typed and "#" for the number, and it disappears from the outline's numbering.
- Put a logo or frame on it, set its header and background. Then select other pages (one, or several with Shift-click) → **Master** dropdown → pick it. The master's modules appear under each page's own (clicking them selects the page), with the header and background, unless the page sets its own.
- Edit the master: every page using it updates. Export: the master page is not in the PDF, numbers skip it, its content prints on the pages using it.

#### Booklets, bleed, crop marks
- Export dialog → **Layout: Booklet (fold in half)** with sheet size A4 on a board of A5 pages: each side of a landscape A4 sheet carries two pages in folding order (8|1, 2|7, …; blanks pad to a multiple of 4). Print double-sided, flip on the short edge, fold: the pages should read in order. Worth one real print if you can.
- Layout *One page per sheet* → **Bleed** 3 mm and **Crop marks** on: give a page a background colour and a module poking past its edge. The colour and the module should extend 3 mm past the trim, with thin corner marks outside it. With *Each page at its own size* the sheet grows by 26 mm per side pair; with A4 the page is centred.
- Re-check tiles with a vector PDF region on them (A4 sheets, big page): the region used to vanish from tiled and scaled exports. Fixed now.

### Added in M3

#### PDF contents and search, in the crop editor
- Open the crop editor (add a PDF, double-click a PDF module, or right-click → *Edit crop…*).
- **Contents…** lists the PDF's bookmarks (indented by level, with page numbers): pick one to jump there.
- **Search this PDF…**: type a term and press Enter. Matches across the whole PDF are listed with their page and text; click one to go there with a crop proposed around it (a column centred on the match, extending below it). Adjust and *Apply*.
- Try "Rigged to Blow" or "Agatha" in the big rulebook: the first result should frame the purple box.

#### Saved views and minimap
- **Views** (top of the outline panel): *+* saves the current camera position under a name; click a view to jump back; hover for rename and delete. Also: **Patchwork: Save current view…**, **Go to view…**. Views are stored in the board file.
- **Minimap** (bottom right; toolbar **View** → Minimap, or **Toggle minimap**): all pages and the visible area; click or drag in it to move around. Whether it's shown is kept in the plugin settings of the vault.

### Added in M2

#### Page numbers, headers, footers, safe area
- Toolbar → **Settings** → Numbering → **Show page numbers**: on/off, start at, format (1/i/a), position (6 options), skip first page. **Header / Footer** with tokens `{page}`, `{pages}`, `{title}`, `{date}`. **Safe area**: a dashed margin guide on every page (never printed).
- Select a page → **Page furniture**: number Automatic / Custom (e.g. "Cover") / None, header and footer Board default / Custom / None, and a per-page safe area.
- Export: numbers, headers and footers print exactly as on screen; the PDF viewer's page box shows the same numbers (try roman with a custom "Cover" first page).

#### Export dialog: sheets, tiling, ranges, PNG
- **Patchwork: Export…** now offers: Format (PDF / PNG), Pages (all / selected / range like `1-3, 5`), Sheet size (each page at its own size, A4/A3/A5/Letter/Legal/Tabloid, or custom), Orientation (automatic picks the fewest sheets), Smaller pages (actual size / scale to fit), Tile overlap, Tile labels.
- Try a big page (e.g. set a page to 1000 × 700 mm in the inspector) and export to A4: it becomes a grid of A4 tiles, all vector (zoom in: text stays sharp), with "A1… C5" labels if enabled. Bookmarks jump to each page's first sheet.
- PNG: each sheet becomes one image (`name-01.png`, …), however large: a 450 mm page at 500 dpi is one 8858 px wide file, not tiles. In an image viewer's properties the resolution is the export DPI, so the image prints at the page's size.
- Your choices are remembered in the board.

#### Auto-arrange and canvas export
- Toolbar → **Settings** → Layout → **Arrange pages: In a row / In a grid**, or the commands *Arrange pages in a row / in a grid*. Pages keep their output order; the first page stays put; one Ctrl+Z undoes it.
- **Export to canvas** (toolbar **Export** menu, the view's ⋮ menu, or command): writes `Board name.canvas` next to the board; open it in Obsidian's Canvas. Pages become groups, notes keep their section, PDFs open at the right page (crops and styles are dropped — the notice says so).

### Added since M0

#### 1. Resize handles
- Click a module: 8 square handles appear. Drag a corner or an edge. Sizes snap to the 5 mm grid; **Alt** places freely; **Shift** on a corner keeps proportions.
- On a note or text box, drag the bottom (or top) edge towards the end of the text: near it the edge stops right under the last line, with a pink guide, instead of jumping to the grid. With a note that shows more than fits (a section with a sub-heading below), the bottom edge also stops right under each paragraph or list item, so the box can end under its last visible line with no gap. The same for a note or text box whose text continues in linked frames: the edge stops under its last line, and that line stays in the box.
- Settings → Appearance → Text font: pick a font clearly wider or narrower than the default (e.g. a monospaced one). Notes and frames on paper pages use it; linked frames re-flow at once, each filled to the last line that fits (no gap a line would fit in, nothing cut at the bottom), on paper and on app-theme pages alike.
- Click a page (on empty paper): same handles resize the page. Modules keep their position relative to the page's top-left.
- One **Ctrl+Z** undoes a whole resize drag.
- Look for: handles readable at every zoom, never clipped at page edges, cursor shapes right.

#### 2. Duplicate, nudge, lock
- **Ctrl+D** duplicates the selected module (offset 5 mm) or page (placed to the right, modules included). Also in the right-click menu.
- **Arrow keys** move the selection 1 mm; **Shift+arrow** 10 mm. A burst of presses undoes as one step.
- Right-click a module → **Lock**: no handles, can't be dragged or nudged. **Unlock** restores.

#### 1a. Inspector and outline panels
- Toolbar **View** → Inspector and outline, or **Patchwork: Open inspector and outline**: both open in the right sidebar and follow the last board you clicked.
- **Inspector:** nothing selected → board settings and title; a page → name, position, size, size preset, orientation, background; a module → label, position, size, lock, arrange, its own options (note: file, section, include heading, **line range**, overflow, scale; PDF: file, page, crop with *Edit crop…*, fit, rotation, vector/image in exports; text: markdown; image: file, fit) and **style** (padding, border width/colour/radius, background, opacity, text scale, CSS class).
- Lengths are in the board's display unit, but you can type any unit ("5 cm", "2 in"). Typing in a field updates live and undoes as one step.
- **Outline:** pages in output order with their modules; click one to select it and centre the board on it.
- Check: styles (padding, border, background) look the same on the board and in an exported PDF, including on PDF crops.

#### 1a'. Multi-select, align, distribute
- **Shift-click** modules to add or remove them; **Shift-drag** on paper or empty board draws a marquee that selects the modules it touches (or pages, if it touches no modules). Shift-click on a page's paper toggles the page.
- Drag any selected item: the whole selection moves together (guides snap the one you hold; the rest follow). One Ctrl+Z undoes it.
- With 2+ selected: right-click a selected item, or use the inspector, for **align** (left/centre/right, top/middle/bottom) and **distribute** (3+). Works across pages (board coordinates) and for pages themselves.
- Arrow keys, Ctrl+D, Delete, lock/unlock act on the whole selection.
- Also check: "zoom to fit" now keeps the page clear of the floating toolbar (it used to sit under it with the sidebar open).

#### 1b. Rulers
- Top and left rulers in the board's display unit (mm by default; change it in **Settings**, below).
- Zero is the **selected page's top-left corner** (or the board origin when nothing is selected), so you can read module positions directly. Zoom and pan: ticks stay readable (label spacing adapts).

#### 1c. Patchwork settings
- Toolbar **Settings**, or **Patchwork: Settings…**: one dialog with four tabs: Layout (display unit, grid size, snap, grid, safe area, arrange pages), Numbering (page numbers, header, footer), Appearance (app theme for pages, font, PDF regions in dark mode), Document (title). Lengths are a plain number with the unit beside them. *Apply* is one undo step for everything you changed.
- Page labels and rulers switch units; *Apply* is one undo step.
- Try "use app theme" in dark mode: pages turn dark on screen *and in the export* (that's what the option means).

#### 2a. Smart guides
- Drag a module near another module (or the page's edges / centre): when an edge or centre comes within ~6 px on screen, it snaps and a pink guide line appears. Guides win over the grid; **Alt** places freely.
- Dragging a page snaps it to other pages' edges and centres the same way.

#### 2b. Move a module to another page
- Drag a module so its centre is over another page: that page gets a dashed outline, and on release the module moves onto it (same spot on the board, snapped to the grid). One Ctrl+Z undoes the whole move.
- While dragging, the module stays clipped to its old page (you see it jump on release).

#### 3. Double-click actions
- **Text box or note module:** edits it **in place** (see "Editing in place" above). To open the note in a pane instead: the **Open** button on the bar, or double-click a linked frame.
- **PDF module:** opens the **crop editor** (also: right-click → *Edit crop…*).

#### 3b. Crop editor
- Toolbar → **PDF** → pick a PDF: the crop editor opens on page 1 instead of asking for a page number. Use *Previous / Next* to find the page.
- Drag on the page to draw a crop; drag inside it to move; drag a corner to resize; *Full page* clears it.
- "Resize module to the crop shape" (on by default) sets the module's height so the crop fills it without bars.
- *Apply* is one undo step. Try it on the big rulebook and on the rotated page 3 of `Sample rulebook.pdf`.

#### 3c. Note overflow
- Right-click a note module → *Overflow: clip / shrink to fit / grow*.
- **Clip** (default): if the note doesn't fit, a red dashed marker appears along the module's bottom edge (screen only, never exported).
- **Shrink to fit**: text shrinks (down to 50%) and re-wraps across the full width until it fits; still too long → clipped with the marker.
- **Grow**: the module grows to the note's height on screen and in the export; the saved size doesn't change.
- Edit the source note while watching: the fit/grow updates as the text changes.
- **Scroll inside a small box** (clip only): select a note that is too long for its box and use the mouse wheel over it. The content moves up instead of the board panning, stopping at the end of the note, and exports the same. The Properties panel has a *Scroll* field (mm) for exact values. Use this to show only a later part of a section, e.g. the last image of a chapter. Wheel over a note that isn't selected still pans the board.
- **Adding a note**: after choosing a note, the section list has a back arrow left of the text box to pick a different note.

#### 3d. Drag from the file explorer
- Drag a note, PDF or image from the file explorer onto a page. The board gets an accent outline while you hover.
- **Note** → note module at the drop point (90 × 80 mm). **Image** → image module 60 mm wide, keeping its proportions. **PDF** → the crop editor opens first; *Apply* places it.
- Drag several files at once: they cascade.
- Dropping outside any page shows "Drop files onto a page."

#### 4. Renames follow
- With a board open that shows a note, rename the note (or its folder) in the file explorer: the module keeps working, and the board file is updated.
- Close the board, rename again, reopen: still correct (closed boards are rewritten on disk).
- Delete the note: the module shows a striped "Note not found" placeholder instead of vanishing. Undo the delete (or restore from trash) and it comes back.
- Ctrl+Z on the board right after a rename reverts the reference (expected; mention if this feels wrong).

#### 5. PDF render cache and smoother panning
- Open a board with crops from the big rulebook. Pan away several pages and come back: crops should reappear **instantly** (cached), not re-render.
- While panning into new pages, modules first show a light-grey box, then fill in over a few frames, instead of the whole board stuttering.
- **Settings → Patchwork → PDF render cache** (MB, default 512). Lowering it frees memory; very low values just mean more re-rendering.

#### 6. Export parity and automatic ink (2026-11-10)
- Give a page a dark background: text, header, footer, page number, trackers and plain shape outlines turn light, on screen and in a PNG export. A yellow-background note on that page stays dark.
- Turn on *Use app theme for pages* in dark mode: pages are dark with light text, and the export matches (same font, same line breaks).
- A PDF region with opacity 50 % and a border with a corner radius: the PDF export shows it faded and clipped to the rounded corners.
- Under the Minimal theme, change a note's *Text scale*: the text size changes.
- Export a board with a note too long for its box: the problems notice names it.

### Still worth checking from M0

- Export a page with a note section and a rulebook crop; open in two PDF viewers; select text in both.
- Zoom out below 25%: pages show outline boxes; zoom back in: content returns.
- Dark theme, and a community theme: paper stays white with dark text.
