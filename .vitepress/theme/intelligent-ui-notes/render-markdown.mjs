/**
 * Render Intelligent UI pilot notes for margin/agent-instructions/*.md
 * @param {{ lead?: string, sections: { id: string, title: string, items: string[] }[] }} spec
 */
export function intelligentUiNotesMarkdown(spec) {
  const lead =
    spec.lead ??
    'Compose this surface using Intelligent UI principles (library defaults first, stable interaction state while data arrives, intent-only actions gated by the host).'
  const lines = ['', '### Intelligent UI composition', '', lead, '']
  for (const section of spec.sections) {
    lines.push(`#### ${section.title}`, '')
    for (const item of section.items) {
      lines.push(`- ${item}`)
    }
    lines.push('')
  }
  return lines.join('\n').trimEnd()
}