import { mugikari } from '../config/site'
import type { ApiErrorCode, ApiOrder, ApiOrderRequest, ApiProduct, ApiStore } from '../types/api'

/*
  Talking to Mugikari. Every failure becomes an ApiError with a code
  (e.g. OUT_OF_STOCK), so the screens can say what went wrong.
*/

export class ApiError extends Error {
  code: ApiErrorCode
  /** HTTP status, 0 when there was no answer */
  status: number

  constructor(code: ApiErrorCode, message: string, status = 0) {
    super(message)
    this.name = 'ApiError'
    this.code = code
    this.status = status
  }
}

function urlFor(path: string): string {
  const separator = path.includes('?') ? '&' : '?'
  return `${mugikari.apiBase}${path}${separator}storeName=${encodeURIComponent(mugikari.storeName)}`
}

async function request<T>(path: string, body?: unknown): Promise<T> {
  let response: Response
  try {
    response = await fetch(urlFor(path), {
      method: body === undefined ? 'GET' : 'POST',
      headers: body === undefined ? undefined : { 'Content-Type': 'application/json' },
      body: body === undefined ? undefined : JSON.stringify(body),
      // stock changes with every order: never use a stored copy
      cache: 'no-store',
      signal: AbortSignal.timeout(mugikari.timeoutMs),
    })
  } catch {
    throw new ApiError('NETWORK_ERROR', 'Could not reach the shop. Check your connection and try again.')
  }

  let data: unknown
  try {
    data = await response.json()
  } catch {
    throw new ApiError('BAD_RESPONSE', 'The shop sent an answer the website could not read.', response.status)
  }

  if (!response.ok) {
    const error = (data as { error?: { code?: string; message?: string } } | null)?.error
    throw new ApiError(
      (error?.code as ApiErrorCode | undefined) ?? 'UNKNOWN',
      error?.message ?? `The shop answered with an error (${response.status}).`,
      response.status,
    )
  }
  return data as T
}

/** Shipping fee and payment instructions: load once per visit. */
export async function getStore(): Promise<ApiStore> {
  return (await request<{ store: ApiStore }>('/store')).store
}

/** Every active and gallery product, the store key product included. */
export async function getProducts(): Promise<ApiProduct[]> {
  return (await request<{ products: ApiProduct[] }>('/products')).products
}

/** Adds an email to the newsletter (name optional). */
export async function subscribe(email: string, name?: string): Promise<void> {
  await request<{ success: boolean }>('/newsletter', name ? { email, name } : { email })
}

/**
 * Places an order. Sending the same idempotencyKey again returns the same order,
 * so it is safe to retry after a lost connection.
 */
export async function createOrder(order: ApiOrderRequest): Promise<ApiOrder> {
  return (await request<{ order: ApiOrder }>('/orders', order)).order
}
