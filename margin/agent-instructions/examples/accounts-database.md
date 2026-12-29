# Accounts database — agent instructions

## Preview / Code

Route: `/margin/examples/accounts-database` (canonical URL: `https://templates.axeldiaz.com/margin/examples/accounts-database`).
Render `.vitepress/theme/accounts-database/AccountsDatabase.vue` with `.vitepress/theme/accounts-database/accounts-database.json`.

## When to use

- A database of companies, people, or deals that an agent keeps filling.
- Tables that should read easily: tall rows, a mark, one tag, a fit ring.

## When not to use

- Dense data with many columns to compare.
- A pipeline by stage.

## Installation

```vue
import AccountsDatabase from '../.vitepress/theme/accounts-database/AccountsDatabase.vue'
import '../.vitepress/theme/margin-accounts-database.css'

<AccountsDatabase theme="margin" />
```

Mount inside Margin's scoped Bootstrap 6 token surface.

## Usage

```vue
<AccountsDatabase theme="margin" @open="onOpen" @navigate="onNavigate" />
```

## API reference

- `accounts`: rows with signal, people, growth, found time, and fit.
- `loading` / `empty`: gray rows or No accounts yet.
- `workspace`: string.
- `open`: emits the account.
- `navigate`: emits a sidebar label.

## Keyboard interactions

- `Tab` reaches company menu, Filter, column heads, the table as one stop, then pager.
- `↑` / `↓` move rows; `Home` / `End` jump ends.
- `Enter` or `Space` opens a row. `Enter` on a column head sorts.

## Accessibility

- Real table with `aria-sort`.
- Fit rings read as Fit N of 100.
- Names use `dir=auto`. Messy rows keep a letter mark, unknown tags, and dashes.

## Motion

- Soft row hover. A research-agent find may append after a delay unless reduced motion is set.

## Responsive behavior

- Narrow containers hide Found and scroll the table.
- `375px`: work area stacks; controls stay 44px.

## Notes for AI

### Intelligent UI composition

Accounts database is an airy research table with signal tags, fit rings, filters, and a work-area detail tab.

#### Minimal composition & defaults

- Default: `<AccountsDatabase />` at `/margin/examples/accounts-database` with the bundled synthetic accounts.
- Keep the real table, single tab-stop rows, and fit ring labels; do not replace them with a card list.

#### Streaming & local state preservation

- A live found account may append; keep sort, filters, page, and open tabs when rows update.
- Messy rows stay readable: missing names, unknown signals, dashes, and clamped fit scores.

#### Sandboxed, host-gated actions

- `open` emits the account; the preview opens a local work-area tab.
- Add to list and Open account are intents. The host decides CRM writes.
