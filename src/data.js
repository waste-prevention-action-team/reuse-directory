import CONFIG from './config.js'

export const TYPES = ['Reuse', 'Recycle', 'Repair', 'Hazardous']

const RANGES = ['Items!A:E', 'Locations!A:J', 'Relations!A:H', 'Categories!A:A']

const clean = (value) => String(value ?? '').trim()
const categoryKey = (name) => clean(name).toLowerCase()
const byName = (a, b) => a.name.localeCompare(b.name)

/** Turns "44.56, -123.26" into [lng, lat], or null if it is not a usable coordinate. */
export const parseLatLng = (value) => {
    const parts = clean(value).split(',').map((part) => part.trim())
    if (parts.length !== 2 || parts.includes('')) return null
    const [lat, lng] = parts.map(Number)
    if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null
    if (Math.abs(lat) > 90 || Math.abs(lng) > 180) return null
    return [lng, lat]
}

/** Maps a tab's rows to objects keyed by the header row. */
const readTab = (valueRanges, tab) => {
    const range = valueRanges.find((r) => r.range.replaceAll("'", '').startsWith(`${tab}!`))
    if (!range?.values?.length) throw new Error(`The "${tab}" tab is missing or empty`)
    const [header, ...rows] = range.values
    return rows.map((row) => Object.fromEntries(header.map((name, i) => [clean(name), clean(row[i])])))
}

/**
 * Builds the directory from a Sheets `values:batchGet` response. The sheet is
 * edited by hand, so incomplete rows and broken references are skipped.
 */
export const parseSheets = (valueRanges) => {
    const items = new Map()
    readTab(valueRanges, 'Items').forEach((row) => {
        if (!row.Id || !row.Item) return
        items.set(row.Id, {
            id: row.Id,
            name: row.Item,
            category: row.Category,
            description: row.Description,
            searchText: `${row.Item} ${row.Category} ${row.Description}`.toLowerCase()
        })
    })

    const locations = new Map()
    readTab(valueRanges, 'Locations').forEach((row) => {
        if (!row.Id || !row.Location) return
        locations.set(row.Id, {
            id: row.Id,
            name: row.Location,
            address: row.Address,
            website: row.Website,
            phone: row.Phone,
            email: row.Email,
            hours: row.Hours,
            notes: row.Notes,
            coordinates: parseLatLng(row.LatLng)
        })
    })

    const links = []
    const broken = []
    readTab(valueRanges, 'Relations').forEach((row) => {
        if (!row.Id) return
        const item = items.get(row.Item)
        const location = locations.get(row.Location)
        if (item && location) {
            links.push({ item, location, types: TYPES.filter((type) => row[type]?.toLowerCase() === 'y') })
        } else {
            broken.push(row.Id)
        }
    })
    if (broken.length) console.warn(`Relations with a missing item or location: ${broken.join(', ')}`)

    const categories = readTab(valueRanges, 'Categories')
        .map((row) => row['Item Categories'])
        .filter(Boolean)
        .sort((a, b) => a.localeCompare(b))

    return { items: [...items.values()].sort(byName), categories, links }
}

/** Groups links by location, merging their types. Returns [{ location, types }] sorted by name. */
const groupByLocation = (links) => {
    const groups = new Map()
    links.forEach(({ location, types }) => {
        const found = groups.get(location.id) ?? { location, types: new Set() }
        types.forEach((type) => found.types.add(type))
        groups.set(location.id, found)
    })
    return [...groups.values()]
        .map(({ location, types }) => ({ location, types: TYPES.filter((type) => types.has(type)) }))
        .sort((a, b) => byName(a.location, b.location))
}

/** Places that take an item, optionally only those offering `type`. */
export const placesForItem = ({ links }, itemId, type) => groupByLocation(
    links.filter((link) => link.item.id === itemId && (!type || link.types.includes(type)))
)

/** Places that take anything in a category. Types cover everything the place does. */
export const placesForCategory = ({ links }, category) => {
    const key = categoryKey(category)
    const ids = new Set(
        links.filter((link) => categoryKey(link.item.category) === key).map((link) => link.location.id)
    )
    return groupByLocation(links.filter((link) => ids.has(link.location.id)))
}

export const placesForType = ({ links }, type) => groupByLocation(
    links.filter((link) => link.types.includes(type))
)

/** Sorted, unique names of the items a place takes, optionally only for `type`. */
export const itemNamesAt = ({ links }, locationId, type) => [...new Set(
    links
        .filter((link) => link.location.id === locationId && (!type || link.types.includes(type)))
        .map((link) => link.item.name)
)].sort((a, b) => a.localeCompare(b))

export const fetchDirectory = async (signal) => {
    const params = new URLSearchParams({ key: CONFIG.googleApiKey })
    RANGES.forEach((range) => params.append('ranges', range))
    const response = await fetch(
        `https://sheets.googleapis.com/v4/spreadsheets/${CONFIG.googleSheetId}/values:batchGet?${params}`,
        { signal }
    )
    if (!response.ok) throw new Error(`Google Sheets answered with status ${response.status}`)
    return parseSheets((await response.json()).valueRanges)
}
