import {
  handleFedapayTransactionStatusRequest,
  handleOptions,
  methodNotAllowed,
} from '../../../server/fedapay.mjs'

export default async function handler(req, res) {
  const origin = req.headers.origin || '*'

  if (req.method === 'OPTIONS') {
    handleOptions(res, origin)
    return
  }

  if (req.method !== 'GET') {
    methodNotAllowed(res, 'GET', origin)
    return
  }

  await handleFedapayTransactionStatusRequest(req, res, origin)
}
