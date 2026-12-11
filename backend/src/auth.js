import { HttpError } from './errors.js'

const invalidTokenMessages = new Set(['invalid token', 'invalid signature', 'jwt malformed', 'jwt expired', 'jwt not active'])

export async function authenticate(req, res, next) {
  const token = req.get('authorization')?.match(/^Bearer ([\w-]+\.[\w-]+\.[\w-]+)$/i)?.[1]
  if (!token || token.length > 4096) throw new HttpError(401, 'Inicia sesión para continuar.')

  let response
  try {
    response = await fetch('https://dummyjson.com/auth/me', {
      headers: { Authorization: `Bearer ${token}` },
      redirect: 'error',
      signal: AbortSignal.timeout(5000),
    })
  } catch {
    throw new HttpError(503, 'El servicio de autenticación no está disponible.')
  }
  const profile = await response.json().catch(() => null)
  const message = typeof profile?.message === 'string' ? profile.message.toLowerCase() : ''
  if ([400, 401, 403].includes(response.status) || invalidTokenMessages.has(message)) {
    throw new HttpError(401, 'La sesión es inválida o ha expirado.')
  }
  if (!response.ok) throw new HttpError(503, 'No se pudo verificar la sesión.')

  if (!Number.isInteger(profile?.id) || typeof profile.username !== 'string' ||
      typeof profile.firstName !== 'string' || typeof profile.lastName !== 'string') {
    throw new HttpError(503, 'El proveedor devolvió un perfil inválido.')
  }
  res.locals.user = {
    id: profile.id,
    username: profile.username,
    firstName: profile.firstName,
    lastName: profile.lastName,
    role: profile.role === 'admin' ? 'admin' : 'guest',
  }
  next()
}

export function requireAdmin(_req, res, next) {
  if (res.locals.user.role !== 'admin') throw new HttpError(403, 'Esta operación requiere una cuenta de administrador.')
  next()
}
