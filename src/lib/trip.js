// Remembers the traveler's choices while they move from results to details to checkout (cleared when the tab closes).
const KEY = 'triprite.trip'
export const saveTrip = (t) => { try { sessionStorage.setItem(KEY, JSON.stringify(t)) } catch { /* private mode: fine */ } }
export const loadTrip = () => { try { return JSON.parse(sessionStorage.getItem(KEY) || 'null') } catch { return null } }
export const clearTrip = () => { try { sessionStorage.removeItem(KEY) } catch { /* ignore */ } }
