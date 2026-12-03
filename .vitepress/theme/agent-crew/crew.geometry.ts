import type { CrewAgent } from './crew.model'

export const CARD_W = 300
export const LEAF_W = 272
export const CARD_H = 152
export const CARD_H_COMPACT = 120
export const ROW_GAP = 54
export const COL_GAP = 32
export const SUB_GAP = 24
export const STACK_GAP = 16
export const LEAF_INDENT = 32
export const RAIL_OFFSET = 20
export const LEAF_ANCHOR_Y = 33
export const RAIL = 12
export const TOP_PAD = 24
export const SIDE_PAD = 16
export const BOTTOM_PAD = 32
export const LIST_BREAKPOINT = 520

export function treeScaleForWidth(stageWidth: number, layoutWidth: number): number {
  if (stageWidth <= 0 || layoutWidth <= 0) return 1
  return Math.min(1, stageWidth / layoutWidth)
}

export interface CrewRect { id: string; left: number; top: number; width: number; height: number; level: number }
export type LayoutMode = 'tree' | 'list'

export function hasTray(agent: Pick<CrewAgent, 'tools' | 'last'>): boolean {
  return agent.tools.length > 0 || Boolean(agent.last)
}

export function cardHeight(agent: Pick<CrewAgent, 'tools' | 'last'>): number {
  return hasTray(agent) ? CARD_H : CARD_H_COMPACT
}

function walk(root: CrewAgent, level = 0, out: Array<{ agent: CrewAgent; level: number }> = []) {
  out.push({ agent: root, level })
  for (const child of root.children ?? []) walk(child, level + 1, out)
  return out
}

function subtreeColumnWidth(node: CrewAgent, depthFromCol = 0): number {
  let maxRight = depthFromCol === 0 ? CARD_W : depthFromCol * LEAF_INDENT + LEAF_W
  for (const child of node.children ?? []) {
    maxRight = Math.max(maxRight, subtreeColumnWidth(child, depthFromCol + 1))
  }
  return maxRight
}

export function layoutTree(
  root: CrewAgent,
  mode: LayoutMode,
  width = 960,
): { rects: CrewRect[]; height: number; width: number } {
  const rects: CrewRect[] = []
  if (mode === 'list') {
    let y = 16
    for (const { agent, level } of walk(root)) {
      const h = cardHeight(agent)
      const indent = Math.min(level, 2) * 14
      rects.push({
        id: agent.id,
        left: SIDE_PAD + indent,
        top: y,
        width: Math.max(200, width - SIDE_PAD * 2 - indent),
        height: h,
        level,
      })
      y += h + 12
    }
    return { rects, height: y + 16, width }
  }

  const rootH = cardHeight(root)
  const children = root.children ?? []
  const colWidths = children.map(child => subtreeColumnWidth(child, 0))
  const totalChildWidth = colWidths.reduce((sum, w) => sum + w, 0) + Math.max(0, children.length - 1) * COL_GAP
  const contentWidth = Math.max(CARD_W, totalChildWidth)
  const stageW = Math.max(width, contentWidth + SIDE_PAD * 2)

  const colStart = Math.max(SIDE_PAD, (stageW - totalChildWidth) / 2)
  const childTop = TOP_PAD + rootH + ROW_GAP

  let leadLeft = Math.max(SIDE_PAD, (stageW - CARD_W) / 2)
  if (children.length > 0) {
    const firstCenter = colStart + CARD_W / 2
    let lastColLeft = colStart
    for (let i = 0; i < children.length - 1; i++) lastColLeft += colWidths[i] + COL_GAP
    const lastCenter = lastColLeft + CARD_W / 2
    leadLeft = Math.max(SIDE_PAD, (firstCenter + lastCenter) / 2 - CARD_W / 2)
  }

  rects.push({ id: root.id, left: leadLeft, top: TOP_PAD, width: CARD_W, height: rootH, level: 0 })

  const placeStackedDescendants = (parent: CrewAgent, parentLeft: number, parentBottom: number, level: number): number => {
    let cursorY = parentBottom
    const kids = parent.children ?? []
    for (let i = 0; i < kids.length; i++) {
      const kid = kids[i]
      const kidTop = cursorY + (i === 0 ? SUB_GAP : STACK_GAP)
      const kidLeft = parentLeft + LEAF_INDENT
      const kidH = cardHeight(kid)
      rects.push({ id: kid.id, left: kidLeft, top: kidTop, width: LEAF_W, height: kidH, level })
      cursorY = placeStackedDescendants(kid, kidLeft, kidTop + kidH, level + 1)
    }
    return cursorY
  }

  let colLeft = colStart
  for (let i = 0; i < children.length; i++) {
    const child = children[i]
    const childH = cardHeight(child)
    rects.push({ id: child.id, left: colLeft, top: childTop, width: CARD_W, height: childH, level: 1 })
    placeStackedDescendants(child, colLeft, childTop + childH, 2)
    colLeft += colWidths[i] + COL_GAP
  }

  const maxRight = Math.max(...rects.map(r => r.left + r.width), CARD_W)
  const maxBottom = Math.max(...rects.map(r => r.top + r.height), TOP_PAD + rootH)
  return {
    rects,
    height: maxBottom + BOTTOM_PAD,
    width: Math.max(width, maxRight + SIDE_PAD),
  }
}

export function anchorParent(rect: CrewRect) {
  return { x: rect.left + rect.width / 2, y: rect.top + rect.height }
}

export function anchorChild(rect: CrewRect) {
  return { x: rect.left + rect.width / 2, y: rect.top }
}

/** Rounded elbow connector between parent and child card anchors. */
export function wirePath(parent: CrewRect, child: CrewRect, level: number): string {
  const f = (n: number) => n.toFixed(1)
  if (level >= 1) {
    const startX = parent.left + RAIL_OFFSET
    const startY = parent.top + parent.height - 2
    const endX = child.left + 1
    const endY = child.top + Math.min(LEAF_ANCHOR_Y, child.height / 2)
    const dx = Math.max(0, endX - startX)
    const dy = Math.max(0, endY - startY)
    const r = Math.min(8, dx, dy)
    if (dx < 1) return `M ${f(startX)} ${f(startY)} V ${f(endY)}`
    return `M ${f(startX)} ${f(startY)} V ${f(endY - r)} Q ${f(startX)} ${f(endY)} ${f(startX + r)} ${f(endY)} H ${f(endX)}`
  }
  const p = { x: parent.left + parent.width / 2, y: parent.top + parent.height - 2 }
  const c = { x: child.left + child.width / 2, y: child.top + 1 }
  const midY = p.y + Math.max(16, (c.y - p.y) / 2)
  if (Math.abs(p.x - c.x) < 1) return `M ${f(p.x)} ${f(p.y)} V ${f(c.y)}`
  const dir = c.x > p.x ? 1 : -1
  const bend = Math.min(RAIL, Math.abs(c.x - p.x) / 2, Math.abs(midY - p.y), Math.abs(c.y - midY))
  const elbowX = p.x + dir * bend
  const elbowX2 = c.x - dir * bend
  return `M ${f(p.x)} ${f(p.y)} V ${f(midY - bend)} Q ${f(p.x)} ${f(midY)} ${f(elbowX)} ${f(midY)} H ${f(elbowX2)} Q ${f(c.x)} ${f(midY)} ${f(c.x)} ${f(midY + bend)} V ${f(c.y)}`
}

export function childWires(root: CrewAgent, rects: CrewRect[]): Array<{ parent: string; child: string; d: string; level: number }> {
  const map = new Map(rects.map(r => [r.id, r]))
  const edges: Array<{ parent: string; child: string; d: string; level: number }> = []
  const visit = (node: CrewAgent, level: number) => {
    const parent = map.get(node.id)
    if (!parent) return
    for (const child of node.children ?? []) {
      const childRect = map.get(child.id)
      if (childRect) edges.push({ parent: node.id, child: child.id, d: wirePath(parent, childRect, level), level })
      visit(child, level + 1)
    }
  }
  visit(root, 0)
  return edges
}