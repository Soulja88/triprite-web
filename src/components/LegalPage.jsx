import { usePageMeta } from '../lib/meta.js'

export const Fill = ({ children }) => <span className="fill-in">[{children}]</span>

export default function LegalPage({ title, description, updated = 'Draft', children }) {
  usePageMeta(title, description)
  return (
    <>
      <section className="page-hero">
        <div className="container">
          <h1 className="page-title">{title}</h1>
          <p>Last updated: {updated}</p>
        </div>
      </section>
      <div className="page-body">
        <div className="container">
          <div className="notice" role="note">
            DRAFT for review. This text is a plain-language starting point and has not been reviewed by a lawyer. Do not publish it until a lawyer has checked it and the highlighted parts are filled in.
          </div>
          <div className="prose">{children}</div>
        </div>
      </div>
    </>
  )
}
