import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/hanken-grotesk'
import App from './App'
import './index.css'
if (window.matchMedia('(display-mode: standalone)').matches || (navigator as Navigator & { standalone?: boolean }).standalone) document.documentElement.classList.add('standalone')
createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>)
