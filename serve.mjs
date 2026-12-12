import { readFile } from 'node:fs/promises'
import { createServer } from 'node:http'
import { extname } from 'node:path'

const root = new URL('./dist/', import.meta.url)
const types = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
}
const port = Number(process.env.PORT ?? 4173)

const researchSystem = [
  'You are an agronomy data estimator for hydroponic greenhouse modeling.',
  'Return ONLY a JSON object with keys: id (lowercase-hyphenated), name (display),',
  'category (one of microgreen, leafy green, herb, fruiting vegetable, legume, root vegetable, grass),',
  'yieldPerM2 (hydroponic annual kg per m2), pricePerKg (USD), costPerKg (USD),',
  'tempMin and tempMax (optimal air temperature Celsius), frost (boolean),',
  'nutrition (array of 1-3 tags from vitamin-a, vitamin-c, vitamin-k, folate, iron, protein, fiber, antioxidants),',
  'notes (one short cultivation phrase).',
  'Use realistic agronomic estimates. No markdown, no explanation.',
].join(' ')

const researchLog = new Map()
const RESEARCH_LIMIT = 10
const RESEARCH_WINDOW = 60 * 60 * 1000

function researchAllowed(ip) {
  const now = Date.now()
  const entries = (researchLog.get(ip) ?? []).filter(time => now - time < RESEARCH_WINDOW)
  if (entries.length >= RESEARCH_LIMIT) {
    researchLog.set(ip, entries)
    return false
  }
  entries.push(now)
  researchLog.set(ip, entries)
  if (researchLog.size > 5000) researchLog.clear()
  return true
}

async function cropResearch(request, response) {
  const forwarded = String(request.headers['fly-client-ip'] ?? request.headers['x-forwarded-for'] ?? '')
  const ip = forwarded.split(',')[0].trim() || request.socket.remoteAddress || 'unknown'
  if (!researchAllowed(ip)) {
    response.writeHead(429, { 'Content-Type': 'text/plain' }).end('Too many research requests. Try again later or add the crop manually.')
    return
  }
  const key = process.env.DEEPSEEK_API_KEY
  if (!key) {
    response.writeHead(503, { 'Content-Type': 'text/plain' }).end('Crop research is not configured on this server.')
    return
  }
  let body = ''
  for await (const chunk of request) {
    body += chunk
    if (body.length > 4000) break
  }
  let crop = ''
  try {
    crop = String(JSON.parse(body).crop || '').slice(0, 80).trim()
  } catch {
    crop = ''
  }
  if (!crop) {
    response.writeHead(400, { 'Content-Type': 'text/plain' }).end('A crop name is required.')
    return
  }
  try {
    const upstream = await fetch('https://api.deepseek.com/chat/completions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + key },
      body: JSON.stringify({
        model: 'deepseek-flash',
        max_tokens: 700,
        response_format: { type: 'json_object' },
        messages: [
          { role: 'system', content: researchSystem },
          { role: 'user', content: 'Crop: ' + crop },
        ],
      }),
      signal: AbortSignal.timeout(25000),
    })
    if (!upstream.ok) throw new Error('upstream ' + upstream.status)
    const data = await upstream.json()
    const content = data.choices?.[0]?.message?.content ?? ''
    const parsed = JSON.parse(content)
    const numeric = ['yieldPerM2', 'pricePerKg', 'costPerKg', 'tempMin', 'tempMax']
    for (const field of numeric) {
      parsed[field] = Number(parsed[field])
      if (!Number.isFinite(parsed[field])) throw new Error('bad field ' + field)
    }
    parsed.id = String(parsed.id || crop.toLowerCase().replace(/[^a-z0-9]+/g, '-')).slice(0, 60)
    parsed.name = String(parsed.name || crop).slice(0, 80)
    parsed.notes = String(parsed.notes || '').slice(0, 160)
    parsed.frost = Boolean(parsed.frost)
    if (!Array.isArray(parsed.nutrition)) parsed.nutrition = []
    response.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' }).end(JSON.stringify(parsed))
  } catch {
    response.writeHead(502, { 'Content-Type': 'text/plain' }).end('Crop research failed. Try again or adjust values manually.')
  }
}

async function serve(request, response) {
  if (request.method === 'POST' && new URL(request.url, 'http://localhost').pathname === '/api/crop-research') {
    await cropResearch(request, response)
    return
  }
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    response.writeHead(405, { Allow: 'GET, HEAD' }).end()
    return
  }
  let pathname
  try {
    pathname = new URL(request.url, 'http://localhost').pathname
  } catch {
    response.writeHead(400).end()
    return
  }
  const isPage = !pathname.startsWith('/assets/') && !extname(pathname)
  const path = isPage ? 'index.html' : pathname.slice(1)
  if (!/^(?:assets\/)?[\w.-]+$/.test(path) || !Object.hasOwn(types, extname(path))) {
    response.writeHead(404).end()
    return
  }
  const data = await readFile(new URL(path, root)).catch(error => {
    if (error.code === 'ENOENT' || error.code === 'EISDIR') return null
    throw error
  })
  if (!data) return response.writeHead(404).end()
  response.writeHead(200, {
    'Content-Type': types[extname(path)],
    'Content-Length': data.length,
    'X-Content-Type-Options': 'nosniff',
  }).end(request.method === 'HEAD' ? undefined : data)
}

createServer((request, response) => {
  void serve(request, response).catch(() => {
    if (response.headersSent || response.destroyed) {
      response.destroy()
    } else {
      response.writeHead(500).end()
    }
  })
}).listen(port, '0.0.0.0', () => console.log('AGIS listening on http://0.0.0.0:' + port))
