import { asset } from '../lib/asset.js'
import { usePageMeta } from '../lib/meta.js'

export default function Maintenance() {
  usePageMeta('Back soon', 'Triprite is down for a short update.', { noindex: true })
  return (
    <div className="upcoming">
      <img src={asset('images/mascot-sit.webp')} alt="" width="160" height="260" />
      <h1>Back soon</h1>
      <p>We are making a quick update. Please try again in a few minutes. Your booking is not affected.</p>
    </div>
  )
}
