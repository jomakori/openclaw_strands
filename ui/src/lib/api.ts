/**
 * API configuration and utilities for Strands UI.
 * Centralizes API base URL, default headers, and request helpers.
 */

// API base URL - can be overridden by environment variable
export const API_BASE_URL =
  (import.meta as any).env.VITE_API_BASE_URL || "http://localhost:8765/api";

/**
 * Default fetch configuration for API requests.
 */
export const defaultFetchConfig: RequestInit = {
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
  credentials: "include", // Include cookies for authentication
};

/**
 * Creates a configured fetch function with default headers and error handling.
 * @param endpoint - API endpoint (relative to API_BASE_URL)
 * @param options - Additional fetch options
 * @returns Promise with parsed JSON response
 * @throws {ApiError} If response is not OK
 */
export async function apiFetch<T = any>(
  endpoint: string,
  options: RequestInit = {},
): Promise<T> {
  const url = `${API_BASE_URL}${endpoint.startsWith("/") ? endpoint : `/${endpoint}`}`;

  const config: RequestInit = {
    ...defaultFetchConfig,
    ...options,
    headers: {
      ...defaultFetchConfig.headers,
      ...options.headers,
    },
  };

  const response = await fetch(url, config);

  if (!response.ok) {
    throw new ApiError(
      `API request failed: ${response.status} ${response.statusText}`,
      response.status,
      await response.text().catch(() => ""),
    );
  }

  // Handle empty responses (e.g., 204 No Content)
  const contentType = response.headers.get("content-type");
  if (contentType && contentType.includes("application/json")) {
    return response.json();
  }

  return {} as T;
}

/**
 * API error class with status code and response text.
 */
export class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
    public responseText?: string,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

/**
 * Helper for GET requests.
 */
export function apiGet<T = any>(
  endpoint: string,
  options?: RequestInit,
): Promise<T> {
  return apiFetch<T>(endpoint, { ...options, method: "GET" });
}

/**
 * Helper for POST requests.
 */
export function apiPost<T = any>(
  endpoint: string,
  data?: any,
  options?: RequestInit,
): Promise<T> {
  return apiFetch<T>(endpoint, {
    ...options,
    method: "POST",
    body: data ? JSON.stringify(data) : undefined,
  });
}

/**
 * Helper for PUT requests.
 */
export function apiPut<T = any>(
  endpoint: string,
  data?: any,
  options?: RequestInit,
): Promise<T> {
  return apiFetch<T>(endpoint, {
    ...options,
    method: "PUT",
    body: data ? JSON.stringify(data) : undefined,
  });
}

/**
 * Helper for PATCH requests.
 */
export function apiPatch<T = any>(
  endpoint: string,
  data?: any,
  options?: RequestInit,
): Promise<T> {
  return apiFetch<T>(endpoint, {
    ...options,
    method: "PATCH",
    body: data ? JSON.stringify(data) : undefined,
  });
}

/**
 * Helper for DELETE requests.
 */
export function apiDelete<T = any>(
  endpoint: string,
  options?: RequestInit,
): Promise<T> {
  return apiFetch<T>(endpoint, { ...options, method: "DELETE" });
}

/**
 * Sets an authentication token for future API requests.
 * @param token - Bearer token
 */
export function setAuthToken(token: string | null) {
  if (token) {
    defaultFetchConfig.headers = {
      ...defaultFetchConfig.headers,
      Authorization: `Bearer ${token}`,
    };
  } else {
    delete (defaultFetchConfig.headers as any).Authorization;
  }
}

/**
 * Removes authentication token from default headers.
 */
export function clearAuthToken() {
  delete (defaultFetchConfig.headers as any).Authorization;
}

/**
 * Utility to check if the API is reachable (health check).
 */
export async function checkApiHealth(): Promise<boolean> {
  try {
    const response = await fetch(`${API_BASE_URL}/health`, {
      method: "HEAD",
      signal: AbortSignal.timeout(5000),
    });
    return response.ok;
  } catch {
    return false;
  }
}

/**
 * Creates an API client with predefined endpoints.
 * Useful for services that need to interact with specific API resources.
 */
export function createApiClient(baseEndpoint: string) {
  return {
    get: <T = any>(path: string = "", options?: RequestInit) =>
      apiGet<T>(`${baseEndpoint}${path}`, options),
    post: <T = any>(path: string = "", data?: any, options?: RequestInit) =>
      apiPost<T>(`${baseEndpoint}${path}`, data, options),
    put: <T = any>(path: string = "", data?: any, options?: RequestInit) =>
      apiPut<T>(`${baseEndpoint}${path}`, data, options),
    patch: <T = any>(path: string = "", data?: any, options?: RequestInit) =>
      apiPatch<T>(`${baseEndpoint}${path}`, data, options),
    delete: <T = any>(path: string = "", options?: RequestInit) =>
      apiDelete<T>(`${baseEndpoint}${path}`, options),
  };
}

// Pre-configured API clients for common resources
export const strandsApi = createApiClient("/strands");
export const tagsApi = createApiClient("/tags");
export const importApi = createApiClient("/import");
