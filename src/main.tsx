import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { receiveShared } from './store/songs'
import { keepScreenOn } from './wakeLock'

receiveShared()
keepScreenOn()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
