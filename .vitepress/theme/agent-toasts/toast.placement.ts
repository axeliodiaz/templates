export type ToastAnchor = 'bottom-right' | 'bottom-center' | 'top-right'

export type ToastPlacementId =
  | 'stage-bottom-right'
  | 'stage-bottom-center'
  | 'stage-top-right'
  | 'viewport-bottom-right'
  | 'viewport-bottom-center'
  | 'viewport-top-right'

export type ToastPlacement = {
  id: ToastPlacementId
  label: string
  mode: 'stage' | 'viewport'
  anchor: ToastAnchor
}

export const placementOptions: ToastPlacement[] = [
  { id: 'stage-bottom-right', label: 'In stage · bottom right', mode: 'stage', anchor: 'bottom-right' },
  { id: 'stage-bottom-center', label: 'In stage · bottom center', mode: 'stage', anchor: 'bottom-center' },
  { id: 'stage-top-right', label: 'In stage · top right', mode: 'stage', anchor: 'top-right' },
  { id: 'viewport-bottom-right', label: 'Viewport · bottom right', mode: 'viewport', anchor: 'bottom-right' },
  { id: 'viewport-bottom-center', label: 'Viewport · bottom center', mode: 'viewport', anchor: 'bottom-center' },
  { id: 'viewport-top-right', label: 'Viewport · top right', mode: 'viewport', anchor: 'top-right' },
]

export function resolvePlacement(id: ToastPlacementId): ToastPlacement {
  return placementOptions.find(p => p.id === id) ?? placementOptions[0]
}