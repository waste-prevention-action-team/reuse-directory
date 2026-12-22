import { use, useState } from 'react'

import { itemNamesAt } from '../data'
import { googleMapsUrl, websiteUrl } from '../links'
import Dialog from './Dialog'
import { MapContext } from './mapContext'

const External = ({ href, children }) => (
    <a href={href} target="_blank" rel="noopener noreferrer">{children}</a>
)

function LocationCard({ location, types, onShowItems }) {
    const { hasMap, setActiveId, setSelected } = use(MapContext)
    const { id, name, address, phone, website, email, hours, notes, coordinates } = location
    return (
        <li className="card" onMouseEnter={() => setActiveId(id)} onMouseLeave={() => setActiveId(null)}>
            <h3>
                {hasMap && coordinates ?
                    <button type="button" className="link" title="Show on map" onClick={() => setSelected({ id })}>{name}</button> :
                    name}
            </h3>
            <p className="badges">
                {types.map((type) => <span key={type} className={`badge ${type.toLowerCase()}`}>{type}</span>)}
            </p>
            {address && <p><b>Address:</b> {address} <External href={googleMapsUrl(location)}>Google Maps</External></p>}
            {phone && <p><b>Phone:</b> {phone}</p>}
            {website && <p><b>Website:</b> <External href={websiteUrl(website)}>{website}</External></p>}
            {email && <p><b>Email:</b> {email}</p>}
            {hours && <p><b>Hours:</b> {hours}</p>}
            {notes && <p className="notes">{notes}</p>}
            <button type="button" className="link" onClick={onShowItems}>Items accepted at this location</button>
        </li>
    )
}

/** A list of places, with a dialog for everything a place accepts. */
export default function Places({ data, places }) {
    const [open, setOpen] = useState(null)
    if (!places.length) return <p>No places in the directory match your selection.</p>
    return (
        <>
            <ul className="cards">
                {places.map(({ location, types }) => (
                    <LocationCard
                        key={location.id}
                        location={location}
                        types={types}
                        onShowItems={() => setOpen(location)}
                    />
                ))}
            </ul>
            {open && (
                <Dialog title={open.name} onClose={() => setOpen(null)}>
                    <ul>{itemNamesAt(data, open.id).map((name) => <li key={name}>{name}</li>)}</ul>
                </Dialog>
            )}
        </>
    )
}
