# Files — agent instructions

## Preview / Code

Route: `/margin/examples/files` (canonical URL: `https://templates.axeldiaz.com/margin/examples/files`).
Render `.vitepress/theme/file-browser/FileBrowserScreen.vue` with `mode="files"` and `.vitepress/theme/file-browser/file-browser.json`. The preview uses `MarginExampleTabs` and `MarginFilesDemo`.

## When to use

- File, knowledge, or document areas in an app.
- Overviews of projects or workspaces as cards.

## When not to use

- Thousands of files — use a virtualised table.
- A single folder’s contents — use `/margin/examples/folder`.

## Installation

```vue
import FileBrowserScreen from '../.vitepress/theme/file-browser/FileBrowserScreen.vue'
import '../.vitepress/theme/margin-file-browser.css'

<FileBrowserScreen mode="files" theme="margin" />
```

Mount inside Margin's scoped Bootstrap 6 token surface (`html[data-tpl='margin']` with `.lab.b2-bs6.b2-margin`).

## Usage

```vue
<FileBrowserScreen
  mode="files"
  theme="margin"
  workspace="Northline"
  :user="{ name: 'Maya Chen' }"
  @navigate="onNavigate"
/>
```

Pass `loading` or `empty` for skeleton and empty states. Opening a folder stays in the same screen.

## API reference

- `mode`: `'files' | 'folder'` (default `'files'`).
- `theme`: `'margin' | 'felix'` (default `'margin'`).
- `loading`: boolean — card-shaped skeletons.
- `empty`: boolean — No folders yet / No templates yet.
- `workspace`: string.
- `user`: `{ name, email? }`.
- `navigate`: emits a sidebar or project label.

## Keyboard interactions

- `Tab` / `Shift+Tab` through sidebar, search, tabs, sort, layout, and cards.
- `Enter` or `Space` opens the focused folder or runs the focused action.
- `⌘K` / `Ctrl+K` opens workspace search; `Escape` closes search, type filter, or preview.

## Accessibility

- Labelled sidebar, tablists, and search.
- Status changes use a polite live region.
- WCAG AA contrast in light and dark; 44px targets and 16px search inputs.

## Motion

- Card hover lift and skeleton sheen.
- `prefers-reduced-motion: reduce` makes those changes instant.

## Responsive behavior

- Container below `860px` stacks the sidebar.
- `375px`: no horizontal overflow; 44px targets; 16px inputs.

## Notes for AI

### Intelligent UI composition

Files is a folder overview: tabs, search, sort, grid/list, and templates. The screen renders host data and emits navigation intents.

#### Minimal composition & defaults

- Default: `<FileBrowserScreen mode="files" />` on the margin surface at `/margin/examples/files`.
- Keep folder visibility, template scope, and type filters in the screen; do not rebuild the cards as static markup.

#### Streaming & local state preservation

- Loading keeps card-shaped skeletons; empty keeps tabs, search, and actions while showing New folder / Add template.
- Preserve query, sort, layout, and tab selection while folder arrays update.

#### Sandboxed, host-gated actions

- `navigate` emits a sidebar or project label only. Opening a folder is local in the preview and should route in a host app.
- Create folder and Add template are preview mutations; persist them in the host.
