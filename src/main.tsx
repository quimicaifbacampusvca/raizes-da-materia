import React from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import {AccessibilityProvider} from './components/Accessibility'
import './components/accessibility.css'
import './style.css'

const root = document.getElementById('root')
if (!root) throw new Error('Elemento #root não encontrado')
createRoot(root).render(<React.StrictMode><AccessibilityProvider><App /></AccessibilityProvider></React.StrictMode>)
