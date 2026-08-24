import type { SchoolBrandingSettings } from '~/entities/school-settings/types'

export function applySchoolBranding(branding: SchoolBrandingSettings) {
  const root = document.documentElement
  root.style.setProperty('--primary', branding.primaryColor)
  root.style.setProperty('--accent', branding.accentColor)
  root.style.setProperty('--font-sans', `"${branding.fontFamily}", sans-serif`)
}
