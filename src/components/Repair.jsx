import { use, useMemo } from 'react'

import { itemNamesAt, placesForType } from '../data'
import { googleMapsUrl } from '../links'
import ItemSearch from './ItemSearch'
import { MapContext, usePins } from './mapContext'

function RepairPlaces({ data }) {
    const { hasMap, setActiveId, setSelected } = use(MapContext)
    const places = useMemo(() => placesForType(data, 'Repair'), [data])
    usePins(places, 'dodgerblue')
    return (
        <details className="repair-list">
            <summary>See list of all repair places</summary>
            <ul>
                {places.map(({ location }) => (
                    <li
                        key={location.id}
                        onMouseEnter={() => setActiveId(location.id)}
                        onMouseLeave={() => setActiveId(null)}
                    >
                        {hasMap && location.coordinates ?
                            <button type="button" className="link" onClick={() => setSelected({ id: location.id })}>{location.name}</button> :
                            <b>{location.name}</b>}
                        {(location.coordinates || location.address) && (
                            <> <a href={googleMapsUrl(location)} target="_blank" rel="noopener noreferrer">Google Maps</a></>
                        )}
                        <ul>{itemNamesAt(data, location.id, 'Repair').map((name) => <li key={name}>{name}</li>)}</ul>
                    </li>
                ))}
            </ul>
        </details>
    )
}

export default function Repair({ data }) {
    return (
        <ItemSearch data={data} type="Repair">
            <RepairPlaces data={data} />
        </ItemSearch>
    )
}
