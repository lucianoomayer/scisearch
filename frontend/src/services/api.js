import { BASE_USER_URL, BASE_ARTICLE_URL, BASE_ARTICLE_FAVORITE_URL } from '../config.js';
import { authFetch, ApiError } from './authFetch.js';

async function parseErrorResponse(response, fallbackMessage) {
  const body = await response.json().catch(() => null);
  return new ApiError(
    body?.message || fallbackMessage,
    body?.code || 'UNKNOWN',
    response.status,
  );
}

async function safeFetch(url, options) {
  try {
    return await fetch(url, options);
  } catch {
    throw new ApiError(
      'Unable to connect to the server. Please try again later.',
      'SERVER_UNAVAILABLE',
      0,
    );
  }
}

export async function loginUser(email, password) {
  const response = await safeFetch(`${BASE_USER_URL}/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  if (!response.ok) {
    throw await parseErrorResponse(response, 'Invalid credentials');
  }
  return response.json();
}

export async function registerUser(name, email, password) {
  const response = await safeFetch(`${BASE_USER_URL}/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, email, password }),
  });
  if (!response.ok) {
    throw await parseErrorResponse(response, 'Registration failed');
  }
  return response.json();
}

export async function fetchArticles(query, filter = {}) {
  const params = new URLSearchParams({ query });
  if (filter.startYear) params.append('startYear', filter.startYear);
  if (filter.endYear) params.append('endYear', filter.endYear);

  const response = await safeFetch(`${BASE_ARTICLE_URL}?${params}`, {
    headers: { Accept: 'application/json' },
  });
  if (!response.ok) {
    throw await parseErrorResponse(response, 'Error retrieving articles');
  }
  return response.json();
}

export async function saveArticle(article) {
  return authFetch(BASE_ARTICLE_FAVORITE_URL, {
    method: 'POST',
    body: JSON.stringify({
      externalId: article.externalId,
      title: article.title,
      url: article.url,
      publicationYear: article.publicationYear,
      source: article.source,
    }),
  });
}

export async function fetchFavoriteArticles() {
  const response = await authFetch(BASE_ARTICLE_FAVORITE_URL);
  return response.json();
}

export async function deleteArticle(favoriteId) {
  return authFetch(`${BASE_ARTICLE_FAVORITE_URL}/${favoriteId}`, {
    method: 'DELETE',
  });
}
