import { createContext, use, useEffect } from 'react'

export const MapContext = createContext(null)

/** Shows `places` on the map while the calling component is mounted. Memoize `places`. */
export const usePins = (places, color = 'gold') => {
    const { setPins } = use(MapContext)
    useEffect(() => {
        setPins({ places, color })
        return () => setPins({ places: [] })
    }, [setPins, places, color])
}
