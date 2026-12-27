// A short list of common airports used for suggestions until live airport search is added (Phase 2).
export const AIRPORTS = [
  ['Los Angeles', 'LAX'], ['Las Vegas', 'LAS'], ['New York (JFK)', 'JFK'], ['New York (Newark)', 'EWR'], ['Miami', 'MIA'],
  ['San Francisco', 'SFO'], ['Seattle', 'SEA'], ['Chicago (O\'Hare)', 'ORD'], ['Denver', 'DEN'], ['Atlanta', 'ATL'],
  ['Orlando', 'MCO'], ['Dallas', 'DFW'], ['Houston', 'IAH'], ['Phoenix', 'PHX'], ['Boston', 'BOS'],
  ['San Diego', 'SAN'], ['Honolulu', 'HNL'], ['Washington (Dulles)', 'IAD'], ['London (Heathrow)', 'LHR'], ['Paris', 'CDG'],
  ['Tokyo (Narita)', 'NRT'], ['Cancun', 'CUN'], ['Mexico City', 'MEX'], ['Toronto', 'YYZ'],
].map(([city, code]) => ({ city, code, label: `${city} (${code})` }))

// Accepts "LAX", "lax" or "Los Angeles (LAX)" and returns the three-letter code, or '' if it is not one.
export function toCode(text) {
  const t = (text || '').trim()
  const inBrackets = t.match(/\(([A-Za-z]{3})\)\s*$/)
  if (inBrackets) return inBrackets[1].toUpperCase()
  if (/^[A-Za-z]{3}$/.test(t)) return t.toUpperCase()
  const hit = AIRPORTS.find((a) => a.label.toLowerCase() === t.toLowerCase() || a.city.toLowerCase() === t.toLowerCase())
  return hit ? hit.code : ''
}
