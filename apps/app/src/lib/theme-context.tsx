import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'

export type ColorMode = 'light' | 'dark' | 'system'
export type RadiusScale = 'none' | 'compact' | 'soft' | 'rounded'

export const palettes = [
  {
    id: 'default',
    name: 'Schoolar',
    description: 'Bleu net et sarcelle, sobre pour le travail quotidien.',
    colors: {
      primary: 'hsl(243 75% 59%)',
      secondary: 'hsl(187 92% 36%)',
      accent: 'hsl(209 92% 36%)',
    },
  },
  {
    id: 'trust',
    name: 'Trust',
    description: 'Bleus institutionnels pour une ambiance administrative.',
    colors: {
      primary: 'oklch(54.6% 0.245 262.881)',
      secondary: 'oklch(62.3% 0.214 259.815)',
      accent: 'oklch(70.7% 0.165 254.624)',
    },
  },
  {
    id: 'nature',
    name: 'Nature',
    description: 'Verts frais pour une interface calme et vivante.',
    colors: {
      primary: 'oklch(62.7% 0.194 149.214)',
      secondary: 'oklch(72.3% 0.219 149.579)',
      accent: 'oklch(79.2% 0.209 151.711)',
    },
  },
  {
    id: 'water',
    name: 'Water',
    description: 'Bleu aquatique, clair et lisible.',
    colors: {
      primary: 'hsl(209 50% 48%)',
      secondary: 'hsl(187 75% 42%)',
      accent: 'hsl(199 89% 48%)',
    },
  },
  {
    id: 'spring',
    name: 'Spring',
    description: 'Vert lumineux avec accents optimistes.',
    colors: {
      primary: 'oklch(64.8% 0.2 131.684)',
      secondary: 'oklch(72.3% 0.219 149.579)',
      accent: 'oklch(70.5% 0.213 47.604)',
    },
  },
  {
    id: 'fire',
    name: 'Fire',
    description: 'Rouge énergique pour les équipes qui veulent du contraste.',
    colors: { primary: 'hsl(2 85% 47%)', secondary: 'hsl(25 95% 53%)', accent: 'hsl(43 96% 56%)' },
  },
  {
    id: 'air',
    name: 'Air',
    description: 'Orange vif et tons légers, proche du style DealConnect.',
    colors: {
      primary: 'hsl(15 100% 48%)',
      secondary: 'hsl(187 92% 36%)',
      accent: 'hsl(209 92% 36%)',
    },
  },
  {
    id: 'romance',
    name: 'Romance',
    description: 'Rose profond, utile pour différencier une école ou un espace.',
    colors: {
      primary: 'oklch(58.6% 0.253 17.585)',
      secondary: 'oklch(64.5% 0.246 16.439)',
      accent: 'oklch(70.4% 0.191 22.216)',
    },
  },
  {
    id: 'spotify',
    name: 'Spotify',
    description: 'Vert franc et contraste moderne.',
    colors: {
      primary: 'hsl(141 73% 35%)',
      secondary: 'hsl(160 84% 39%)',
      accent: 'hsl(187 75% 42%)',
    },
  },
  {
    id: 'winter',
    name: 'Winter',
    description: 'Bleu froid, discret et professionnel.',
    colors: {
      primary: 'oklch(60.9% 0.126 221.723)',
      secondary: 'oklch(62.3% 0.214 259.815)',
      accent: 'oklch(70.7% 0.165 254.624)',
    },
  },
  {
    id: 'earth',
    name: 'Earth',
    description: 'Vert profond et tons stables pour un environnement posé.',
    colors: {
      primary: 'hsl(149 54% 30%)',
      secondary: 'oklch(62.3% 0.214 259.815)',
      accent: 'oklch(70.7% 0.165 254.624)',
    },
  },
  {
    id: 'energy',
    name: 'Energy',
    description: 'Jaune-orangé pour signaler une interface plus active.',
    colors: {
      primary: 'oklch(66.6% 0.179 58.318)',
      secondary: 'hsl(25 95% 53%)',
      accent: 'hsl(43 96% 56%)',
    },
  },
  {
    id: 'passion',
    name: 'Passion',
    description: 'Rouge affirmé avec une présence forte.',
    colors: {
      primary: 'oklch(57.7% 0.245 27.325)',
      secondary: 'oklch(64.5% 0.246 16.439)',
      accent: 'oklch(70.4% 0.191 22.216)',
    },
  },
  {
    id: 'mystery',
    name: 'Mystery',
    description: 'Violet distinctif pour une identité plus expressive.',
    colors: {
      primary: 'oklch(55.8% 0.288 302.321)',
      secondary: 'oklch(62.3% 0.214 259.815)',
      accent: 'oklch(70.7% 0.165 254.624)',
    },
  },
  {
    id: 'oz',
    name: 'Oz',
    description: 'Violet électrique avec contraste moderne.',
    colors: {
      primary: 'oklch(51.1% 0.262 276.966)',
      secondary: 'oklch(62.3% 0.214 259.815)',
      accent: 'oklch(70.7% 0.165 254.624)',
    },
  },
  {
    id: 'claude',
    name: 'Claude',
    description: 'Orange brun, chaleureux et éditorial.',
    colors: {
      primary: 'hsl(22 100% 40%)',
      secondary: 'hsl(25 33% 33%)',
      accent: 'hsl(15 100% 48%)',
    },
  },
  {
    id: 'caffeine',
    name: 'Caffeine',
    description: 'Tons café sobres pour une interface dense et calme.',
    colors: {
      primary: 'hsl(25 33% 33%)',
      secondary: 'hsl(22 100% 40%)',
      accent: 'oklch(66.6% 0.179 58.318)',
    },
  },
] as const

export type PaletteId = (typeof palettes)[number]['id']

interface ThemeContextValue {
  mode: ColorMode
  palette: PaletteId
  radius: RadiusScale
  palettes: typeof palettes
  setMode: (mode: ColorMode) => void
  setPalette: (palette: PaletteId) => void
  setRadius: (radius: RadiusScale) => void
}

const ThemeContext = createContext<ThemeContextValue | null>(null)
export const modeStorageKey = 'sky-schoolar.color-mode'
export const paletteStorageKey = 'sky-schoolar.palette'
export const radiusStorageKey = 'sky-schoolar.radius'

export const radiusTokens: Record<
  RadiusScale,
  {
    radius: string
    uiRadius: string
    cardRadius: string
    checkboxRadius: string
  }
> = {
  none: {
    radius: '0',
    uiRadius: '0',
    cardRadius: '0',
    checkboxRadius: '0',
  },
  compact: {
    radius: '0.375rem',
    uiRadius: '0.375rem',
    cardRadius: '0.5rem',
    checkboxRadius: '0.1875rem',
  },
  soft: {
    radius: '0.625rem',
    uiRadius: '0.625rem',
    cardRadius: '0.75rem',
    checkboxRadius: '0.25rem',
  },
  rounded: {
    radius: '1rem',
    uiRadius: '1rem',
    cardRadius: '1.25rem',
    checkboxRadius: '0.375rem',
  },
}

export const isPaletteId = (value: string | null): value is PaletteId =>
  palettes.some(palette => palette.id === value)

export const isRadiusScale = (value: string | null): value is RadiusScale =>
  value === 'none' || value === 'compact' || value === 'soft' || value === 'rounded'

export const isColorMode = (value: string | null): value is ColorMode =>
  value === 'light' || value === 'dark' || value === 'system'

function getSystemMode() {
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

function persistThemePreference(key: string, value: string) {
  window.localStorage.setItem(key, value)
  document.cookie = `${key}=${value}; path=/; max-age=31536000; samesite=lax`
}

export function ThemeProvider({
  children,
  initialMode = 'light',
  initialPalette = 'default',
  initialRadius = 'soft',
}: {
  children: ReactNode
  initialMode?: ColorMode
  initialPalette?: PaletteId
  initialRadius?: RadiusScale
}) {
  const [mode, setModeState] = useState<ColorMode>(initialMode)
  const [palette, setPaletteState] = useState<PaletteId>(initialPalette)
  const [radius, setRadiusState] = useState<RadiusScale>(initialRadius)

  useEffect(() => {
    const applyTheme = () => {
      const resolvedMode = mode === 'system' ? getSystemMode() : mode
      document.documentElement.dataset.palette = palette
      document.documentElement.classList.toggle('dark', resolvedMode === 'dark')
    }

    applyTheme()

    if (mode !== 'system') return
    const media = window.matchMedia('(prefers-color-scheme: dark)')
    media.addEventListener('change', applyTheme)
    return () => media.removeEventListener('change', applyTheme)
  }, [mode, palette])

  useEffect(() => {
    const tokens = radiusTokens[radius]
    const root = document.documentElement
    root.dataset.radius = radius
    root.style.setProperty('--radius', tokens.radius)
    root.style.setProperty('--ui-radius', tokens.uiRadius)
    root.style.setProperty('--card-radius', tokens.cardRadius)
    root.style.setProperty('--checkbox-radius', tokens.checkboxRadius)
  }, [radius])

  const value = useMemo<ThemeContextValue>(
    () => ({
      mode,
      palette,
      radius,
      palettes,
      setMode: nextMode => {
        setModeState(nextMode)
        persistThemePreference(modeStorageKey, nextMode)
      },
      setPalette: nextPalette => {
        setPaletteState(nextPalette)
        persistThemePreference(paletteStorageKey, nextPalette)
      },
      setRadius: nextRadius => {
        setRadiusState(nextRadius)
        persistThemePreference(radiusStorageKey, nextRadius)
      },
    }),
    [mode, palette, radius],
  )

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}

export function useTheme() {
  const context = useContext(ThemeContext)
  if (!context) {
    throw new Error('useTheme must be used inside ThemeProvider')
  }
  return context
}
