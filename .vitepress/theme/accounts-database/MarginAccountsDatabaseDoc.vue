<script setup>
import ExampleScreenDoc from '../file-browser/ExampleScreenDoc.vue'
import MarginAccountsDatabaseDemo from './MarginAccountsDatabaseDemo.vue'
import definition from './accounts-database.json'
import { accountsDatabaseIntelligentUiSpec } from '../intelligent-ui-notes/accounts-database.mjs'

const intelligentUiSpec = accountsDatabaseIntelligentUiSpec('margin')
const usageSnippet = '<AccountsDatabase theme="margin" />'
const installSnippet = `import AccountsDatabase from './accounts-database/AccountsDatabase.vue'\nimport './margin-accounts-database.css'\n\n<AccountsDatabase theme="margin" />`
const schemaFields = [
  { field: 'accounts', role: 'Rows with signal, people, growth, found time, and fit.' },
  { field: 'companies', role: 'Company menu entries with marks.' },
  { field: 'pageSize', role: 'Rows per page.' },
]
</script>

<template>
  <ExampleScreenDoc
    surface="margin"
    preview-label="Margin · Accounts database"
    :definition="definition"
    json-path=".vitepress/theme/accounts-database/accounts-database.json"
    :schema-fields="schemaFields"
    :code-snippet="usageSnippet"
    structure-id="mg-accounts-database-structure"
    tabs-aria-label="Accounts database"
    :install-snippet="installSnippet"
    :usage-snippet="usageSnippet"
    :when-to-use="['A database of companies, people, or deals that an agent keeps filling.', 'Tables that should read easily: tall rows, a mark, one tag, a fit ring.']"
    :when-not-to-use="['Dense data with many columns to compare.', 'A pipeline by stage.']"
    :api-rows="[
      ['accounts', 'Account[]', 'fixture', 'Name, country, signal, people, growth, found hours, fit, and detail fields.'],
      ['loading', 'boolean', 'false', 'Gray rows.'],
      ['empty', 'boolean', 'false', 'No accounts yet.'],
      ['workspace', 'string', 'Northline', 'Workspace in the sidebar.'],
      ['open', '(account)', '—', 'Fired when a row or Open account is used.'],
      ['navigate', '(label: string)', '—', 'Sidebar item label.'],
    ]"
    :keyboard="[
      'Tab reaches the company menu, Filter, column heads, the table as one stop, then Previous and Next page.',
      '↑ / ↓ move rows; Home / End jump to the first or last row on the page.',
      'Enter or Space on a row opens the account tab. Enter on a column head sorts, again to reverse.',
    ]"
    :accessibility="[
      'A real table with column headers; the sorted column carries aria-sort.',
      'Fit rings read out as Fit 92 of 100. Filter announces how many filters are set.',
      'Rows are a single Tab stop. Names use dir=auto. Messy rows keep a letter mark, gray unknown tags, and dashes.',
    ]"
    motion="Rows and buttons take a soft hover. A research-agent find can append after a short delay. Reduced motion disables hover movement and the delayed append still appears without animation."
    :responsive="[
      'The table scrolls sideways when the container is narrow. On small containers Found gives way.',
      'At 375px the work area stacks under the table and controls stay 44px.',
    ]"
    :ai-notes="['Keep /margin/examples/accounts-database aligned with accounts-database.json.', 'Do not drop the messy-data rows; they document resilience.']"
    :intelligent-ui-spec="intelligentUiSpec"
  >
    <MarginAccountsDatabaseDemo />
  </ExampleScreenDoc>
</template>
