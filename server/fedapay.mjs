import {
  handleOptions,
  json,
  methodNotAllowed,
  readJson,
} from './afri.mjs'

const STATUS_SUCCESS = new Set([
  'approved',
  'transferred',
  'refunded',
  'approved_partially_refunded',
  'transferred_partially_refunded',
])

function getFedapayConfig() {
  return {
    secretKey:
      process.env.FEDAPAY_SECRET_KEY ||
      process.env.FEDAPAY_API_SECRET_KEY ||
      process.env.FEDAPAY_SECRET ||
      '',
    environment: process.env.FEDAPAY_ENVIRONMENT || 'sandbox',
    currencyIso: process.env.FEDAPAY_CURRENCY_ISO || 'XOF',
    callbackUrl: process.env.FEDAPAY_CALLBACK_URL || '',
  }
}

function isFedapayConfigured() {
  const secretKey = getFedapayConfig().secretKey.trim()

  return secretKey.length > 12 && secretKey.startsWith('sk_')
}

function getFedapayBaseUrl(environment) {
  return environment === 'live' || environment === 'production'
    ? 'https://api.fedapay.com/v1'
    : 'https://sandbox-api.fedapay.com/v1'
}

function getRequestOrigin(req) {
  const originHeader = req.headers.origin
  if (typeof originHeader === 'string' && originHeader.trim()) {
    return originHeader.trim().replace(/\/+$/, '')
  }

  const forwardedProto = req.headers['x-forwarded-proto']
  const proto = Array.isArray(forwardedProto)
    ? forwardedProto[0]
    : forwardedProto || 'http'

  const forwardedHost = req.headers['x-forwarded-host']
  const host = Array.isArray(forwardedHost)
    ? forwardedHost[0]
    : forwardedHost || req.headers.host || '127.0.0.1:5173'

  return `${proto}://${host}`.replace(/\/+$/, '')
}

function getCallbackUrl(req) {
  const configured = getFedapayConfig().callbackUrl.trim()
  if (configured) {
    return configured
  }

  return `${getRequestOrigin(req)}/payments/return`
}

async function fedapayRequest(path, { method = 'GET', payload } = {}) {
  const config = getFedapayConfig()
  const endpoint = `${getFedapayBaseUrl(config.environment)}${path}`
  const response = await fetch(endpoint, {
    method,
    headers: {
      authorization: `Bearer ${config.secretKey}`,
      'content-type': 'application/json',
      'x-source': 'Agents Social',
      'x-version': '1.0.0',
    },
    body: payload ? JSON.stringify(payload) : undefined,
  })

  const raw = await response.text().catch(() => '')
  const detail = raw ? JSON.parse(raw) : null

  if (!response.ok) {
    const errorMessage =
      detail?.message ||
      detail?.error ||
      `fedapay_http_${response.status}`

    throw new Error(
      detail ? `${errorMessage}:${JSON.stringify(detail).slice(0, 240)}` : errorMessage,
    )
  }

  return detail
}

function normalizeAmount(value) {
  const amount = Number.parseInt(String(value || ''), 10)
  return Number.isFinite(amount) ? amount : 0
}

function normalizeCustomer(customer) {
  const source = customer && typeof customer === 'object' ? customer : {}

  return {
    firstname: String(source.firstname || source.firstName || '').trim(),
    lastname: String(source.lastname || source.lastName || '').trim(),
    email: String(source.email || '').trim().toLowerCase(),
    phone: String(source.phone || '').replace(/[^\d+]/g, '').trim(),
  }
}

function buildCheckoutPayload(payload, req) {
  const amount = normalizeAmount(payload.amount)
  const customer = normalizeCustomer(payload.customer)
  const currencyIso = String(payload.currencyIso || getFedapayConfig().currencyIso)
    .trim()
    .toUpperCase()
  const planLabel = String(payload.planLabel || payload.itemLabel || 'Build Africa Sandbox').trim()
  const description = String(
    payload.description || `Paiement sandbox Build Africa - ${planLabel}`,
  ).trim()

  if (amount < 100) {
    throw new Error('amount_too_low')
  }

  if (!customer.firstname || !customer.lastname || !customer.email || !customer.phone) {
    throw new Error('invalid_customer')
  }

  return {
    amount,
    description,
    callback_url: getCallbackUrl(req),
    currency: { iso: currencyIso },
    customer,
    include: 'customer,currency',
  }
}

function extractTransaction(payload) {
  return payload?.['v1/transaction'] || null
}

function serializeTransaction(transaction) {
  if (!transaction) {
    return null
  }

  return {
    id: transaction.id || null,
    reference: transaction.reference || null,
    status: transaction.status || null,
    amount: transaction.amount || null,
    description: transaction.description || null,
    callbackUrl: transaction.callback_url || null,
    createdAt: transaction.created_at || null,
    customerId: transaction.customer_id || null,
    currencyId: transaction.currency_id || null,
    paid: STATUS_SUCCESS.has(String(transaction.status || '')),
  }
}

export function buildFedapayHealthPayload() {
  const config = getFedapayConfig()

  return {
    ok: true,
    provider: 'fedapay',
    configured: isFedapayConfigured(),
    environment: config.environment,
    currencyIso: config.currencyIso,
    callbackUrl: config.callbackUrl || null,
  }
}

export async function handleFedapayHealthRequest(res, origin = '*') {
  json(res, 200, buildFedapayHealthPayload(), origin)
}

export async function handleFedapayCheckoutRequest(req, res, origin = '*') {
  if (!isFedapayConfigured()) {
    json(
      res,
      500,
      {
        error: 'fedapay_not_configured',
        message: 'Definis FEDAPAY_SECRET_KEY et FEDAPAY_ENVIRONMENT pour activer le checkout sandbox.',
      },
      origin,
    )
    return
  }

  try {
    const payload = await readJson(req)
    const transactionPayload = buildCheckoutPayload(payload, req)
    const transactionResponse = await fedapayRequest('/transactions', {
      method: 'POST',
      payload: transactionPayload,
    })
    const transaction = extractTransaction(transactionResponse)

    if (!transaction?.id) {
      throw new Error('fedapay_transaction_missing')
    }

    const tokenResponse = await fedapayRequest(`/transactions/${transaction.id}/token`, {
      method: 'POST',
      payload: {},
    })

    json(
      res,
      200,
      {
        transaction: serializeTransaction(transaction),
        checkoutToken: tokenResponse?.token || null,
        checkoutUrl: tokenResponse?.url || null,
        environment: getFedapayConfig().environment,
      },
      origin,
    )
  } catch (error) {
    json(
      res,
      500,
      {
        error: 'fedapay_checkout_failed',
        message: error instanceof Error ? error.message : 'unknown_error',
      },
      origin,
    )
  }
}

function getQueryValue(req, key) {
  if (req.query && key in req.query) {
    const value = req.query[key]
    return Array.isArray(value) ? value[0] : value
  }

  const origin = getRequestOrigin(req)
  const url = new URL(req.url || '/', origin)
  return url.searchParams.get(key)
}

export async function handleFedapayTransactionStatusRequest(req, res, origin = '*') {
  if (!isFedapayConfigured()) {
    json(
      res,
      500,
      {
        error: 'fedapay_not_configured',
        message: 'Ajoute FEDAPAY_SECRET_KEY pour verifier un statut de transaction.',
      },
      origin,
    )
    return
  }

  const transactionId = String(getQueryValue(req, 'id') || '').trim()
  if (!transactionId) {
    json(
      res,
      400,
      {
        error: 'missing_transaction_id',
        message: 'Passe un id de transaction FedaPay dans ?id=... .',
      },
      origin,
    )
    return
  }

  try {
    const transactionResponse = await fedapayRequest(`/transactions/${encodeURIComponent(transactionId)}`)
    const transaction = extractTransaction(transactionResponse)

    json(
      res,
      200,
      {
        transaction: serializeTransaction(transaction),
        environment: getFedapayConfig().environment,
      },
      origin,
    )
  } catch (error) {
    json(
      res,
      500,
      {
        error: 'fedapay_status_failed',
        message: error instanceof Error ? error.message : 'unknown_error',
      },
      origin,
    )
  }
}

export { handleOptions, methodNotAllowed }
