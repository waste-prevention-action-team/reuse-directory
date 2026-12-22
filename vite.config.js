import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// Every outside host the site uses must be listed here, or browsers block it.
const CONTENT_SECURITY_POLICY = [
    "default-src 'self'",
    "connect-src 'self' https://sheets.googleapis.com https://docs.google.com https://tiles.openfreemap.org",
    'frame-src https://docs.google.com',
    "img-src 'self' data: blob:",
    "worker-src 'self' blob:",
    "object-src 'none'",
    "base-uri 'none'",
    "form-action 'none'"
].join('; ')

// Build only, because the dev server relies on inline scripts.
const contentSecurityPolicy = {
    name: 'content-security-policy',
    apply: 'build',
    transformIndexHtml: () => [{
        tag: 'meta',
        attrs: { 'http-equiv': 'Content-Security-Policy', content: CONTENT_SECURITY_POLICY },
        injectTo: 'head-prepend'
    }]
}

export default defineConfig({
    plugins: [react(), contentSecurityPolicy],
    build: { outDir: 'build' },
    server: { port: 5173, strictPort: true }
})
