// Styles
import '@mdi/font/css/materialdesignicons.css'
import 'vuetify/styles'

// Vuetify
import { createVuetify } from 'vuetify'
import { VBtn } from 'vuetify/components'
import { getPreferredTheme } from './theme'

// Default colors + mitre brand colors
const mainTheme = {
  dark: false,
  colors: {
    header: '#424242',
    background: '#ffffff',
    surface: '#ffffff',
    link: '#1976d2',
    muted: '#526779',
    contributionCard: '#2D4862',
    'on-contributionCard': '#FFFFFF',
    primary: '#1BB0E6',
    primaryHover: '#11759A',
    secondary: '#4957b2',
    error: '#b00020',
    info: '#1BB0E6',
    darkInfo: '#179ECF',
    success: '#4caf50',
    warning: '#fb8c00',
    bruhus: '#fb8c00',
    blue: '#005B94',
    highlighter: '#FFF601',
    lightNavy: '#2D4862',
    mediumNavy: '#0E2F4F',
    darkNavy: '#0B2338',
    navy: '#0D2F4F',
    lightBlue: '#87DEFF',
    backgroundBlue: '#edf6fa',
    darkGray: '#7E8284',
    silver: '#D4D4D3',
    lightSilver: '#F1F3F4',
  },
}

const darkTheme = {
  dark: true,
  colors: {
    ...mainTheme.colors,
    background: '#101923',
    surface: '#192633',
    'on-background': '#E5EDF4',
    'on-surface': '#E5EDF4',
    link: '#87CEFA',
    muted: '#ADBFCE',
    contributionCard: '#203648',
    'on-contributionCard': '#E5EDF4',
    primaryHover: '#1687B0',
    secondary: '#AAB4FF',
    error: '#FF8A9A',
    darkInfo: '#65CFF5',
    blue: '#87CEFA',
    mediumNavy: '#B8D8F0',
    lightNavy: '#B0C9DF',
    backgroundBlue: '#203648',
    lightSilver: '#253544',
    silver: '#536575',
  },
}

const defaultTheme = getPreferredTheme()
document.documentElement.style.colorScheme = defaultTheme === 'darkTheme' ? 'dark' : 'light'

// https://vuetifyjs.com/en/introduction/why-vuetify/#feature-guides
export default createVuetify({
  aliases: {
    VAtlasBtnPrimary: VBtn,
    VAtlasBtnSecondary: VBtn,
  },
  defaults: {
    VAtlasBtnPrimary: {
      color: 'primary',
      variant: 'flat',
      class: 'atlas-btn-primary text-none',
    },
    VAtlasBtnSecondary: {
      color: 'primary',
      variant: 'outlined',
      class: 'atlas-btn-secondary text-none',
    },
  },
  theme: {
    defaultTheme,
    themes: {
      mainTheme,
      darkTheme,
    },
  },
  display: {
    mobileBreakpoint: 'sm',
  },
})
