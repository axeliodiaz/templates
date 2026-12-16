const COMMON_MOTION =
  'Panel and control transitions use <code>var(--motion-duration)</code>. Entrance motion respects <code>prefers-reduced-motion: reduce</code> (instant or disabled tweens).'
const COMMON_A11Y =
  'Preserve visible focus rings (<code>outline: 2px solid #6389ea; outline-offset: 3px</code>), text labels, and keyboard order.'
const COMMON_RESPONSIVE =
  'Layouts collapse to a single column below ~860px without horizontal scrolling; controls wrap cleanly.'
const COMMON_AI =
  'Treat previews as synthetic fixtures only. Keep copy and state deterministic for screenshots and agent harnesses.'

/** @type {Record<string, object>} */
export const MARGIN_STUDIO_COMPONENT_DOCS = {
  gauges: {
    intro:
      'Radial and linear gauge lab themed with Margin tokens. Drop a single chart surface into analytics or status panels.',
    whenToUse: ['Show one or a small set of KPI gauges with shared theming.', 'Reuse Felix chart contracts with Margin colors.'],
    whenNotToUse: ['Do not use for full dashboard grids — compose an Example instead.', 'Avoid mixing unrelated chart types without a layout wrapper.'],
    install: `import GaugeLab from './GaugeLab.vue'`,
    apiRows: [['theme', 'Token preset; use <code>margin</code> on Margin routes.']],
    keyboard: [['Tab', 'Move between interactive gauge controls when present.']],
    motion:
      'Gauge fills animate on mount; progress tweens use chart motion helpers. Under reduced motion, values render without tweening.',
    componentsUsed: null,
  },
  calendar: {
    intro: 'Month grid calendar chrome with segmented day/week/month/agenda controls and fictitious events.',
    whenToUse: ['Embed a calendar month view inside scheduling or ops surfaces.', 'Show how Margin tokens style calendar density and selection.'],
    whenNotToUse: ['Not a full scheduling backend — wire your own event source.', 'Use a composition Example for an entire scheduling product screen.'],
    install: `import MarginCalendarDemo from './margin-demos/MarginCalendarDemo.vue'`,
    apiRows: [['(static demo)', 'Presentational markup; mount as-is or restyle cells via calendar.css tokens.']],
    keyboard: [['Tab', 'Reach segmented view switches when wired as buttons in your fork.']],
    motion: COMMON_MOTION,
    componentsUsed: null,
  },
  messaging: {
    intro: 'Split inbox + thread layout for contractor-style messaging with pills, bubbles, and suggested replies.',
    whenToUse: ['Drop a messaging shell next to CRM or quote workflows.', 'Show list + detail reading patterns on Margin tokens.'],
    whenNotToUse: ['Not a full chat product — no presence, attachments API, or delivery receipts.'],
    install: `import MarginMessagingDemo from './margin-demos/MarginMessagingDemo.vue'`,
    apiRows: [['(static demo)', 'Self-contained Vue template; replace copy and avatars in your app.']],
    keyboard: [['Tab', 'Follow DOM order through list rows and composer actions when made interactive.']],
    motion: COMMON_MOTION,
    componentsUsed: null,
  },
  'node-flow': {
    intro: 'Node-based automation builder with triggers, AI steps, branches, and actions plus local run simulation.',
    whenToUse: ['Model CRM or ops automations as a node canvas.', 'Demonstrate branch rows and edge routing per outcome.'],
    whenNotToUse: ['Not a persisted workflow engine — simulation is local only.'],
    install: `import NodeFlow from './NodeFlow.vue'`,
    apiRows: [['(canvas)', 'Internal graph state; extend by editing seed nodes/edges or wiring persistence.']],
    keyboard: [['Tab', 'Focus nodes and toolbar controls.'], ['Enter / Space', 'Activate run or selection actions.']],
    motion: 'Run simulation highlights nodes and edges in sequence; reduced motion skips delays between steps.',
    componentsUsed: null,
  },
  'workflow-progress': {
    intro: 'Vertical workflow stepper with animated connector, nested substeps, and approval pause states.',
    whenToUse: ['Show long-running agent or ops workflows with clear phase progression.', 'Pair with Margin theme tokens via the theme prop.'],
    whenNotToUse: ['Do not replace a full task system — no persistence or SLA timers.'],
    install: `import WorkflowProgress from './WorkflowProgress.vue'`,
    apiRows: [['theme', 'Preset key (use <code>margin</code>). Drives CSS variables for colors and radii.']],
    keyboard: [['Tab', 'Reach Start / Approve controls on the demo surface.']],
    motion:
      'Connector draw, active pulse, and sub-step shimmer respect theme motion; simulation timers become instant when reduced motion is on.',
    componentsUsed: null,
  },
  'decision-tree': {
    intro: 'Interactive decision columns for agent approval queues with commit and back navigation.',
    whenToUse: ['Walk operators through branching approvals with visible breadcrumbs.', 'Local-only queue simulation with sample decisions JSON.'],
    whenNotToUse: ['Not for read-only policy docs — requires choice interaction.'],
    install: `import DecisionTree from './DecisionTree.vue'\nimport './decision-tree.css'`,
    apiRows: [
      ['decisions', 'Array of Decision trees (id, options, children).'],
      ['phase', "<code>'queue'</code> | <code>'approved'</code> | <code>'empty'</code>"],
      ['initialPath', 'Optional pre-selected option ids.'],
      ['autoAdvance', 'Boolean; auto-continue queue between decisions (default true).'],
      ['showLog', 'Show text log of steps (default false).'],
    ],
    keyboard: [['Arrow keys / Tab', 'Move across options per column implementation.'], ['Enter', 'Commit a leaf choice.']],
    motion: 'Columns slide on advance; reduced motion disables column transitions.',
    componentsUsed: null,
  },
  dependencies: {
    intro: 'Task dependency graph listing blocks, review gates, and shared outputs for a launch scenario.',
    whenToUse: ['Explain dependency kinds on a realistic project board.', 'Toggle scenario between launch and studio datasets.'],
    whenNotToUse: ['Not a full Gantt — single list graph without drag editing.'],
    install: `import DependencyGraph from './DependencyGraph.vue'`,
    apiRows: [['scenario', "<code>'launch'</code> (default) or <code>'studio'</code> — swaps fixture rows."]],
    keyboard: [['Tab', 'Focus rows and badges when interactive affordances are enabled.']],
    motion: COMMON_MOTION,
    componentsUsed: null,
  },
  'log-entry': {
    intro: 'Multi-tab wellness-style log entry (water, mood, weight, meal) with animated save feedback.',
    whenToUse: ['Quick logging UI with tabs, units, and a rolling activity list.', 'Demonstrate Margin-themed form density.'],
    whenNotToUse: ['Not medical-grade logging — fictitious metrics only.'],
    install: `import QanunLog from './QanunLog.vue'`,
    apiRows: [['theme', 'Theme token map key; use <code>margin</code> on Margin routes.']],
    keyboard: [['Tab', 'Move across tabs, unit toggles, and Save.']],
    motion: 'Uses motion one library for card entrance and save toast; honors prefers-reduced-motion.',
    componentsUsed: null,
  },
}

export const MARGIN_STUDIO_EXAMPLE_COPY = {
  intro: (title) =>
    `${title} is a **composition example**: a full screen built from several Margin-adaptable modules and dashboard chrome. Fictitious data only.`,
  componentsUsed: {
    'ops-dashboard': ['[Gauges](/margin/gauges)', '[Module tables](/margin/modules/tables)', 'Ops dashboard shell (`OpsDashboard.vue`)'],
    'waste-dashboard': ['Dashboard shell (`WasteDashboard.vue`)', '[Patterns · KPI](/margin/patterns/kpi)'],
    'project-dashboard': ['[Progress tracker](/margin/progress-tracker)', 'Project dashboard shell (`ProjectDash.vue`)'],
    forecast: ['[Patterns · Forecast](/margin/patterns/forecast)', 'Forecast dashboard shell (`ForecastDash.vue`)'],
    'order-view': ['[Empty state](/margin/empty-state)', 'Order detail shell (`OrderView.vue`)'],
    blocks: ['[Patterns · Insight card](/margin/patterns/insight)', 'Shadcn block grid (`ShadcnBlocks.vue`)'],
    'sales-dashboard': ['[Number ticker](/margin/number-ticker)', 'Sales dashboard shell (`SalesDash.vue`)'],
    'ap-dashboard': ['[Module tables](/margin/modules/tables)', 'AP dashboard shell (`ClearbillDash.vue`)'],
    'workflow-ops': ['[Workflow progress](/margin/workflow-progress)', '[Flow builder](/margin/flow-builder)'],
    projects: ['[Dependency graph](/margin/dependencies)', 'Project workspace shell (`ProjectWorkspace.vue`)'],
    finance: ['[Gauges](/margin/gauges)', 'Finance dashboard shell (`FinanceDashboard.vue`)'],
    reports: ['[Patterns · Heatmap](/margin/patterns/heatmap)', 'Reports dashboard shell (`ReportsDashboard.vue`)'],
    shipping: ['Order fulfillment shell (`ShippingLabel.vue`)'],
    pricing: ['[Segmented control](/margin/segmented-control)', 'Pricing page shell (`PricingPage.vue`)'],
  },
}

export { COMMON_MOTION, COMMON_A11Y, COMMON_RESPONSIVE, COMMON_AI }