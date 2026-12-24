import { StrictMode, startTransition } from 'react'
import { hydrateRoot } from 'react-dom/client'
import { HydratedRouter } from 'react-router/dom'

// Netlify adds an HTML comment to the head of every page. React renders the whole document, so anything
// it did not write there makes it throw the page away and draw it again. Our head holds elements only.
[...document.head.childNodes].forEach((node) => { if (node.nodeType !== Node.ELEMENT_NODE) node.remove() })

startTransition(() => {
  hydrateRoot(document, <StrictMode><HydratedRouter /></StrictMode>)
})
