export class AppError extends Error {
  constructor(status, code, message, details = undefined) {
    super(message);
    this.name = 'AppError';
    this.status = status;
    this.code = code;
    if (details) this.details = details;
  }
}

export function badRequest(message, code = 'bad-request') {
  return new AppError(400, code, message);
}

export function notFound(message = 'Not found', code = 'not-found') {
  return new AppError(404, code, message);
}

export function conflict(message, code = 'conflict') {
  return new AppError(409, code, message);
}

export function upstream(message = 'WhatsApp request failed', code = 'upstream-error', status = 502) {
  return new AppError(status, code, message);
}

export function publicError(error) {
  if (error instanceof AppError) {
    return {
      status: error.status,
      body: {
        error: {
          code: error.code,
          message: error.message,
          ...(error.details ? { details: error.details } : {}),
        },
      },
    };
  }
  return {
    status: 500,
    body: { error: { code: 'internal-error', message: 'Internal server error' } },
  };
}
