let onUnauthorized = null;

export function setOnUnauthorized(callback) {
  onUnauthorized = callback;
}

export class ApiError extends Error {
  constructor(message, code, status) {
    super(message);
    this.code = code;
    this.status = status;
  }
}

async function parseErrorResponse(response) {
  const body = await response.json().catch(() => null);
  return new ApiError(
    body?.message || 'Unexpected error',
    body?.code || 'UNKNOWN',
    response.status,
  );
}

export async function authFetch(url, options = {}) {
  const token = localStorage.getItem('access_token');

  let response;
  try {
    response = await fetch(url, {
      ...options,
      headers: {
        ...options.headers,
        Authorization: token ? `Bearer ${token}` : '',
        'Content-Type': 'application/json',
      },
    });
  } catch {
    throw new ApiError(
      'Unable to connect to the server. Please try again later.',
      'SERVER_UNAVAILABLE',
      0,
    );
  }

  if (response.status === 401) {
    if (onUnauthorized) onUnauthorized();
    throw new ApiError('Session expired', 'SESSION_EXPIRED', 401);
  }

  if (!response.ok) {
    throw await parseErrorResponse(response);
  }

  return response;
}
