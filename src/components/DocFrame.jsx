import { useEffect, useState } from 'react'

/**
 * Shows a published Google Doc. The doc is framed rather than copied into the
 * page because Google blocks its images on other sites.
 */
export default function DocFrame({ title, url }) {
    const [status, setStatus] = useState('loading')

    // A frame cannot report that its doc was deleted, so ask first.
    useEffect(() => {
        const controller = new AbortController()
        fetch(url, { signal: controller.signal })
            .then((response) => {
                if (!response.ok) throw new Error(`"${title}" answered with status ${response.status}`)
                setStatus('ready')
            })
            .catch((error) => {
                if (controller.signal.aborted) return
                console.error(error)
                setStatus('failed')
            })
        return () => controller.abort()
    }, [title, url])

    if (status === 'failed') return <p role="alert">This page could not be loaded. Please try again later.</p>
    if (status === 'loading') return <p role="status">Loading…</p>
    return <iframe className="doc" title={title} src={url} />
}
