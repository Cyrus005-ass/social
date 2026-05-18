export interface AssistantChatRequest {
  system: string
  message: string
  context?: Array<{
    role: 'user' | 'assistant'
    content: string
  }>
  model?: string
}

export interface AssistantChatResponse {
  reply: string
  provider: string
  model: string | null
}

export interface ApiHealthResponse {
  ok: boolean
  provider: string
  configured: boolean
  baseUrl: string
  model: string
}

export interface FedaPayHealthResponse {
  ok: boolean
  provider: string
  configured: boolean
  environment: string
  currencyIso: string
  callbackUrl: string | null
}

export interface FedaPayCheckoutPayload {
  amount: number
  planLabel: string
  description?: string
  currencyIso?: string
  customer: {
    firstname: string
    lastname: string
    email: string
    phone: string
  }
}

export interface FedaPayTransactionSnapshot {
  id: number | null
  reference: string | null
  status: string | null
  amount: number | null
  description: string | null
  callbackUrl: string | null
  createdAt: string | null
  customerId: number | null
  currencyId: number | null
  paid: boolean
}

export interface FedaPayCheckoutResponse {
  transaction: FedaPayTransactionSnapshot | null
  checkoutToken: string | null
  checkoutUrl: string | null
  environment: string
}

export interface FedaPayTransactionResponse {
  transaction: FedaPayTransactionSnapshot | null
  environment: string
}

function getApiBaseUrl() {
  const configured = import.meta.env.VITE_API_BASE_URL?.trim()
  if (configured) {
    return configured.replace(/\/+$/, '')
  }

  if (typeof window !== 'undefined') {
    const isLocal = ['localhost', '127.0.0.1'].includes(window.location.hostname)
    if (isLocal) {
      return 'http://127.0.0.1:8787'
    }
  }

  return ''
}

async function requestJson<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${getApiBaseUrl()}${path}`, init)
  if (!response.ok) {
    const detail = await response.json().catch(() => null)
    throw new Error(detail?.message || detail?.error || `http_${response.status}`)
  }

  return response.json() as Promise<T>
}

export function fetchApiHealth() {
  return requestJson<ApiHealthResponse>('/api/health')
}

export function fetchFedaPayHealth() {
  return requestJson<FedaPayHealthResponse>('/api/payments/fedapay/health')
}

export function requestAssistantChat(payload: AssistantChatRequest) {
  return requestJson<AssistantChatResponse>('/api/assistant/chat', {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
    },
    body: JSON.stringify(payload),
  })
}

export function createFedaPayCheckout(payload: FedaPayCheckoutPayload) {
  return requestJson<FedaPayCheckoutResponse>('/api/payments/fedapay/checkout', {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
    },
    body: JSON.stringify(payload),
  })
}

export function fetchFedaPayTransaction(transactionId: string) {
  return requestJson<FedaPayTransactionResponse>(
    `/api/payments/fedapay/transaction?id=${encodeURIComponent(transactionId)}`,
  )
}
