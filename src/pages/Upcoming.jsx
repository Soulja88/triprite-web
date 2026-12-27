import { asset } from '../lib/asset.js'
import { Link, useSearchParams } from 'react-router-dom'
import { usePageMeta } from '../lib/meta.js'

// Placeholder for pages that are built in later phases. Not indexed by search engines.
export default function Upcoming({ title, text, mascot = 'map', showSearch = false }) {
  usePageMeta(title, text, { noindex: true })
  const [q] = useSearchParams()
  return (
    <div className="upcoming">
      <img src={asset(`images/mascot-${mascot}.webp`)} alt="" width="165" height="260" />
      <h1>{title}</h1>
      {showSearch && q.get('from') && (
        <p className="search-summary">{q.get('from')} to {q.get('to')} &middot; {q.get('date')}{q.get('return') ? ` to ${q.get('return')}` : ''} &middot; {q.get('adults')} adult{q.get('adults') === '1' ? '' : 's'}</p>
      )}
      <p>{text}</p>
      <Link className="btn" to="/">Back to search</Link>
    </div>
  )
}
