import { HttpErrorResponse } from '@angular/common/http';

/**
 * Every error the API sends is ProblemDetails JSON (see the backend's error handling).
 * This is that shape, plus what we add on the client side, so the rest of the app never
 * reads a raw HttpErrorResponse.
 */
export interface ApiError {
  /** HTTP status. 0 = the request never got an answer (API down, no network, CORS). */
  status: number;
  /** Stable machine-readable reason, e.g. "invalid_credentials", "validation_failed". */
  code: string;
  title: string;
  detail?: string;
  /** Field errors for 400s: { "email": ["..."] }. Keys are camelCase, same as our form control names. */
  errors: Record<string, string[]>;
  /** The id to quote to support: the same one is in every server log line for that request. */
  correlationId?: string;
}

interface ProblemDetailsBody {
  title?: string;
  detail?: string;
  code?: string;
  errors?: Record<string, string[]>;
  correlationId?: string;
}

export function toApiError(error: HttpErrorResponse): ApiError {
  const body: ProblemDetailsBody =
    error.error && typeof error.error === 'object' ? (error.error as ProblemDetailsBody) : {};

  return {
    status: error.status,
    code: body.code ?? (error.status === 0 ? 'network_error' : 'http_' + error.status),
    title: body.title ?? error.statusText,
    detail: body.detail,
    errors: body.errors ?? {},
    // The header is readable once the API exposes it (CORS .WithExposedHeaders); the body always has it.
    correlationId: body.correlationId ?? error.headers?.get('X-Correlation-ID') ?? undefined,
  };
}

export function isApiError(value: unknown): value is ApiError {
  return (
    typeof value === 'object' &&
    value !== null &&
    'status' in value &&
    'code' in value &&
    'errors' in value
  );
}
