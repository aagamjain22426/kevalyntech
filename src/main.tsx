import { createRoot, hydrateRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App'
import './styles.css'
const root = document.getElementById('root')!
const page = (
  <BrowserRouter>
    <App />
  </BrowserRouter>
)
if (root.firstElementChild) hydrateRoot(root, page)
else createRoot(root).render(page)
