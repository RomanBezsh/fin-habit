import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { backButton, init, isTMA } from '@tma.js/sdk'

import App from '@/app/App'
import '@/app/styles/index.css'

if (isTMA()) {
    try {
        init()
        if (backButton.isSupported()) backButton.mount()
    } catch (error) {
        console.warn('Could not initialize Telegram navigation', error)
    }
}

createRoot(document.getElementById('root')!).render(
    <StrictMode>
        <App />
    </StrictMode>,
)
