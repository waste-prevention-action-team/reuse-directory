import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'

import App from './components/App'
import ErrorBoundary from './components/ErrorBoundary'
import './style.css'

createRoot(document.getElementById('App')).render(
    <StrictMode>
        <ErrorBoundary
            fallback={
                <p className="message">
                    Something went wrong. <button type="button" onClick={() => window.location.reload()}>Reload</button>
                </p>
            }
        >
            <App />
        </ErrorBoundary>
    </StrictMode>
)
