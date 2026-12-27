export const money = (cents, currency = 'USD') =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency, minimumFractionDigits: cents % 100 ? 2 : 0 }).format((cents || 0) / 100)
export const moneyExact = (cents, currency = 'USD') =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency }).format((cents || 0) / 100)

// "2027-03-13T08:30" (wall-clock at the airport) -> parts, with no time zone shifting.
export const timeOf = (local) => {
  if (!local) return ''
  const [h, m] = local.slice(11, 16).split(':').map(Number)
  return `${h % 12 || 12}:${String(m).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`
}
const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
export const dateOf = (isoDate, { weekday = true, year = false } = {}) => {
  if (!isoDate) return ''
  const [y, mo, d] = isoDate.slice(0, 10).split('-').map(Number)
  const dow = DAYS[new Date(Date.UTC(y, mo - 1, d)).getUTCDay()]
  return `${weekday ? dow + ', ' : ''}${MONTHS[mo - 1]} ${d}${year ? ', ' + y : ''}`
}
export const duration = (min) => `${Math.floor(min / 60)}h${min % 60 ? ` ${min % 60}m` : ''}`
export const stopsText = (n, via = []) => (n === 0 ? 'Nonstop' : `${n} stop${n > 1 ? 's' : ''}${via.length ? ` (${via.join(', ')})` : ''}`)
export const addDays = (isoDate, n) => {
  const [y, m, d] = isoDate.split('-').map(Number)
  return new Date(Date.UTC(y, m - 1, d + n)).toISOString().slice(0, 10)
}
export const todayLocal = () => {
  const d = new Date()
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset())
  return d.toISOString().slice(0, 10)
}
export const newKey = () => (crypto.randomUUID ? crypto.randomUUID() : `k${Date.now()}${Math.random().toString(16).slice(2)}`)
