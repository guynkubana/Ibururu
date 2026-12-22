import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './styles/global.css'
import HoldingApp from './HoldingApp.tsx'
import { followTabTheme } from './utils/themeFavicon'

followTabTheme()

/* The holding page on its own: what Vercel sends while the site is closed (see middleware.ts). */
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <HoldingApp />
  </StrictMode>,
)
