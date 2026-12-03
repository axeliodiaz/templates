# Avatars — agent instructions

## Goal

Replicate the **Avatars** module on `templates.axeldiaz.com/margin/modules/avatars` using the existing `.margin`, `.mg-profile`, `.ref-avatar`, and `.ref-avatar.small` styles from `margin.css` (and shared `.ref-avatar` base in `reference-dashboards.css`).

## Tokens / CSS variables

Scoped `.margin` shell (light):

```css
.margin {
  --mg-bg: #f5f5f7;
  --mg-card: #fff;
  --mg-border: #e0e3e9;
  --mg-text: #22252b;
  --mg-muted: #676e7b;
  --mg-blue: #6389ea;
  --mg-ink-on-accent: #0f1528;
  --mg-fs-sm: 12px;
}
```

Dark surface (`.margin.lab-dark` or `.mg-guide-preview.lab-dark .margin`):

```css
--mg-bg: #181b22;
--mg-card: #242833;
--mg-border: #404757;
--mg-text: #f1f3f8;
--mg-muted: #aab3c3;
```

Focus ring (Margin guides): `outline: 2px solid #6389ea; outline-offset: 3px`.

## Required markup

```html
<div class="margin">
  <div class="mg-profile">
    <span class="ref-avatar" aria-hidden="true">NZ</span>
    <div>
      <strong>Nizam</strong>
      <small>Owner · Brazos Air (demo)</small>
    </div>
    <button type="button" class="mg-ghost" aria-label="Account options">…</button>
  </div>

  <div class="ref-table-scroll">
    <table>
      <tbody>
        <tr>
          <td><span class="ref-avatar small" aria-hidden="true">MW</span> Marcus Webb</td>
          <td>Install lead</td>
        </tr>
      </tbody>
    </table>
  </div>
</div>
```

## Variants

- `.margin .ref-avatar` (28px circle, `--mg-blue` fill, `--mg-ink-on-accent` text) in `.mg-profile` sidebar account rows.
- `.margin .ref-avatar.small` (24px inline-grid circle) alongside names in `.ref-table-scroll` tables.

## States

- Dark mode: toggle **Dark preview** on the guide chrome (`.mg-guide-preview.lab-dark`) or add `.lab-dark` to `.margin`.
- `:focus-visible`: 2px `#6389ea` outline, 3px offset on interactive buttons such as `.mg-ghost`.

## Responsive / mobile

Previews use `.mg-guide-frame` padding `18px`; tables stay wrapped in `.ref-table-scroll` so narrow viewports scroll horizontally without page overflow.

## Motion

Preview chrome crossfade: `0.25s ease` on `background-color`, `color`, `border-color` when `.mg-guide-motion` is active. Respect `@media (prefers-reduced-motion: reduce)`.

## Accessibility

- Mark initials `aria-hidden="true"` when the full name appears right beside the avatar to avoid duplicate screen-reader announcements.
- When an avatar renders without adjacent text, expose an accessible name (`role="img"` + `aria-label`).
- Keep `#0f1528` ink on `#6389ea` fill for WCAG AA contrast in both light and dark previews.

## Do

- Reuse `.ref-avatar` and `.ref-avatar.small` inside `.margin` from `margin.css`.
- Wrap technician/data tables in `.ref-table-scroll`.

## Don't

- Invent custom avatar classes when `.ref-avatar` already covers profile and table contexts.
- Drop `aria-label` on icon-only profile actions (`.mg-ghost`).

## Verification checklist

- [ ] Profile row shows 28px `.ref-avatar` initials in light and dark preview
- [ ] Table rows show 24px `.ref-avatar.small` initials aligned beside names
- [ ] Keyboard focus visible on `.mg-ghost`
- [ ] 390px layout has no horizontal page overflow
