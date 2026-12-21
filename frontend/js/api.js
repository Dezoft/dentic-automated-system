(() => {
  const SCRIPT_SRC = document.currentScript?.src || "";
  const API_URL = "http://127.0.0.1:8000";
  const TOKEN_KEY = "token";

  function resolveFrontendRoot() {
    if (SCRIPT_SRC) {
      return new URL("../", SCRIPT_SRC).href;
    }
    const { origin, pathname } = window.location;
    const idx = pathname.indexOf("/frontend/");
    if (idx !== -1) {
      return `${origin}${pathname.slice(0, idx + "/frontend/".length)}`;
    }
    return new URL("./", window.location.href).href;
  }

  const FRONTEND_ROOT = resolveFrontendRoot();
  const LOGIN_URL = new URL("login.html", FRONTEND_ROOT).href;

  function getToken() {
    return localStorage.getItem(TOKEN_KEY);
  }

  function setToken(token) {
    if (token) localStorage.setItem(TOKEN_KEY, token);
  }

  function removeToken() {
    localStorage.removeItem(TOKEN_KEY);
  }

  function extractErrorMessage(payload, status) {
    if (!payload) return `Ошибка запроса (${status})`;
    if (typeof payload.detail === "string") return payload.detail;

    if (Array.isArray(payload.detail) && payload.detail.length > 0) {
      return payload.detail
        .map((item) => {
          if (typeof item === "string") return item;
          const field = Array.isArray(item.loc) ? item.loc[item.loc.length - 1] : "";
          return field ? `${field}: ${item.msg}` : item.msg || "Ошибка валидации";
        })
        .join("; ");
    }

    return payload.message || `Ошибка запроса (${status})`;
  }

  async function apiFetch(path, options = {}) {
    const token = getToken();
    const headers = new Headers(options.headers || {});

    if (token && !headers.has("Authorization")) {
      headers.set("Authorization", `Bearer ${token}`);
    }

    let body = options.body;
    const isFormData = typeof FormData !== "undefined" && body instanceof FormData;
    const isUrlSearchParams =
      typeof URLSearchParams !== "undefined" && body instanceof URLSearchParams;
    const isStringBody = typeof body === "string";

    if (body != null && !isFormData && !isUrlSearchParams) {
      if (!isStringBody) {
        body = JSON.stringify(body);
      }
      if (!headers.has("Content-Type")) {
        headers.set("Content-Type", "application/json");
      }
    }

    const res = await fetch(`${API_URL}${path}`, {
      ...options,
      headers,
      body,
    });

    if (res.status === 204) {
      return null;
    }

    const contentType = res.headers.get("content-type") || "";
    const isJson = contentType.includes("application/json");
    const payload = isJson
      ? await res.json().catch(() => null)
      : await res.text().catch(() => null);

    if (!res.ok) {
      const isAuthEndpoint =
        path.startsWith("/auth/login") || path.startsWith("/auth/register");

      if (res.status === 401 && !isAuthEndpoint && token) {
        removeToken();
        if (window.location.href !== LOGIN_URL) {
          window.location.href = LOGIN_URL;
        }
      }

      const err = new Error(extractErrorMessage(payload, res.status));
      err.status = res.status;
      err.payload = payload;
      throw err;
    }

    return payload;
  }

  window.API_URL = API_URL;
  window.FRONTEND_ROOT = FRONTEND_ROOT;
  window.LOGIN_URL = LOGIN_URL;
  window.getToken = getToken;
  window.setToken = setToken;
  window.removeToken = removeToken;
  window.apiFetch = apiFetch;
})();