import { useEffect } from 'react'

const SITE = 'Triprite'

function setMeta(name, content, attr = 'name') {
  let el = document.head.querySelector(`meta[${attr}="${name}"]`)
  if (!el) {
    el = document.createElement('meta')
    el.setAttribute(attr, name)
    document.head.appendChild(el)
  }
  el.setAttribute('content', content)
}

// Sets the tab title, search description and share text for a page. Pages that should not be indexed pass noindex.
export function usePageMeta(title, description, { noindex = false } = {}) {
  useEffect(() => {
    const full = title ? `${title} | ${SITE}` : `${SITE} | Find your next great fare`
    document.title = full
    if (description) {
      setMeta('description', description)
      setMeta('og:description', description, 'property')
    }
    setMeta('og:title', full, 'property')
    setMeta('robots', noindex ? 'noindex, nofollow' : 'index, follow')
  }, [title, description, noindex])
}
