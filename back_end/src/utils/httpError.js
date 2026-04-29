export class HttpError extends Error {
  constructor(status, message, details) {
    super(message);
    this.status = status;
    this.details = details;
  }
}

export function badRequest(message, details) {
  return new HttpError(400, message ?? "Bad Request", details);
}

export function unauthorized(message) {
  return new HttpError(401, message ?? "Unauthorized");
}

export function forbidden(message) {
  return new HttpError(403, message ?? "Forbidden");
}

export function notFound(message) {
  return new HttpError(404, message ?? "Not Found");
}

