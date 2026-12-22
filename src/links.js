export const websiteUrl = (url) => (/^https?:\/\//i.test(url) ? url : `http://${url}`)

export const googleMapsUrl = ({ coordinates, address }) => {
    const query = coordinates ? `${coordinates[1]},${coordinates[0]}` : address
    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`
}
