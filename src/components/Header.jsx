import { useState } from 'react'

import CONFIG from '../config'
import logo from '../logo.png'
import Dialog from './Dialog'
import DocFrame from './DocFrame'

const PAGES = [
    { title: 'Contact us', url: CONFIG.docs.contact },
    { title: 'How to Use', url: CONFIG.docs.help },
    { title: 'About', url: CONFIG.docs.about }
]

export default function Header() {
    const [page, setPage] = useState(null)
    return (
        <header className="header">
            <img src={logo} alt="Corvallis Sustainability Coalition" />
            <div className="header-title">
                <h1>Waste Prevention Directory</h1>
                <p>Corvallis and Surrounding Areas</p>
            </div>
            <nav>
                {PAGES.map((p) => (
                    <button key={p.title} type="button" onClick={() => setPage(p)}>{p.title}</button>
                ))}
            </nav>
            {page && (
                <Dialog title={page.title} onClose={() => setPage(null)}>
                    <DocFrame title={page.title} url={page.url} />
                </Dialog>
            )}
        </header>
    )
}
