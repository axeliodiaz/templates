# Folder — agent instructions

## Preview / Code

Route: `/margin/examples/folder` (canonical URL: `https://templates.axeldiaz.com/margin/examples/folder`).
Render `.vitepress/theme/file-browser/FileBrowserScreen.vue` with `mode="folder"` and `folder="spring-launch"`.

## When to use

- Detail view of a project, folder, or collection.
- Pairs with `/margin/examples/files`.

## When not to use

- Nested trees deeper than one level.
- A workspace-wide folder index — use Files.

## Installation

```vue
import FileBrowserScreen from '../.vitepress/theme/file-browser/FileBrowserScreen.vue'
import '../.vitepress/theme/margin-file-browser.css'

<FileBrowserScreen mode="folder" folder="spring-launch" theme="margin" />
```

Mount inside Margin's scoped Bootstrap 6 token surface.

## Usage

```vue
<FileBrowserScreen mode="folder" folder="spring-launch" theme="margin" @navigate="onNavigate" />
```

## API reference

- `mode`: `'folder'`.
- `folder`: folder id (default `spring-launch`).
- `loading`: gray file cards; title, crumbs, and actions stay.
- `empty`: No files yet, with Work in folder.
- `navigate`: sidebar or project label.

## Keyboard interactions

- `Tab` reaches crumbs, Share, Upload files, and file cards.
- `Enter` or `Space` opens the focused file preview.
- `Escape` closes the preview.

## Accessibility

- Breadcrumbs are a labelled nav. Share announces Link copied.
- File cards name the file, type, and modified time.
- Preview is a labelled complementary region.

## Motion

- File cards lift on hover. Reduced motion keeps changes instant.

## Responsive behavior

- Below `860px` the sidebar and preview stack.
- `375px`: one-column cards and 44px actions.

## Notes for AI

### Intelligent UI composition

Folder is the detail view of one collection: breadcrumbs, file cards with previews, share, and upload.

#### Minimal composition & defaults

- Default: `<FileBrowserScreen mode="folder" folder="spring-launch" />` at `/margin/examples/folder`.
- Reuse FileBrowserScreen with Files; do not fork a second shell.

#### Streaming & local state preservation

- Loading keeps the title, crumbs, and actions; empty shows Work in folder and still accepts uploads.
- Keep the selected file preview open while the file list refreshes if the id still exists.

#### Sandboxed, host-gated actions

- Share copies a preview notice only. Upload appends a local file; the host owns storage.
- Work in folder emits a chat intent; do not start a real session from the docs preview.
