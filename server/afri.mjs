import { existsSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'

export function loadLocalEnvFiles(cwd = process.cwd()) {
  const initialEnvKeys = new Set(Object.keys(process.env))

  loadEnvFile(resolve(cwd, '.env'), { initialEnvKeys })
  loadEnvFile(resolve(cwd, '.env.local'), { initialEnvKeys, override: true })
}

function loadEnvFile(filePath, { initialEnvKeys, override = false }) {
  if (!existsSync(filePath)) {
    return
  }

  const lines = readFileSync(filePath, 'utf8').split(/\r?\n/)

  for (const line of lines) {
    const trimmed = line.trim()
    if (!trimmed || trimmed.startsWith('#')) {
      continue
    }

    const separatorIndex = trimmed.indexOf('=')
    if (separatorIndex === -1) {
      continue
    }

    const key = trimmed.slice(0, separatorIndex).trim()
    const rawValue = trimmed.slice(separatorIndex + 1).trim()

    if (!key || initialEnvKeys.has(key) || (!override && process.env[key])) {
      continue
    }

    process.env[key] = rawValue.replace(/^['"]|['"]$/g, '')
  }
}

export function getConfig() {
  return {
    baseUrl: process.env.AFRI_BASE_URL || 'https://build.lewisnote.com/v1',
    apiKey: process.env.AFRI_API_KEY || '',
    model: process.env.AFRI_MODEL_CHAT || process.env.AFRI_MODEL || 'claude-sonnet-4.7',
  }
}

export function isConfigured() {
  return typeof process.env.AFRI_API_KEY === 'string' && process.env.AFRI_API_KEY.trim().length > 20
}

export function json(res, statusCode, payload, origin = '*') {
  res.writeHead(statusCode, {
    'access-control-allow-origin': origin,
    'access-control-allow-methods': 'GET,POST,OPTIONS',
    'access-control-allow-headers': 'content-type',
    'content-type': 'application/json; charset=utf-8',
  })

  if (statusCode === 204) {
    res.end()
    return
  }

  res.end(JSON.stringify(payload))
}

export function handleOptions(res, origin = '*') {
  json(res, 204, {}, origin)
}

export function methodNotAllowed(res, allowedMethod, origin = '*') {
  json(
    res,
    405,
    {
      error: 'method_not_allowed',
      message: `Utilise ${allowedMethod} pour cette route.`,
    },
    origin,
  )
}

export async function readJson(req) {
  if (req.body && typeof req.body === 'object') {
    return req.body
  }

  if (typeof req.body === 'string') {
    if (!req.body) {
      return {}
    }

    try {
      return JSON.parse(req.body)
    } catch {
      throw new Error('invalid_json')
    }
  }

  return new Promise((resolvePromise, rejectPromise) => {
    let raw = ''

    req.on('data', (chunk) => {
      raw += chunk
      if (raw.length > 1_000_000) {
        rejectPromise(new Error('payload_too_large'))
        req.destroy()
      }
    })

    req.on('end', () => {
      if (!raw) {
        resolvePromise({})
        return
      }

      try {
        resolvePromise(JSON.parse(raw))
      } catch {
        rejectPromise(new Error('invalid_json'))
      }
    })

    req.on('error', rejectPromise)
  })
}

function normalizeContext(context) {
  if (!Array.isArray(context)) {
    return []
  }

  return context
    .filter((item) => item && typeof item === 'object')
    .map((item) => ({
      role: item.role === 'assistant' ? 'assistant' : 'user',
      content: String(item.content || '').trim(),
    }))
    .filter((item) => item.content)
}

export function extractText(result) {
  if (result && Array.isArray(result.content)) {
    return result.content
      .filter((item) => item && item.type === 'text' && typeof item.text === 'string')
      .map((item) => item.text.trim())
      .filter(Boolean)
      .join('\n')
      .trim()
  }

  if (!result || !Array.isArray(result.choices)) {
    return ''
  }

  const choice = result.choices[0] || {}
  if (choice.message && typeof choice.message.content === 'string') {
    return choice.message.content.trim()
  }

  return typeof choice.text === 'string' ? choice.text.trim() : ''
}

function isClaudeModel(model) {
  return typeof model === 'string' && model.trim().toLowerCase().startsWith('claude')
}

async function callAnthropicChat({ baseUrl, apiKey, model, system, messages }) {
  const endpoint = `${String(baseUrl).replace(/\/+$/, '')}/anthropic/v1/messages`
  const response = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'anthropic-version': '2023-06-01',
      'content-type': 'application/json',
      authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      system,
      max_tokens: 1200,
      temperature: 0.25,
      messages,
    }),
  })

  if (!response.ok) {
    const detail = await response.text().catch(() => '')
    throw new Error(`afri_http_${response.status}${detail ? `:${detail.slice(0, 180)}` : ''}`)
  }

  return response.json()
}

async function callOpenAiCompatibleChat({ baseUrl, apiKey, model, system, messages }) {
  const endpoint = `${String(baseUrl).replace(/\/+$/, '')}/chat/completions`
  const response = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      temperature: 0.25,
      max_tokens: 1200,
      messages: [{ role: 'system', content: system }, ...messages],
    }),
  })

  if (!response.ok) {
    const detail = await response.text().catch(() => '')
    throw new Error(`afri_http_${response.status}${detail ? `:${detail.slice(0, 180)}` : ''}`)
  }

  return response.json()
}

export async function callAfriChat({ system, message, context, model }) {
  const config = getConfig()
  const targetModel = model || config.model
  const messages = [...normalizeContext(context), { role: 'user', content: message }]

  if (isClaudeModel(targetModel)) {
    return callAnthropicChat({
      baseUrl: config.baseUrl,
      apiKey: config.apiKey,
      model: targetModel,
      system,
      messages,
    })
  }

  return callOpenAiCompatibleChat({
    baseUrl: config.baseUrl,
    apiKey: config.apiKey,
    model: targetModel,
    system,
    messages,
  })
}

export function buildHealthPayload() {
  const config = getConfig()

  return {
    ok: true,
    provider: 'afri',
    configured: isConfigured(),
    baseUrl: config.baseUrl,
    model: config.model,
  }
}

export async function handleHealthRequest(res, origin = '*') {
  json(res, 200, buildHealthPayload(), origin)
}

export async function handleAssistantChatRequest(req, res, origin = '*') {
  if (!isConfigured()) {
    json(
      res,
      500,
      {
        error: 'afri_not_configured',
        message: 'Definis AFRI_API_KEY en local ou dans les variables Vercel pour utiliser build.lewisnote.com.',
      },
      origin,
    )
    return
  }

  try {
    const payload = await readJson(req)
    const message = String(payload.message || '').trim()
    const system = String(payload.system || '').trim()

    if (!message || !system) {
      json(
        res,
        400,
        { error: 'invalid_payload', message: 'message et system sont requis.' },
        origin,
      )
      return
    }

    const result = await callAfriChat({
      system,
      message,
      context: payload.context,
      model: payload.model,
    })

    json(
      res,
      200,
      {
        reply: extractText(result),
        provider: 'afri',
        model: payload.model || getConfig().model,
      },
      origin,
    )
  } catch (error) {
    json(
      res,
      500,
      {
        error: 'afri_request_failed',
        message: error instanceof Error ? error.message : 'unknown_error',
      },
      origin,
    )
  }
}
