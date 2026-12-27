import { asset } from '../lib/asset.js'
import { Link } from 'react-router-dom'
import { usePageMeta } from '../lib/meta.js'

export default function NotFound() {
  usePageMeta('Page not found', 'This page could not be found.', { noindex: true })
  return (
    <div className="upcoming">
      <img src={asset('images/mascot-pin.webp')} alt="" width="205" height="260" />
      <h1>We could not find that page</h1>
      <p>The link may be old or mistyped. Let us get you back on track.</p>
      <Link className="btn" to="/">Search flights</Link>
    </div>
  )
}
