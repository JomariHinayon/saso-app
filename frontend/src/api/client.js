const BASE = '/api'

function getCsrf() {
  return document.cookie.split('; ').find(r => r.startsWith('csrftoken='))?.split('=')[1] ?? ''
}

async function request(path, options = {}) {
  const isFormData = typeof FormData !== 'undefined' && options.body instanceof FormData
  const isWrite = options.method && options.method !== 'GET' && options.method !== 'HEAD'
  const res = await fetch(`${BASE}${path}`, {
    credentials: 'include',
    headers: {
      ...(!isFormData ? { 'Content-Type': 'application/json' } : {}),
      ...(isWrite ? { 'X-CSRFToken': getCsrf() } : {}),
      ...options.headers,
    },
    ...options,
  })
  if (res.status === 401) {
    window.dispatchEvent(new Event('auth:unauthorized'))
    throw new Error('Unauthorized')
  }
  if (!res.ok) throw new Error(`API error ${res.status}`)
  if (res.status === 204) return null
  return res.json()
}

export const api = {
  get:    (path)       => request(path),
  post:   (path, body) => request(path, { method: 'POST',   body: body instanceof FormData ? body : JSON.stringify(body) }),
  put:    (path, body) => request(path, { method: 'PUT',    body: body instanceof FormData ? body : JSON.stringify(body) }),
  patch:  (path, body) => request(path, { method: 'PATCH',  body: body instanceof FormData ? body : JSON.stringify(body) }),
  delete: (path)       => request(path, { method: 'DELETE' }),
}
