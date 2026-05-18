import { createServer } from 'node:http'
import {
  buildHealthPayload,
  handleAssistantChatRequest,
  handleHealthRequest,
  handleOptions,
  json,
  loadLocalEnvFiles,
} from './afri.mjs'
import {
  buildFedapayHealthPayload,
  handleFedapayCheckoutRequest,
  handleFedapayHealthRequest,
  handleFedapayTransactionStatusRequest,
} from './fedapay.mjs'

loadLocalEnvFiles()

const HOST = process.env.API_HOST || '127.0.0.1'
const PORT = Number.parseInt(process.env.API_PORT || '8787', 10)

const server = createServer(async (req, res) => {
  const origin = req.headers.origin || '*'
  const url = new URL(req.url || '/', `http://${req.headers.host || `${HOST}:${PORT}`}`)

  if (req.method === 'OPTIONS') {
    handleOptions(res, origin)
    return
  }

  if (req.method === 'GET' && url.pathname === '/api/health') {
    await handleHealthRequest(res, origin)
    return
  }

  if (req.method === 'GET' && url.pathname === '/api/payments/fedapay/health') {
    await handleFedapayHealthRequest(res, origin)
    return
  }

  if (req.method === 'POST' && url.pathname === '/api/assistant/chat') {
    await handleAssistantChatRequest(req, res, origin)
    return
  }

  if (req.method === 'POST' && url.pathname === '/api/payments/fedapay/checkout') {
    await handleFedapayCheckoutRequest(req, res, origin)
    return
  }

  if (req.method === 'GET' && url.pathname === '/api/payments/fedapay/transaction') {
    await handleFedapayTransactionStatusRequest(req, res, origin)
    return
  }

  json(res, 404, { error: 'not_found' }, origin)
})

server.listen(PORT, HOST, () => {
  const config = buildHealthPayload()
  const payment = buildFedapayHealthPayload()
  console.log(`Agents Social API listening on http://${HOST}:${PORT}`)
  console.log(`Afri endpoint: ${config.baseUrl}`)
  console.log(`Afri model: ${config.model}`)
  console.log(`FedaPay environment: ${payment.environment}`)
  console.log(`FedaPay currency: ${payment.currencyIso}`)
})
