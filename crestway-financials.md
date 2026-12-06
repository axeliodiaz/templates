---
aside: false
---
<script setup>
import CrestwayDashboard from './.vitepress/theme/CrestwayDashboard.vue'
</script>

# Crestway financials

Light-gray acquisition and multi-branch financial dashboard. Revenue, EBITDA, margin, synergies and integration spend sit above actual-versus-plan bars, expandable shortfall drivers and a branch overtime report.

Source-inspired recreation from [the reference post](https://x.com/nizamdesign/status/2107265832296353798?s=4). Built with local components. Reference portraits are replaced with initials and illustrative controls. All financial figures, dates, payroll details and company names are sample content, not the user's accounts.

<CrestwayDashboard />

## Local interactions

Select companies and metrics, inspect monthly EBITDA, expand variance drivers and create local issues. The Issues tab lists demo-created entries. Other sections, favorites and company/team controls are illustrative. No real financial, payroll, company, tracker or messaging action occurs.

Charts draw in on load. The shared layer adds a 4px entrance and color transitions on controls, without lifting cards: Crestway stays corporate. Reduced motion disables animation. Native dialogs support Escape. Layout stacks on narrow screens. Tokens are on `html[data-tpl="crestway"]` with `--m-hover: 0px`.


## Payment ticket

[Open the Crestway payment ticket demo](/crestway-financials/payment-ticket) for a synthetic payment confirmation as a perforated comprobante with ticket number, card preview, scan and tear-off stub in this template language.

## Agent orchestration

[Open the Crestway orchestration demo](/crestway-financials/agent-orchestration) for a simulated multi-agent run, trace, usage and events in this template language.


## Agent crew

[Open the Crestway agent crew demo](/crestway-financials/agent-crew) for a synthetic multi-agent tree with handoff connectors and read-only details in this template language.

## Agent toasts

[Open the Crestway agent toasts demo](/crestway-financials/agent-toasts) for synthetic agent results as toasts with a data graphic, in-place retry and a collapsible stack in this template language.
