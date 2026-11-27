import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './app/App'
import { estaDentroDeIframe } from './app/guardaDeIframe'

if (estaDentroDeIframe()) {
  document.body.textContent = 'Esta página não pode ser exibida dentro do preview.'
} else {
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <App />
    </StrictMode>,
  )
}
