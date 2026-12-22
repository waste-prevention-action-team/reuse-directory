import { lazy, Suspense, useState, useSyncExternalStore } from 'react'

import CONFIG from '../config'
import CategorySearch from './CategorySearch'
import DocFrame from './DocFrame'
import ErrorBoundary from './ErrorBoundary'
import ItemSearch from './ItemSearch'
import { MapContext } from './mapContext'
import Repair from './Repair'

const Map = lazy(() => import('./Map'))

const TABS = [
    { id: 'item', label: 'Search by Item' },
    { id: 'category', label: 'Search by Category' },
    { id: 'repair', label: 'Repair' },
    { id: 'resources', label: 'Unique ReUse and Recycling Opportunities' }
]

// Keep in sync with the breakpoint in style.css.
const wideScreen = window.matchMedia('(min-width: 851px)')
const subscribe = (callback) => {
    wideScreen.addEventListener('change', callback)
    return () => wideScreen.removeEventListener('change', callback)
}

export default function Directory({ data }) {
    const hasMap = useSyncExternalStore(subscribe, () => wideScreen.matches)
    const [tab, setTab] = useState('item')
    const [pins, setPins] = useState({ places: [] })
    const [activeId, setActiveId] = useState(null)
    // An object, so that choosing the same place twice reopens its popup.
    const [selected, setSelected] = useState(null)

    return (
        <MapContext value={{ hasMap, setPins, setActiveId, setSelected }}>
            <main className="content">
                <section className="sidebar">
                    <nav className="tabs" aria-label="Directory sections">
                        {TABS.map(({ id, label }) => (
                            <button
                                key={id}
                                type="button"
                                aria-current={tab === id ? 'page' : undefined}
                                onClick={() => setTab(id)}
                            >
                                {label}
                            </button>
                        ))}
                    </nav>
                    <div className="panel">
                        {tab === 'item' && <ItemSearch data={data} />}
                        {tab === 'category' && <CategorySearch data={data} />}
                        {tab === 'repair' && <Repair data={data} />}
                        {tab === 'resources' && <DocFrame title={TABS[3].label} url={CONFIG.docs.resources} />}
                    </div>
                </section>
                {hasMap && (
                    <section className="map-column" aria-label="Map">
                        <ErrorBoundary
                            fallback={<p className="message">The map could not be shown in this browser. The lists still work.</p>}
                        >
                            <Suspense fallback={<p className="message">Loading the map…</p>}>
                                <Map pins={pins} activeId={activeId} selected={selected} />
                            </Suspense>
                        </ErrorBoundary>
                    </section>
                )}
            </main>
        </MapContext>
    )
}
