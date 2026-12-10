/*
 * Node 25 ships its own localStorage and sessionStorage, which take the place
 * of jsdom's in browser-like tests and don't work without a storage file.
 * Point them back at jsdom's, so tests behave like the browser.
 */
const dom = (globalThis as { jsdom?: { window: Window } }).jsdom

if (dom) {
  for (const name of ["localStorage", "sessionStorage"] as const) {
    Object.defineProperty(globalThis, name, { value: dom.window[name], configurable: true, writable: true })
  }
}
