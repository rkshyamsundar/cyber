import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import '@fontsource/fraunces/500.css'
import '@fontsource/fraunces/600.css'
import '@fontsource/fraunces/500-italic.css'
import '@fontsource/manrope/400.css'
import '@fontsource/manrope/500.css'
import '@fontsource/manrope/700.css'
import '@fontsource/jetbrains-mono/500.css'
import './styles/tokens.css'
import App from './App.jsx'
import { ThemeProvider } from './context/ThemeContext.jsx'
import { SimpleModeProvider } from './context/SimpleModeContext.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <ThemeProvider>
        <SimpleModeProvider>
          <App />
        </SimpleModeProvider>
      </ThemeProvider>
    </BrowserRouter>
  </StrictMode>,
)
