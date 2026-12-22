import { afterEach, beforeEach, expect, test, vi } from 'vitest'

import { itemNamesAt, parseLatLng, parseSheets, placesForCategory, placesForItem, placesForType } from './data'

const tab = (name, ...values) => ({ range: `${name}!A1:J99`, values })

const sheet = () => [
    tab('Items',
        ['Id', 'Item', 'Category', 'Description', 'Updated'],
        ['1', 'Bikes', 'Bicycles '],
        ['2', 'Tire repair', 'bicycles', 'Flat tires'],
        ['3'],
        []),
    tab('Locations',
        ['Id', 'Location', 'Address', 'Website', 'Phone', 'Email', 'Hours', 'Notes', 'LatLng', 'Updated'],
        ['10', 'Zed Bikes', '1 Main St', '', '', '', '', '', '44.5, -123.2'],
        ['11', 'Arc', '2 Main St', '', '', '', '', '', '139'],
        ['12']),
    tab('Relations',
        ['Id', 'Item', 'Location', 'Reuse', 'Recycle', 'Repair', 'Hazardous'],
        ['100', '1', '10', 'y'],
        ['101', '2', '10', '', '', 'y'],
        ['102', '1', '11', '', 'Y'],
        ['103', '1', '#N/A', 'y'],
        ['104', '2', '99', '', '', 'y'],
        ['105', '1', '12', 'y'],
        []),
    tab('Categories', ['Item Categories', 'Locations'], ['Bicycles', '10,99'], ['Art'], [])
]

const names = (places) => places.map(({ location }) => location.name)

beforeEach(() => { vi.spyOn(console, 'warn').mockImplementation(() => {}) })
afterEach(() => { vi.restoreAllMocks() })

test.each([
    ['44.5, -123.2', [-123.2, 44.5]],
    ['44.5,-123.2', [-123.2, 44.5]],
    ['139', null],
    ['', null],
    [undefined, null],
    ['44.5,', null],
    ['Loading...', null],
    ['#ERROR!', null],
    ['-123.2, 444', null],
    ['1, 2, 3', null]
])('parseLatLng(%j)', (value, expected) => {
    expect(parseLatLng(value)).toEqual(expected)
})

test('skips incomplete rows and reports broken relations', () => {
    const data = parseSheets(sheet())
    expect(data.items.map(({ id }) => id)).toEqual(['1', '2'])
    expect(data.categories).toEqual(['Art', 'Bicycles'])
    expect(data.links).toHaveLength(3)
    expect(console.warn).toHaveBeenCalledWith(expect.stringContaining('103, 104, 105'))
})

test('lists a place with an unusable LatLng, without coordinates', () => {
    const places = placesForItem(parseSheets(sheet()), '1')
    expect(names(places)).toEqual(['Arc', 'Zed Bikes'])
    expect(places[0].location.coordinates).toBeNull()
})

test('finds places by category, ignoring case and stray spaces', () => {
    const data = parseSheets(sheet())
    const places = placesForCategory(data, 'Bicycles')
    expect(names(places)).toEqual(['Arc', 'Zed Bikes'])
    expect(places[1].types).toEqual(['Reuse', 'Repair'])
    expect(placesForCategory(data, 'Art')).toEqual([])
})

test('filters places and items by type', () => {
    const data = parseSheets(sheet())
    expect(names(placesForType(data, 'Repair'))).toEqual(['Zed Bikes'])
    expect(placesForItem(data, '1', 'Repair')).toEqual([])
    expect(itemNamesAt(data, '10')).toEqual(['Bikes', 'Tire repair'])
    expect(itemNamesAt(data, '10', 'Repair')).toEqual(['Tire repair'])
})

test('names the tab that is missing', () => {
    expect(() => parseSheets(sheet().slice(0, 3))).toThrow('Categories')
})
