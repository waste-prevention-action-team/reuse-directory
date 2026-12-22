import { useMemo, useState } from 'react'

import { placesForItem } from '../data'
import { usePins } from './mapContext'
import Places from './Places'

function ItemDetails({ data, item, type, onBack }) {
    const places = useMemo(() => placesForItem(data, item.id, type), [data, item, type])
    usePins(places)
    return (
        <>
            <button type="button" className="back" onClick={onBack}>‹ Return to all items</button>
            <h2>{item.name}</h2>
            <p className="meta">{item.category}</p>
            {item.description && <p>{item.description}</p>}
            <Places data={data} places={places} />
        </>
    )
}

/** Item search. With `type`, only places offering it are listed; `children` show until an item is picked. */
export default function ItemSearch({ data, type, children }) {
    const [term, setTerm] = useState('')
    const [item, setItem] = useState(null)
    if (item) return <ItemDetails data={data} item={item} type={type} onBack={() => setItem(null)} />

    const query = term.trim().toLowerCase()
    const matches = query ? data.items.filter(({ searchText }) => searchText.includes(query)) : []
    return (
        <>
            {children}
            <input
                type="search"
                aria-label="Search for an item"
                placeholder="Search for an Item"
                value={term}
                onChange={(e) => setTerm(e.target.value)}
            />
            {query && !matches.length && <p>No items match “{term.trim()}”.</p>}
            <ul className="cards">
                {matches.map((match) => (
                    <li key={match.id}>
                        <button type="button" className="card" onClick={() => setItem(match)}>
                            <b>{match.name}</b>
                            <span className="meta">{match.category}</span>
                            {match.description && <span>{match.description}</span>}
                        </button>
                    </li>
                ))}
            </ul>
        </>
    )
}
