import {
  handleFedapayCheckoutRequest,
  handleOptions,
  methodNotAllowed,
} from '../../../server/fedapay.mjs'

export default async function handler(req, res) {
  const origin = req.headers.origin || '*'

  if (req.method === 'OPTIONS') {
    handleOptions(res, origin)
    return
  }

  if (req.method !== 'POST') {
    methodNotAllowed(res, 'POST', origin)
    return
  }

  await handleFedapayCheckoutRequest(req, res, origin)
}
