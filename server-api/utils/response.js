export function buildPaginationMeta(page, limit, total) {
  const totalPages = Math.max(1, Math.ceil(total / limit))
  return {
    page,
    limit,
    total,
    totalPages,
    hasNextPage: page < totalPages,
    hasPrevPage: page > 1,
  }
}

export function sendSuccess(res, data, message = 'İşlem başarılı', meta = undefined, statusCode = 200) {
  const payload = {
    success: true,
    data,
    message,
    ...(meta ? { meta } : {}),
    timestamp: new Date().toISOString(),
  }
  return res.status(statusCode).json(payload)
}

export function sendError(res, statusCode, code, message, errors = undefined) {
  const payload = {
    success: false,
    data: null,
    message,
    errors: errors ?? [{ code, message }],
    timestamp: new Date().toISOString(),
  }
  return res.status(statusCode).json(payload)
}
