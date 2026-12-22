import { LngLatBounds, Map as MapLibreMap, Marker, NavigationControl, Popup, setWorkerUrl } from 'maplibre-gl'
import workerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url'
import 'maplibre-gl/dist/maplibre-gl.css'
import { useEffect, useRef } from 'react'

import CONFIG from '../config'
import { websiteUrl } from '../links'

setWorkerUrl(workerUrl)

const PIN = '<svg viewBox="0 0 384 512" width="26" height="35" aria-hidden="true"><path fill="currentColor" stroke="#333" stroke-width="12" d="M192 8C90 8 8 90 8 192c0 77 27 99 165 299a24 24 0 0 0 38 0C349 291 376 269 376 192 376 90 294 8 192 8z"/><circle cx="192" cy="192" r="72" fill="#fff"/></svg>'

const NEARBY_DEGREES = 1

/** A mail-in place across the country should not zoom the map out to the whole continent. */
const isNearby = ([lng, lat]) => (
    Math.abs(lng - CONFIG.map.center[0]) < NEARBY_DEGREES && Math.abs(lat - CONFIG.map.center[1]) < NEARBY_DEGREES
)

const popupContent = ({ location, types }) => {
    const root = document.createElement('div')
    const add = (tag, text) => {
        const node = document.createElement(tag)
        node.textContent = text
        root.append(node)
        return node
    }
    add('h3', location.name)
    if (types.length) add('p', types.join(' · ')).className = 'popup-types'
    if (location.address) add('p', location.address)
    if (location.phone) add('p', location.phone)
    if (location.website) {
        const link = document.createElement('a')
        link.href = websiteUrl(location.website)
        link.target = '_blank'
        link.rel = 'noopener noreferrer'
        link.textContent = location.website
        add('p', '').append(link)
    }
    if (location.hours) add('p', location.hours)
    return root
}

export default function Map({ pins, activeId, selected }) {
    const containerRef = useRef(null)
    const mapRef = useRef(null)
    const markersRef = useRef({})

    useEffect(() => {
        // Throws without WebGL2; the surrounding ErrorBoundary shows a message.
        const map = new MapLibreMap({
            container: containerRef.current,
            style: CONFIG.map.style,
            center: CONFIG.map.center,
            zoom: CONFIG.map.zoom,
            dragRotate: false,
            pitchWithRotate: false
        })
        map.touchZoomRotate.disableRotation()
        map.addControl(new NavigationControl({ showCompass: false }), 'top-right')
        map.on('error', ({ error }) => console.warn('Map:', error?.message))
        mapRef.current = map
        return () => map.remove()
    }, [])

    useEffect(() => {
        const map = mapRef.current
        const bounds = new LngLatBounds()
        const markers = {}
        pins.places.forEach((place) => {
            const { id, name, coordinates } = place.location
            if (!coordinates) return
            const element = document.createElement('div')
            element.className = 'pin'
            element.style.color = pins.color
            element.innerHTML = PIN
            element.title = name
            markers[id] = new Marker({ element, anchor: 'bottom' })
                .setLngLat(coordinates)
                .setPopup(new Popup({ offset: 34, maxWidth: '300px' }).setDOMContent(popupContent(place)))
                .addTo(map)
            if (isNearby(coordinates)) bounds.extend(coordinates)
        })
        markersRef.current = markers
        if (!bounds.isEmpty()) map.fitBounds(bounds, { padding: 60, maxZoom: 15 })
        return () => Object.values(markers).forEach((marker) => marker.remove())
    }, [pins])

    useEffect(() => {
        const element = markersRef.current[activeId]?.getElement()
        element?.classList.add('active')
        return () => element?.classList.remove('active')
    }, [activeId, pins])

    useEffect(() => {
        const marker = markersRef.current[selected?.id]
        if (!marker) return
        Object.values(markersRef.current).forEach((other) => other.getPopup().remove())
        mapRef.current.easeTo({ center: marker.getLngLat() })
        marker.togglePopup()
    }, [selected])

    return <div ref={containerRef} className="map" />
}
