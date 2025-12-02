export type Position = {
  top: string | number,
  left: string | number
}
export type MousePosition = {
  clientX: number,
  clientY: number
}
export type Dimensions = {
  width: string | number,
  height: string | number
}

export type ResizeDirection =
  | "left-to-right"
  | "right-to-left"
  | "top-to-bottom"
  | "bottom-to-top"

export type PositionAndDimensions = {
  position: Position,
  dimensions: Dimensions
}

export interface Style {
  backgroundColor?: string,
  border?: string,
  borderColor?: string,
  borderRadius?: string | number
}

export interface ButtonStyle extends Style {
  activeBackgroundColor?: string,
  hoverBackgroundColor?: string
}