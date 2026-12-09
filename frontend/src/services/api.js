const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://127.0.0.1:8000/api";

const TOKEN_STORAGE_KEY = "cims_auth_tokens";
const USER_STORAGE_KEY = "cims_auth_user";

export class ApiError extends Error {
  constructor(message, status, errors = null) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.errors = errors;
  }
}

export function getStoredTokens() {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(TOKEN_STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function setStoredTokens(tokens, user = null) {
  if (typeof window === "undefined") return;
  if (tokens) {
    window.localStorage.setItem(TOKEN_STORAGE_KEY, JSON.stringify(tokens));
  }
  if (user) {
    window.localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user));
  }
}

export function getStoredUser() {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(USER_STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function clearStoredAuth() {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(TOKEN_STORAGE_KEY);
  window.localStorage.removeItem(USER_STORAGE_KEY);
}

let refreshPromise = null;

async function refreshAccessToken() {
  const tokens = getStoredTokens();
  if (!tokens?.refresh) return null;

  if (!refreshPromise) {
    refreshPromise = fetch(`${API_BASE_URL}/auth/refresh/`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refresh: tokens.refresh }),
    })
      .then(async (res) => {
        if (!res.ok) return null;
        const data = await res.json();
        const updated = {
          access: data.access,
          refresh: data.refresh || tokens.refresh,
        };
        setStoredTokens(updated);
        return updated.access;
      })
      .catch(() => null)
      .finally(() => {
        refreshPromise = null;
      });
  }
  return refreshPromise;
}

function buildQueryString(params = {}) {
  const search = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      search.append(key, String(value));
    }
  });
  const qs = search.toString();
  return qs ? `?${qs}` : "";
}

async function request(path, options = {}, retryOnAuth = true) {
  const { method = "GET", body, headers = {}, skipAuth = false } = options;
  const requestHeaders = {
    "Content-Type": "application/json",
    ...headers,
  };

  if (!skipAuth) {
    const tokens = getStoredTokens();
    if (tokens?.access) {
      requestHeaders.Authorization = `Bearer ${tokens.access}`;
    }
  }

  let response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method,
      headers: requestHeaders,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError(
      "Unable to reach the Django API server. Please ensure the backend is running.",
      0
    );
  }

  if (response.status === 401 && retryOnAuth && !skipAuth) {
    const newAccess = await refreshAccessToken();
    if (newAccess) {
      return request(path, options, false);
    }
    clearStoredAuth();
    if (typeof window !== "undefined") {
      window.dispatchEvent(new Event("cims-auth-expired"));
    }
    throw new ApiError("Your session has expired. Please sign in again.", 401);
  }

  if (response.status === 204) {
    return null;
  }

  let data = null;
  const contentType = response.headers.get("content-type") || "";
  if (contentType.includes("application/json")) {
    data = await response.json();
  } else {
    const text = await response.text();
    data = text ? { message: text } : null;
  }

  if (!response.ok) {
    const message =
      data?.message ||
      data?.detail ||
      `Request failed with status ${response.status}`;
    throw new ApiError(message, response.status, data?.errors || data);
  }

  return data;
}

export const authApi = {
  async login(username, password) {
    const data = await request(
      "/auth/login/",
      { method: "POST", body: { username, password }, skipAuth: true },
      false
    );
    setStoredTokens({ access: data.access, refresh: data.refresh }, data.user);
    return data;
  },
  async logout() {
    const tokens = getStoredTokens();
    try {
      await request("/auth/logout/", {
        method: "POST",
        body: { refresh: tokens?.refresh || "" },
      });
    } catch {
      // Clear local session regardless of server response
    } finally {
      clearStoredAuth();
    }
  },
  me: () => request("/auth/me/"),
  updateProfile: (payload) =>
    request("/auth/me/", { method: "PATCH", body: payload }),
  changePassword: (payload) =>
    request("/auth/change-password/", { method: "POST", body: payload }),
  listUsers: (params) => request(`/auth/users/${buildQueryString(params)}`),
  createUser: (payload) =>
    request("/auth/users/", { method: "POST", body: payload }),
};

export const dashboardApi = {
  getStats: () => request("/dashboard/"),
};

export const systemsApi = {
  list: (params) => request(`/systems/${buildQueryString(params)}`),
  get: (id) => request(`/systems/${id}/`),
  create: (payload) => request("/systems/", { method: "POST", body: payload }),
  update: (id, payload) =>
    request(`/systems/${id}/`, { method: "PUT", body: payload }),
  patch: (id, payload) =>
    request(`/systems/${id}/`, { method: "PATCH", body: payload }),
  remove: (id) => request(`/systems/${id}/`, { method: "DELETE" }),
};

export const employeesApi = {
  list: (params) => request(`/employees/${buildQueryString(params)}`),
  get: (id) => request(`/employees/${id}/`),
  create: (payload) => request("/employees/", { method: "POST", body: payload }),
  update: (id, payload) =>
    request(`/employees/${id}/`, { method: "PUT", body: payload }),
  patch: (id, payload) =>
    request(`/employees/${id}/`, { method: "PATCH", body: payload }),
  remove: (id) => request(`/employees/${id}/`, { method: "DELETE" }),
  departments: () => request("/employees/departments/"),
};

export const assignmentsApi = {
  list: (params) => request(`/assignments/${buildQueryString(params)}`),
  create: (payload) =>
    request("/assignments/", { method: "POST", body: payload }),
  update: (id, payload) =>
    request(`/assignments/${id}/`, { method: "PATCH", body: payload }),
  remove: (id) => request(`/assignments/${id}/`, { method: "DELETE" }),
  returnAsset: (id) =>
    request(`/assignments/${id}/return_asset/`, { method: "POST" }),
};

export const maintenanceApi = {
  list: (params) => request(`/maintenance/${buildQueryString(params)}`),
  create: (payload) =>
    request("/maintenance/", { method: "POST", body: payload }),
  update: (id, payload) =>
    request(`/maintenance/${id}/`, { method: "PATCH", body: payload }),
  remove: (id) => request(`/maintenance/${id}/`, { method: "DELETE" }),
};

export const reportsApi = {
  getAnalytics: () => request("/reports/"),
};
