import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { applyTheme } from './theme'

// Apply the saved color theme before rendering to avoid a flash of the default theme.
applyTheme(localStorage.getItem('threatcollab_theme'))

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
