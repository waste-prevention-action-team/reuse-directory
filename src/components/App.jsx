import { useEffect, useState } from 'react'

import { fetchDirectory } from '../data'
import Directory from './Directory'
import Header from './Header'

export default function App() {
    const [attempt, setAttempt] = useState(0)
    const [result, setResult] = useState({})

    useEffect(() => {
        const controller = new AbortController()
        fetchDirectory(controller.signal).then(
            (data) => setResult({ data }),
            (error) => {
                if (controller.signal.aborted) return
                console.error(error)
                setResult({ error })
            }
        )
        return () => controller.abort()
    }, [attempt])

    const retry = () => {
        setResult({})
        setAttempt(attempt + 1)
    }

    return (
        <>
            <Header />
            {result.data && <Directory data={result.data} />}
            {result.error && (
                <p className="message" role="alert">
                    The directory could not be loaded. <button type="button" onClick={retry}>Try again</button>
                </p>
            )}
            {!result.data && !result.error && <p className="message" role="status">Loading the directory…</p>}
        </>
    )
}
