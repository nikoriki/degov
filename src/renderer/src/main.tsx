import './assets/main.css'
import './i18n'

import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'

// Import themes and apply default theme before React renders
import { defaultDarkTheme } from './themes/themes'
import { applyTheme } from './themes/utils'

// Apply initial theme based on stored preference or system preference
// Apply default theme before React renders to prevent flash
applyTheme(defaultDarkTheme)

const rootElement = document.getElementById('root')!

createRoot(rootElement).render(
  <StrictMode>
    <App />
  </StrictMode>
)
