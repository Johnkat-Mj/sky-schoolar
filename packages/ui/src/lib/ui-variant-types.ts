export type UiVariantIntentMap = {
  none: "none"
  default: "none"
  solid:
    | "primary"
    | "secondary"
    | "accent"
    | "success"
    | "destructive"
    | "warning"
    | "info"
    | "gray"
    | "neutral"
    | "none"
  soft:
    | "primary"
    | "secondary"
    | "accent"
    | "success"
    | "destructive"
    | "warning"
    | "info"
    | "gray"
    | "neutral"
    | "none"
  subtle:
    | "primary"
    | "secondary"
    | "accent"
    | "success"
    | "destructive"
    | "warning"
    | "info"
    | "gray"
    | "neutral"
    | "none"
  outline:
    | "primary"
    | "secondary"
    | "accent"
    | "success"
    | "destructive"
    | "warning"
    | "info"
    | "gray"
    | "neutral"
    | "none"
}

export type UiComponentVariant = keyof UiVariantIntentMap
export type UiComponentIntent<V extends UiComponentVariant> = UiVariantIntentMap[V]

export const defaultUiComponentIntents: {
  [K in UiComponentVariant]: UiComponentIntent<K>
} = {
  none: "none",
  default: "none",
  solid: "gray",
  soft: "gray",
  subtle: "gray",
  outline: "gray",
}

export function resolveIntent<V extends UiComponentVariant>(
  variant: V,
  intent?: UiComponentIntent<V>,
): UiComponentIntent<V> {
  return intent ?? (defaultUiComponentIntents[variant] as UiComponentIntent<V>)
}
