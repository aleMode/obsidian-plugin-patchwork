# Patchwork Boards: user guide

Patchwork Boards lays out fixed-size pages built from live pieces of your
vault (a section of a note, a cropped region of a PDF, an image, a text box,
a tracker) and exports them to print-ready PDF or PNG. Use it for game-master
screens and handouts, cheat sheets, study cards, one-page summaries and
posters made from material you already keep in Obsidian.

The file it works on is a **patchwork** (`.patchwork`): a board you pan and
zoom, holding as many pages as you like.

- [Install](#install)
- [Your first patchwork](#your-first-patchwork)
- [The screen](#the-screen)
- [Pages](#pages)
- [Modules](#modules)
- [Arranging](#arranging)
- [Editing text in place](#editing-text-in-place)
- [Use mode](#use-mode)
- [Page numbers, headers and footers](#page-numbers-headers-and-footers)
- [Patchwork settings](#patchwork-settings)
- [Export](#export)
- [When files change](#when-files-change)
- [Keyboard and mouse](#keyboard-and-mouse)
- [Plugin settings](#plugin-settings)
- [The file format](#the-file-format)
- [Troubleshooting](#troubleshooting)

## Install

Patchwork Boards needs Obsidian 1.6.7 or later on a computer (Windows,
macOS or Linux). PDF export uses Electron's print engine, which the mobile
apps don't have, so it does not install on phones and tablets.

In Obsidian: **Settings → Community plugins**, turn community plugins on,
then **Browse**, search for **Patchwork Boards**, install it and enable it.

To install it by hand, download `main.js`, `manifest.json` and `styles.css`
from the [latest release](https://github.com/aleMode/obsidian-plugin-patchwork/releases/latest)
into `<your vault>/.obsidian/plugins/patchwork-boards/`, then enable
**Patchwork Boards** under **Settings → Community plugins**.

## Your first patchwork

1. Create one: the **New patchwork** ribbon icon, the command **New
   patchwork**, or right-click a folder → **New patchwork**. It opens with
   one A4 page.
2. Drag a note, a PDF or an image from the file explorer onto the page, or
   use the toolbar's **Note**, **PDF**, **Shape** and **More** buttons.
3. Move and resize what you placed. It snaps to a 5 mm grid; hold **Alt**
   to place it freely.
4. Select **Export** to write a PDF (or PNG images) next to the patchwork.

Everything is saved as you work. What you place is a **live reference**, not
a copy: edit the note or replace the PDF and the page follows.

## The screen

- **The board** holds the pages. Pan with the wheel, by dragging empty
  space, with the middle button or with **Space + drag**; zoom with
  **Ctrl/Cmd + wheel** or a pinch. **Ctrl/Cmd + 0** fits everything,
  **Ctrl/Cmd + 1** is 100 % (a click on the zoom label too).
- **The toolbar:** **Arrange** / **Use** (below), add a page or a module,
  zoom, undo and redo, **Settings** for this patchwork, **Export**, and
  **View** (the outline and saved views, the minimap, the sidebar inspector,
  **Keyboard and mouse**).
- **Rulers** along the top and left, in your display unit (mm, cm or in),
  and a grid.
- **The context bar** sits above the selection with its most-used options;
  **⋯** opens all its properties.
- **The outline** (View) lists pages and modules, and the views you saved;
  **the inspector** shows the same properties in the right sidebar.
- **The minimap** (View) shows the whole board and where you are.

**Saved views:** **View → Save current view…** keeps the camera under a
name; **Go to view…** returns to it. Views are stored in the patchwork.

## Pages

- **Add page** on the toolbar. Sizes: A3, A4, A5, A6, Letter, Legal,
  Tabloid, 16:9 slide, square, or custom; swap the orientation with one
  click. A page can be up to 5080 mm per side; export splits a page larger
  than the sheet into tiles.
- **Order** is reading order: rows from top to bottom, then left to right.
  Move pages on the board to reorder them; **Settings → Arrange pages** lays
  them out again in a row or a grid.
- **Safe area:** an optional dashed guide inside the page edge. It never
  prints and never constrains anything.
- **Master pages:** mark a page as a master (its properties), then set it as
  another page's master. That page shows the master's modules underneath its
  own, and inherits its header, footer, background and safe area unless it
  sets its own. Masters are never exported, numbered or counted.
- **Background:** a colour per page, or the master's.

Modules are clipped to their page, on screen and in exports. Dragging a
module so its centre crosses onto another page moves it there.

## Modules

Every module has a position and size in millimetres, a stacking order, a
lock, an optional title, and a style (padding, border, background, opacity,
font scale, a colour tint, a CSS class).

### Note

A live view of a note, or part of it.

- **What to show:** the whole note, a section under a heading, a block
  (`^id`), or a range of lines (of the note or of the section). The
  frontmatter is left out; the heading line itself can be shown or not.
- **When it doesn't fit:** **Clip** (cut at the box; the wheel scrolls it
  while selected), **Shrink** (scale down to a minimum, then clip) or
  **Grow** (the box follows the text on screen and in exports; the stored
  size is untouched). A red dashed line marks text that doesn't fit, on
  screen only.
- Embeds, plugin blocks (Dataview, Tasks, Buttons, Meta Bind, Bases) and
  callouts render as in a note.
- **Freeze** keeps a snapshot of the note in the patchwork, so later edits
  don't change the page. A badge shows the snapshot's date and tells you
  when the live note differs. Unfreeze to follow the note again.

### PDF region

A page of a vault PDF, or a cropped part of it.

![The crop editor](images/crop-editor.png)

- **Crop:** double-click the region (or **Crop** on its menu). Drag a
  rectangle over the page; type a page number, use Page Up and Page Down,
  zoom from 100 to 400 %, jump through the PDF's bookmarks, or search its
  text. Double-click text to crop to its paragraph.
- **Fit:** contain, cover or stretch; **rotation** in quarter turns.
- **In exports:** *Automatic* (sharp vector, unless something is stacked
  on top of it), *Vector (sharp)* or *Image (smaller)*.
- **Invert colours** shows it light on dark-background pages, on screen and
  in print (exported as an image).
- **Warn if this PDF changes** (advanced properties): when the PDF file is
  replaced, by a new rulebook version for example, the region shows **PDF
  changed: check this crop** until you re-crop it or select **Mark as
  checked**.

Dropping several PDFs at once opens their crop editors one after another.

### Image, text box, table of contents, shape

- **Image:** a vault image, contained, covering or stretched. Pasting an
  image from the clipboard saves it as an attachment and places it.
- **Text box:** Markdown written in the patchwork itself. Pasting text
  makes one.
- **Table of contents:** lists the named, exported pages with their printed
  numbers, updates as you work, and becomes clickable links in an exported
  PDF.
- **Shape:** a rectangle (square or rounded corners), an ellipse, or a line
  or arrow. **Shape** on the toolbar arms one: drag on a page to draw it
  (Shift: square, circle, or 45° steps), or click for a 40 × 30 mm shape.
  A selected line has a handle at each end. Colours, outline width and
  style, and arrowheads are on the context bar. Shapes are vector in
  exports.

### Linked text frames

When a note or text box is too long for one box, **Continue in a new frame**
(its menu) adds a frame, on the same page or any other, that picks up where
the first one stops. Frames can be chained. The text is cut between
paragraphs, list items, table rows and quote lines, never inside a line,
and measured in the font it is shown in. The last frame shows the overflow
marker when text is still left over. Deleting a frame in the middle links
its neighbours.

### Trackers

For play at the table: a **counter** (− and + within limits, any step), a
row of **boxes** (click to fill up to a box; click the last filled one to
empty it), or a **checklist**. Changes are ordinary edits (undo works).
Exports print the current state, or blank boxes for pencil play
(**Print blank**).

## Arranging

![Arrange mode with a note selected and its context bar open](images/arrange.png)

- **Select:** click; **Shift + click** adds or removes; **Shift + drag** on
  empty paper selects everything the box touches. **Esc** deselects.
- **Move:** drag (snaps to the grid and to smart guides; **Alt** places
  freely), or the arrow keys (1 mm; Shift: 10 mm).
- **Resize:** drag a handle (Shift keeps the proportions). A note's or text
  box's bottom edge also snaps to where its text ends.
- **Align and distribute** a multiple selection from its context bar.
- **Lock** an item so it can't move. **Duplicate** (Ctrl/Cmd + D), stack
  (bring forward, send backward), delete (Delete or Backspace).
- **Copy, cut and paste** (Ctrl/Cmd + C, X, V) work on modules, also
  between patchworks, and paste at the pointer when it is over a page.
- **Right-click** for everything else: crop, freeze, continue in a new
  frame, stacking, zoom to page, export this page, delete.
- **Undo and redo:** Ctrl/Cmd + Z and Ctrl/Cmd + Shift + Z. A drag is one
  step.

## Editing text in place

Double-click a text box or a note module (or press **Enter** with it
selected) to edit it as Markdown in a text area over it, with a small
formatting bar. **Esc** or a click elsewhere finishes. A text box saves
into the patchwork as one undo step. A note is written back to its file,
only the part the module shows; nothing is written if the note changed
while you were editing it, and a frozen note can't be edited. The context
bar's **Open** opens the note in a pane to the side.

## Use mode

![A patchwork in Use mode: checklists, a tracker, an image and a PDF region](images/board.png)

Switch the toolbar from **Arrange** to **Use** to turn the patchwork into a
dashboard:

- Nothing can be selected, moved, resized or deleted; a drag pans.
- Links open in a pane to the side, reused by later clicks
  (Ctrl/Cmd + click for a new tab; Ctrl/Cmd + hover for a preview).
- Task checkboxes write back to the line they come from: the note for a
  note module, the patchwork for a text box. Frozen notes, linked frames
  and master content keep theirs read-only.
- Plugin content (Dataview, Tasks, Buttons, Meta Bind, Bases) takes its own
  clicks. Trackers work.
- Rulers, grid, handles, guides and master pages are hidden, and pages use
  the app theme.

The mode is saved with the patchwork, so a dashboard reopens in Use. Undo
in Use reaches back only to when you switched to it. Exports are the same
in both modes.

## Page numbers, headers and footers

In **Settings** (the toolbar): show page numbers, start at a number, choose
arabic, roman or letters, one of six positions, and skip the first page
(it still counts). A page can print its own label instead of the number,
or hide it.

Headers and footers take tokens: `{page}` (this page's number), `{pages}`
(the last page's number, so "page {page} of {pages}" works with a start
offset), `{name}` (the page's name), `{title}` (the patchwork's title, else
its file name) and `{date}` (YYYY-MM-DD). A page's own header or footer
replaces the patchwork's; an empty one removes it on that page. Exported
PDFs show the same numbers in the viewer's page list.

## Patchwork settings

The toolbar's **Settings** applies to this patchwork only:

- **Display unit** (mm, cm, in; the file always stores millimetres),
  **Snap to grid**, **Show grid**, **Arrange pages**.
- Page numbers, header and footer (above).
- **Use app theme for pages:** off (the default), pages look like white
  paper also in dark mode and in exports; on, they follow the theme.
- **Font** for notes and text on the pages.
- **PDF regions in dark mode:** shows PDF regions inverted while Obsidian is
  dark; viewing only.
- **Title**, used in the exported PDF and the `{title}` token.

## Export

![The export dialog](images/export.png)

**Export** on the toolbar (or **Export this page** on a page's menu):

- **Format:** PDF, PNG, or `.canvas`.
- **Pages:** all, the selected ones, or a range.
- **Sheet size:** each page at its own size, or a fixed sheet (A4, Letter…).
  A page larger than the sheet is split into tiles of exactly the sheet's
  size, with an optional **overlap** for gluing and **tile labels** (B3);
  smaller pages are placed at *Actual size* or *Scale to fit the sheet*
  (**Smaller pages**).
- **Layout:** *One page per sheet*, or *Booklet (fold in half)*: two pages
  per side of a landscape sheet, in saddle-stitch order, padded to a
  multiple of four.
- **Bleed** and **crop marks** for printing to trim.
- **Quality:** *Best quality* keeps PDF regions as sharp, selectable vector
  content; *Smallest file* turns them into images.
- **Ink saver:** PDF regions and images print grayscale and lighter.
- **Image resolution** for anything printed as an image.
- **Open after export.**

The file is saved next to the patchwork. PDFs carry bookmarks from page
names, page labels matching your numbering, and clickable table-of-contents
links. A PNG is one image per sheet, however large, at the chosen
resolution. A `.canvas` export turns pages into groups and modules into
file and text cards; crops, styles and shapes are dropped, and the dialog
lists what was.

**Before sharing a PDF made from a PDF you can't redistribute:** a vector
region keeps the source page's content in the file. Text outside the crop is
hidden but can still be searched and copied. Export with **Quality:
Smallest file** to turn regions into images.

If something did not finish rendering in time, the export tells you which
module, and on which page.

## When files change

- **Renamed or moved** notes, PDFs and images are followed: the modules keep
  pointing at them.
- **A missing file or section** shows a placeholder with **Pick another…**,
  never a blank box.
- **The patchwork changed on disk** while you were editing it (a sync, a
  second device): your version is saved as a copy beside it,
  `Name (conflict YYYY-MM-DD HHMM).patchwork`, and the file on disk is left
  as it is.
- **A patchwork saved by a newer version** opens read-only.
- **A patchwork that can't be read** shows the error and the raw text, and
  is never overwritten.

## Keyboard and mouse

| Keys | Action |
|---|---|
| Wheel, or drag empty space | Pan (also the middle button, or Space + drag) |
| Shift + wheel | Pan sideways |
| Ctrl/Cmd + wheel, or pinch | Zoom |
| Ctrl/Cmd + 0 / Ctrl/Cmd + 1 | Zoom to fit / zoom to 100 % |
| Click, Shift + click | Select, add to or remove from the selection |
| Shift + drag on empty paper | Select everything the box touches |
| Esc | Deselect, close the properties, or stop drawing a shape |
| Right-click | Menu for the item, the page or the selection |
| Drag, drag a handle | Move (Alt: freely), resize (Shift: keep proportions) |
| Arrow keys | Nudge 1 mm (Shift: 10 mm) |
| Ctrl/Cmd + D | Duplicate |
| Ctrl/Cmd + C, X, V | Copy, cut, paste |
| Delete or Backspace | Delete |
| Ctrl/Cmd + Z, Ctrl/Cmd + Shift + Z | Undo, redo |
| Double-click or Enter | Edit a text box or note in place; crop a PDF region |

**View → Keyboard and mouse** shows this list in Obsidian. Commands for
everything on the toolbar are in the command palette (for hotkeys).

## Plugin settings

**Settings → Patchwork Boards:**

- **PDF render cache:** memory, in megabytes (512 by default), for keeping
  rendered PDF regions so pages you return to appear at once. It is emptied
  a minute after the last patchwork closes.
- **Overflow marker:** show or hide the red dashed line on boxes whose text
  doesn't fit.

## The file format

A `.patchwork` file is JSON. Positions and sizes are in millimetres. Modules
refer to vault files by path; frozen notes, text boxes and tracker states
are stored in the file. Patchwork Boards keeps any keys it doesn't
recognise when it saves, and never overwrites a file it couldn't read. The
full schema is in [`SPEC.md`](https://github.com/aleMode/obsidian-plugin-patchwork/blob/main/SPEC.md)
§6.

## Troubleshooting

- **A note shows a placeholder.** The file or the heading is gone or was
  renamed outside Obsidian; use **Pick another…**.
- **Text is cut off.** The box is set to clip; switch it to shrink or grow,
  make it larger, or continue it in a linked frame.
- **The exported PDF is large.** Vector PDF regions carry their whole source
  page; use **Quality: Smallest file**, or set heavy regions to raster.
- **A PDF region prints as an image.** Something is stacked on top of it, it
  is inverted, or ink saver is on: vector content can only be drawn below
  everything else.
- **Pages are white in a dark theme.** That is the paper look, so exports
  match the screen; turn on **Use app theme for pages** to change it.
- **Export says a module did not settle.** Content that loads late (a slow
  plugin block, a large image) took more than ten seconds; export again, or
  freeze that note.
