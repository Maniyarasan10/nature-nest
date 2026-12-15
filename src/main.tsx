import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import './index.css'
import App from './App.tsx'
import { BookingProvider } from './components/BookingProvider.tsx'
import { PageTransitionProvider } from './components/PageTransitionOverlay.tsx'
import { SmoothScrollProvider } from './components/SmoothScrollProvider.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <SmoothScrollProvider>
      <BookingProvider>
        <BrowserRouter basename={import.meta.env.BASE_URL}>
          <PageTransitionProvider>
            <App />
          </PageTransitionProvider>
        </BrowserRouter>
      </BookingProvider>
    </SmoothScrollProvider>
  </StrictMode>,
)
