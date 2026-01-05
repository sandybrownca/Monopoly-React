import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import MonopolyGame from './MonopolyGame';
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <MonopolyGame />
  </StrictMode>,
)
