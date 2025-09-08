import '@testing-library/jest-dom'

// Declare global types for TypeScript
declare global {
  var fetch: any
  var AbortController: any
}

// Mock fetch globally
global.fetch = vi.fn()

// Mock AbortController
global.AbortController = vi.fn().mockImplementation(() => ({
  abort: vi.fn(),
  signal: {}
}))

// Mock custom elements registry
if (!customElements.get('search-input')) {
  // This will be defined when we import the component in tests
}
