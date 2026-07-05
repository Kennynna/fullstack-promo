import { ApiError, ApiErrorCode } from './errors';

const API_BASE = '/api';
const REQUEST_TIMEOUT_MS = 6000;
const MAX_ATTEMPTS = 3;

function isOffline(): boolean {
  return typeof navigator !== 'undefined' && !navigator.onLine;
}

function getOfflineMessage(): string {
  return 'Плохое интернет-соединение. Проверьте подключение.';
}

async function fetchWithTimeout(
  url: string,
  options: RequestInit,
  timeoutMs: number,
): Promise<Response> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  try {
    return await fetch(url, {
      ...options,
      signal: controller.signal,
    });
  } finally {
    clearTimeout(timeoutId);
  }
}

function mapAttemptError(error: unknown, attempt: number): ApiError {
  if (error instanceof ApiError && error.code === ApiErrorCode.Http) {
    return error;
  }

  if (isOffline()) {
    return new ApiError(getOfflineMessage(), ApiErrorCode.Offline);
  }

  if (error instanceof DOMException && error.name === 'AbortError') {
    return new ApiError(
      attempt >= MAX_ATTEMPTS
        ? 'Запрос не выполнен вовремя. Попробуйте повторить позже.'
        : 'Превышено время ожидания ответа',
      ApiErrorCode.Timeout,
    );
  }

  if (error instanceof TypeError) {
    return new ApiError(
      'Ошибка сети. Попробуйте повторить позже.',
      ApiErrorCode.Network,
    );
  }

  if (error instanceof ApiError) {
    return error;
  }

  return new ApiError('Произошла ошибка при выполнении запроса', ApiErrorCode.Network);
}

async function parseResponseBody<T>(response: Response): Promise<T> {
  if (response.status === 204 || response.status === 205) {
    return undefined as T;
  }

  const contentLength = response.headers.get('content-length');
  if (contentLength === '0') {
    return undefined as T;
  }

  const text = await response.text();
  if (!text.trim()) {
    return undefined as T;
  }

  try {
    return JSON.parse(text) as T;
  } catch {
    throw new ApiError('Некорректный ответ сервера', ApiErrorCode.Network);
  }
}

export async function request<T>(url: string, options?: RequestInit): Promise<T> {
  if (isOffline()) {
    throw new ApiError(
      'Нет подключения к интернету. Проверьте соединение.',
      ApiErrorCode.Offline,
    );
  }

  let lastError: ApiError | null = null;

  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt += 1) {
    if (isOffline()) {
      throw new ApiError(getOfflineMessage(), ApiErrorCode.Offline);
    }

    try {
      const response = await fetchWithTimeout(
        `${API_BASE}${url}`,
        {
          headers: { 'Content-Type': 'application/json', ...options?.headers },
          ...options,
        },
        REQUEST_TIMEOUT_MS,
      );

      if (!response.ok) {
        const errorBody = await response.text();
        let message = response.statusText;

        if (errorBody.trim()) {
          try {
            const error = JSON.parse(errorBody) as { message?: string | string[] };
            if (Array.isArray(error.message)) {
              message = error.message.join(', ');
            } else if (error.message) {
              message = error.message;
            }
          } catch {
            message = errorBody;
          }
        }

        throw new ApiError(
          message || `HTTP ${response.status}`,
          ApiErrorCode.Http,
          response.status,
        );
      }

      return parseResponseBody<T>(response);
    } catch (error) {
      if (error instanceof ApiError && error.code === ApiErrorCode.Http) {
        throw error;
      }

      lastError = mapAttemptError(error, attempt);

      if (attempt < MAX_ATTEMPTS) {
        continue;
      }
    }
  }

  throw lastError!;
}
