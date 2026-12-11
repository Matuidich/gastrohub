import { HttpError } from './errors.js'

export function object(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw new HttpError(400, 'Se esperaba un objeto JSON.')
  return value
}

export function integer(value, label, max) {
  if (!Number.isInteger(value) || value < 1 || value > max) {
    throw new HttpError(400, `${label} debe ser un entero entre 1 y ${max}.`)
  }
  return value
}

export function id(value) {
  return integer(typeof value === 'string' && /^\d+$/.test(value) ? Number(value) : value, 'El identificador', 4294967295)
}

export function text(value, label, min, max) {
  const trimmed = typeof value === 'string' ? value.trim() : ''
  if (typeof value !== 'string' || [...trimmed].length < min || [...trimmed].length > max) {
    throw new HttpError(400, `${label} debe tener entre ${min} y ${max} caracteres.`)
  }
  return trimmed
}

export function choice(value, options, label) {
  if (!options.includes(value)) throw new HttpError(400, `${label} no es válido.`)
  return value
}

export function amount(value, label, min, max, precision) {
  const scaled = value * 10 ** precision
  if (typeof value !== 'number' || !Number.isFinite(value) || value < min || value > max ||
      Math.abs(scaled - Math.round(scaled)) > 0.000001) {
    throw new HttpError(400, `${label} debe estar entre ${min} y ${max}, con hasta ${precision} decimales.`)
  }
  return value
}

export function imageUrl(value) {
  const image = text(value, 'La imagen', 1, 2048)
  if (/^\/images\/[a-z0-9_-]+\.(avif|webp|png|jpe?g)$/i.test(image)) return image
  const url = URL.parse(image)
  if (url?.protocol !== 'https:' || url.username || url.password) {
    throw new HttpError(400, 'Usa una URL HTTPS de imagen o una ruta local de /images/.')
  }
  return url.href
}
