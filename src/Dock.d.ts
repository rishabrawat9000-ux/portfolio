import type { ReactNode } from 'react'

export type DockItem = {
  label?: string
  icon?: ReactNode
  onClick?: () => void
  separator?: boolean
}

export default function Dock(props: {
  items?: DockItem[]
  baseItemSize?: number
  magnification?: number
  distance?: number
  panelHeight?: number
  gap?: number
  roundness?: number
  accentColor?: string
}): ReactNode
