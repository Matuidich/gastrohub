export class HttpError extends Error {
  constructor(status, message) {
    super(message)
    this.status = status
  }
}

export function errorHandler(error, _req, res, next) {
  if (res.headersSent) return next(error)
  if (error instanceof HttpError) return res.status(error.status).json({ message: error.message })
  if (error.type === 'entity.parse.failed') return res.status(400).json({ message: 'El JSON de la solicitud no es válido.' })
  if (error.type === 'entity.too.large') return res.status(413).json({ message: 'La solicitud es demasiado grande.' })
  if (error.code === 'ER_DUP_ENTRY') return res.status(409).json({ message: 'Ya existe un registro con esos datos.' })
  if (error.code === 'ER_NO_REFERENCED_ROW_2') return res.status(409).json({ message: 'El registro relacionado ya no existe.' })
  if (['ER_LOCK_DEADLOCK', 'ER_LOCK_WAIT_TIMEOUT'].includes(error.code)) {
    return res.status(409).json({ message: 'Otro cambio está en curso. Intenta guardar nuevamente.' })
  }
  console.error('Error de API:', error.code ?? error.name)
  res.status(500).json({ message: 'No se pudo completar la operación.' })
}
