# Testing Setup

This project uses **Vitest** as the testing framework with **jsdom** for DOM testing and **@testing-library/dom** for testing utilities.

## Available Scripts

- `npm test` - Run tests in watch mode
- `npm run test:run` - Run tests once
- `npm run test:ui` - Run tests with UI interface
- `npm run test:coverage` - Run tests with coverage report

## Test Structure

### Main Test File
- `src/components/__tests__/search-input.test.ts` - Comprehensive tests for the SearchInput component

### Example Test File
- `src/components/__tests__/search-input.example.test.ts` - Simplified example showing how to use the testing utilities

### Test Utilities
- `src/test/test-utils.ts` - Helper functions for common testing patterns
- `src/test/setup.ts` - Global test setup and mocks

## Testing the SearchInput Component

The SearchInput component tests cover:

### 1. Component Rendering
- ✅ Renders input and button elements
- ✅ Has correct CSS classes and structure
- ✅ Proper input and button attributes

### 2. Event Handling
- ✅ Button click triggers search
- ✅ Enter key press triggers search
- ✅ Empty input validation
- ✅ Other key presses are ignored

### 3. API Calls
- ✅ Makes correct API calls for profile and metrics
- ✅ Handles profile API errors
- ✅ Handles metrics API errors
- ✅ Handles network errors

### 4. Loading States
- ✅ Disables button during loading
- ✅ Emits loading events correctly
- ✅ Handles multiple rapid requests (aborts previous)

### 5. Pending Requests Management
- ✅ Tracks pending requests correctly
- ✅ Only hides loading when all requests complete

### 6. Custom Events
- ✅ Emits user-info event with correct data
- ✅ Emits metrics-card event with correct data
- ✅ Emits error events with correct messages

## Using Test Utilities

The `test-utils.ts` file provides helper functions:

```typescript
import { createSearchInputComponent, mockFetchResponses, simulateUserSearch } from '../test/test-utils'

// Create component for testing
const { searchInput, input, button, cleanup } = createSearchInputComponent()

// Mock API responses
mockFetchResponses(profileData, metricsData)

// Simulate user search
await simulateUserSearch(input, button, 'username')

// Clean up
cleanup()
```

## Mocking

The test setup includes:
- Global fetch mock
- AbortController mock
- Custom elements registry mock

## Coverage

Run `npm run test:coverage` to generate coverage reports. Coverage reports are generated in the `coverage/` directory.

## Writing New Tests

1. Create test files in the `__tests__` directory
2. Use the provided test utilities for common patterns
3. Mock external dependencies (APIs, DOM APIs)
4. Test both happy path and error scenarios
5. Use `waitFor` for async operations
6. Clean up after each test
