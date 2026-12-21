# Changelog

Changes a user of the plugin would notice. Format:
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/); versions follow
[semantic versioning](https://semver.org/). New entries go under
*Unreleased*; a release moves them under its version. The design history
before the first release is the changelog in `SPEC.md`.

## [Unreleased]

## [1.0.0] - 2026-12-21

The first public release, as **Patchwork Boards** (plugin id
`patchwork-boards`; the name "Patchwork" belongs to another plugin in the
community directory). Patchwork files keep their `.patchwork` extension.
A development install under the old id (`.obsidian/plugins/patchwork/`)
can be removed: its only setting files are the plugin settings below.

### Added
- **Patchworks:** boards of fixed-size pages (A3 to A6, Letter, Legal,
  Tabloid, 16:9, square, custom) on an infinite canvas, with rulers, a grid,
  snapping, smart guides, a minimap, saved views and auto-arrange.
- **Live modules:** note sections (a heading, a block or a line range; clip,
  shrink or grow), PDF regions with a crop editor (page navigation, zoom,
  bookmarks, text search, crop to a paragraph), images, text boxes, a table
  of contents, shapes and arrows, linked text frames that continue a note
  across pages, and trackers (counters, boxes, checklists).
- **Layout tools:** the context bar and properties, the outline, the
  inspector, multi-select, align and distribute, lock, stacking, duplicate,
  copy and paste between patchworks, undo and redo, master pages, page
  numbers, headers and footers, a font per patchwork.
- **Editing in place** of text boxes and notes, written back to the note.
- **Use mode:** the patchwork as a dashboard, with links that open to the
  side and checkboxes and trackers that can be clicked.
- **Keeping up with the vault:** renames and moves followed, frozen
  snapshots of notes, a warning when a PDF behind a crop is replaced,
  conflict copies instead of overwriting a file changed elsewhere.
- **Export:** PDF with vector text and vector PDF regions or a smaller
  raster version, page ranges, sheet sizes with poster tiling, booklets,
  bleed and crop marks, bookmarks, page labels and a clickable table of
  contents; PNG (one image per sheet, at the print resolution); `.canvas`.

[Unreleased]: https://github.com/aleMode/obsidian-plugin-patchwork/compare/1.0.0...HEAD
[1.0.0]: https://github.com/aleMode/obsidian-plugin-patchwork/releases/tag/1.0.0
