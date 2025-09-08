import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { fireEvent, waitFor } from '@testing-library/dom'
import { SearchInput } from '../search-input'

describe('SearchInput', () => {
  let searchInput: SearchInput
  let container: HTMLElement

  beforeEach(() => {
    vi.clearAllMocks()
    container = document.createElement('div')
    document.body.appendChild(container)
    searchInput = new SearchInput()
    container.appendChild(searchInput)
    global.fetch = vi.fn()
  })

  afterEach(() => {
    document.body.removeChild(container)
  })

  it('should render input and button', () => {
    const input = searchInput.shadowRoot?.querySelector('input')
    const button = searchInput.shadowRoot?.querySelector('button')
    
    expect(input).toBeTruthy()
    expect(button).toBeTruthy()
    expect(input?.placeholder).toBe('Escribe un nombre de usuario')
    expect(button?.textContent).toBe('Buscar')
  })

  it('should search when button is clicked', async () => {
    const input = searchInput.shadowRoot?.querySelector('input') as HTMLInputElement
    const button = searchInput.shadowRoot?.querySelector('button') as HTMLButtonElement
    
    // Mock API response
    vi.mocked(fetch).mockResolvedValue({
      ok: true,
      json: () => Promise.resolve({ id: 1, username: 'testuser' })
    } as Response)

    // Set up event listener
    const events: any[] = []
    searchInput.addEventListener('user-info', (e: any) => events.push(e.detail))

    // Simulate search
    input.value = 'testuser'
    fireEvent.click(button)

    // Wait for the event
    await waitFor(() => {
      expect(events).toHaveLength(1)
    })

    expect(events[0]).toEqual({ id: 1, username: 'testuser' })
  })

  it('should search when Enter key is pressed', async () => {
    const input = searchInput.shadowRoot?.querySelector('input') as HTMLInputElement
    
    // Mock API response
    vi.mocked(fetch).mockResolvedValue({
      ok: true,
      json: () => Promise.resolve({ id: 1, username: 'testuser' })
    } as Response)

    // Set up event listener
    const events: any[] = []
    searchInput.addEventListener('user-info', (e: any) => events.push(e.detail))

    // Simulate Enter key
    input.value = 'testuser'
    fireEvent.keyPress(input, { key: 'Enter', code: 'Enter' })

    await waitFor(() => {
      expect(events).toHaveLength(1)
    })

    expect(events[0]).toEqual({ id: 1, username: 'testuser' })
  })

  it('should not search with empty input', () => {
    const input = searchInput.shadowRoot?.querySelector('input') as HTMLInputElement
    const button = searchInput.shadowRoot?.querySelector('button') as HTMLButtonElement
    
    input.value = ''
    fireEvent.click(button)
    
    expect(fetch).not.toHaveBeenCalled()
  })

})
