import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { en } from './i18n'

document.title = en.site.title
const descriptionMeta = document.querySelector<HTMLMetaElement>('meta[name="description"]')
if (descriptionMeta) {
  descriptionMeta.content = en.site.description
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
