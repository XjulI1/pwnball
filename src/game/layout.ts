/** Where the panel goes: beside the table or above it. */
export type PanelPlacement = 'side' | 'top'

const MIN_SIDE_WIDTH = 720

/** Panel beside the table on a wide enough landscape window, above it otherwise. */
export function panelPlacement(width: number, height: number): PanelPlacement {
  return width >= MIN_SIDE_WIDTH && width >= height ? 'side' : 'top'
}
