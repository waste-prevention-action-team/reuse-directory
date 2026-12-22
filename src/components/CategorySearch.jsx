import { useMemo, useState } from 'react'

import { placesForCategory } from '../data'
import { usePins } from './mapContext'
import Places from './Places'

export default function CategorySearch({ data }) {
    const [category, setCategory] = useState('')
    const places = useMemo(() => (category ? placesForCategory(data, category) : []), [data, category])
    usePins(places)
    return (
        <>
            <select aria-label="Category" value={category} onChange={(e) => setCategory(e.target.value)}>
                <option value="">Pick a Category</option>
                {data.categories.map((name) => <option key={name}>{name}</option>)}
            </select>
            {category && <Places key={category} data={data} places={places} />}
        </>
    )
}
