import { createRoot } from 'react-dom/client'
import 'leaflet/dist/leaflet.css'
import './styles/tokens.css'
import './styles/global.css'
import './styles/darkMode.css'
import App from './App.tsx'

createRoot(document.getElementById('root')!).render(
  <App />,
)
