import { Theme } from './types'

const primaryScale = {
  50: '#0b1214',
  100: '#0f1a1d',
  200: '#142326',
  300: '#1a2f33',
  400: '#203c43',
  500: '#2f545e',
  600: '#3f6f7b',
  700: '#4f8b99',
  800: '#5ea8b8',
  900: '#72c3d4',
  950: '#8fe3f2'
}

const blackScale = {
  50: '#0a0b0d',
  100: '#0f1116',
  200: '#141720',
  300: '#191d29',
  400: '#1f2433',
  500: '#272d3f',
  600: '#323a50',
  700: '#404a64',
  800: '#505d7d',
  900: '#617097',
  950: '#7386b1'
}

export const monoDarkTheme: Theme = {
  id: 'mono-dark',
  name: 'Mono',
  description: 'Monochrome black and white',
  isDark: true,
  colors: {
    primary: primaryScale,
    secondary: blackScale,
    background: {
      base: '#060708',
      surface: '#0b0d12',
      elevated: '#11151c'
    },
    text: {
      primary: '#f2f4f7',
      secondary: '#b3bac6',
      muted: '#7f8796',
      inverse: '#0a0b0d'
    },
    border: {
      default: '#202430',
      strong: '#2c3342',
      subtle: '#151922'
    },
    state: {
      success: '#74d1b2',
      warning: '#f2c57a',
      error: '#f07a7a',
      info: '#8cb7ff'
    }
  }
}

export const monoLightTheme: Theme = {
  ...monoDarkTheme,
  id: 'mono-light',
  isDark: false
}

export const defaultLightTheme = monoLightTheme
export const defaultDarkTheme = monoDarkTheme

export const themes: Theme[] = [monoLightTheme, monoDarkTheme]
export const lightThemes = themes.filter((t) => !t.isDark)
export const darkThemes = themes.filter((t) => t.isDark)

export function getThemeById(id: string): Theme | undefined {
  return themes.find((t) => t.id === id)
}

export function getThemeForMode(themeId: string, isDark: boolean): Theme | undefined {
  const baseThemeName = themeId.replace(/-light|-dark/, '')
  const suffix = isDark ? '-dark' : '-light'
  return getThemeById(`${baseThemeName}${suffix}`)
}
