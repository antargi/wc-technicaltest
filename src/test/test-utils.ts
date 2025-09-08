import { fireEvent, waitFor } from '@testing-library/dom'

/**
 * Utility function to create and setup a SearchInput component for testing
 */
export function createSearchInputComponent() {
  const container = document.createElement('div')
  document.body.appendChild(container)
  
  // Import the component dynamically to ensure it's registered
  import('../components/search-input')
  
  const searchInput = document.createElement('search-input')
  container.appendChild(searchInput)
  
  return {
    searchInput,
    container,
    input: searchInput.shadowRoot?.querySelector('input') as HTMLInputElement,
    button: searchInput.shadowRoot?.querySelector('button') as HTMLButtonElement,
    cleanup: () => {
      document.body.removeChild(container)
    }
  }
}

/**
 * Utility function to mock fetch responses
 */
export function mockFetchResponses(profileResponse: any, metricsResponse: any) {
  const mockFetch = vi.fn()
    .mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve(profileResponse)
    } as Response)
    .mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve(metricsResponse)
    } as Response)
  
  global.fetch = mockFetch
  return mockFetch
}

/**
 * Utility function to mock fetch errors
 */
export function mockFetchError(error: Error) {
  const mockFetch = vi.fn().mockRejectedValue(error)
  global.fetch = mockFetch
  return mockFetch
}

/**
 * Utility function to simulate user search
 */
export async function simulateUserSearch(
  input: HTMLInputElement, 
  button: HTMLButtonElement, 
  username: string
) {
  input.value = username
  fireEvent.click(button)
  
  // Wait for any async operations to complete
  await waitFor(() => {
    expect(global.fetch).toHaveBeenCalled()
  })
}

/**
 * Utility function to wait for custom events
 */
export async function waitForCustomEvent(
  element: HTMLElement, 
  eventName: string, 
  timeout = 1000
) {
  return new Promise((resolve, reject) => {
    const timeoutId = setTimeout(() => {
      reject(new Error(`Event ${eventName} not fired within ${timeout}ms`))
    }, timeout)
    
    element.addEventListener(eventName, (event: any) => {
      clearTimeout(timeoutId)
      resolve(event.detail)
    }, { once: true })
  })
}

/**
 * Utility function to collect multiple events of the same type
 */
export function collectEvents(element: HTMLElement, eventName: string) {
  const events: any[] = []
  element.addEventListener(eventName, (event: any) => {
    events.push(event.detail)
  })
  return events
}
