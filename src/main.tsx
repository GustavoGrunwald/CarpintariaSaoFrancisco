import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import { ControleAcesso } from './components/ControleAcesso'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ControleAcesso />
  </StrictMode>,
)
