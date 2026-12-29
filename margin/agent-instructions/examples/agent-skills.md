# Agent skills — agent instructions

## Preview / Code

Route: `/margin/examples/agent-skills` (canonical URL: `https://templates.axeldiaz.com/margin/examples/agent-skills`).
Render `.vitepress/theme/agent-screens/AgentSkillsScreen.vue` with `.vitepress/theme/agent-screens/agent-skills.json`.

## When to use

- Showing what an agent knows how to do.
- Installing catalog skills and switching skills off without removing them.

## When not to use

- Permissions, memory, or connecting apps.

## Installation

```vue
import AgentSkillsScreen from '../.vitepress/theme/agent-screens/AgentSkillsScreen.vue'
import '../.vitepress/theme/margin-agent-screens.css'

<AgentSkillsScreen :definition="definition" theme="margin" />
```

## Usage

```vue
<AgentSkillsScreen :definition="definition" theme="margin" @navigate="onNavigate" />
```

## API reference

- `definition`: skills with category, source, enabled, uses, triggers, steps, needs.
- Events: `install`, `toggle`, `remove`, `create`, `select`, `navigate`.

## Keyboard interactions

- `J` / `K` or arrows move through Installed, then Discover.
- `/` focuses search; Left / Right move category filters.
- Space on a switch toggles the skill.

## Accessibility

- Each skill is a button named with description, source, usage, and Off when disabled.
- Install announces through a polite live region.

## Motion

- Install fills a ring, then the skill lands among yours; runs bars grow.
- Reduced motion fills the ring at once.

## Responsive behavior

- Skill tiles fill the container; one column on phones.
- 375px: no horizontal overflow; 44px targets; 16px search.

## Notes for AI

### Intelligent UI composition

Agent Skills lists installed skills and a discover catalog. Install, toggle, remove, and create are host-gated intents.

#### Minimal composition & defaults

- Default: `<AgentSkillsScreen :definition="definition" theme="margin" />`.
- Category filters come from the skills array; do not hard-code a second catalog.
- Keep `/margin/examples/agent-skills` aligned with `agent-skills.json`.

#### Streaming & local state preservation

- Search, category, and the selected skill stay local while the host patches uses or enabled.
- Install keeps a ring for at least 1.4s unless reduced motion is on.
- A created skill lands among yours and opens on the right.

#### Sandboxed, host-gated actions

- `install`, `toggle`, `remove`, and `create` emit intents only.
- Built-in skills can be turned off and stay installed.
- `navigate` may carry Permissions from What it needs.
