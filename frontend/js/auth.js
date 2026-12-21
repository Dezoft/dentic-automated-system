(() => {
  const SCRIPT_SRC = document.currentScript?.src || "";

  const ROLE_HOME = {
    patient: "patient/cabinet.html",
    doctor: "doctor/schedule.html",
    admin: "admin/index.html",
  };

  function frontendRootUrl() {
    if (window.FRONTEND_ROOT) return window.FRONTEND_ROOT;
    if (SCRIPT_SRC) return new URL("../", SCRIPT_SRC).href;
    const { origin, pathname } = window.location;
    const idx = pathname.indexOf("/frontend/");
    if (idx !== -1) {
      return `${origin}${pathname.slice(0, idx + "/frontend/".length)}`;
    }
    return new URL("./", window.location.href).href;
  }

  function resolveUrl(relPath) {
    return new URL(relPath, frontendRootUrl()).href;
  }

  function getStoredToken() {
    return typeof getToken === "function" ? getToken() : localStorage.getItem("token");
  }

  function setStoredToken(token) {
    if (typeof setToken === "function") setToken(token);
    else localStorage.setItem("token", token);
  }

  function clearSession() {
    if (typeof removeToken === "function") removeToken();
    else localStorage.removeItem("token");
  }

  async function fetchCurrentUser() {
    if (!getStoredToken() || typeof apiFetch !== "function") {
      return { user: null, unauthorized: true };
    }
    try {
      const user = await apiFetch("/auth/me");
      return { user, unauthorized: false };
    } catch (err) {
      const isUnauthorized =
        err?.status === 401 || /401|unauthorized|не авториз/i.test(String(err?.message || ""));
      return { user: null, unauthorized: isUnauthorized };
    }
  }

  function applyUserLabels(user) {
    if (!user) return;
    const name = user.full_name || user.email || "";
    const userNameEl = document.getElementById("user-name");
    const adminNameEl = document.getElementById("admin-name");
    if (userNameEl) userNameEl.textContent = name;
    if (adminNameEl) adminNameEl.textContent = name;
  }

  function bindLogout() {
    const btn = document.getElementById("logout-btn");
    if (!btn) return;
    btn.addEventListener("click", (e) => {
      e.preventDefault();
      clearSession();
      window.location.href = resolveUrl("login.html");
    });
  }

  function updateNavLogin(user) {
    const navLogin = document.getElementById("nav-login");
    if (!navLogin) return;
    if (!user) {
      navLogin.textContent = "Войти";
      navLogin.href = resolveUrl("login.html");
      return;
    }
    navLogin.textContent = "Кабинет";
    navLogin.href = resolveUrl(ROLE_HOME[user.role] || "patient/cabinet.html");
  }

  function isAuthPage() {
    return Boolean(
      document.getElementById("login-form") ||
      document.getElementById("register-form")
    );
  }

  async function guardRole() {
    const requiredRole = document.body?.dataset?.requireRole;
    const { user, unauthorized } = await fetchCurrentUser();

    if (requiredRole) {
      if (!user) {
        if (unauthorized) {
          clearSession();
          const loginUrl = resolveUrl("login.html");
          if (window.location.href !== loginUrl) {
            window.location.href = loginUrl;
          }
        }
        return null;
      }
      if (user.role !== requiredRole) {
        window.location.href = resolveUrl(ROLE_HOME[user.role] || "index.html");
        return null;
      }
      applyUserLabels(user);
    } else if (isAuthPage() && user) {
      window.location.href = resolveUrl(ROLE_HOME[user.role] || "patient/cabinet.html");
      return user;
    } else {
      updateNavLogin(user);
    }

    window.__currentUser = user;
    return user;
  }

  window.AuthHelper = {
    ROLE_HOME,
    resolveUrl,
    getStoredToken,
    setStoredToken,
    clearSession,
    fetchCurrentUser: async () => (await fetchCurrentUser()).user,
  };

  document.addEventListener("DOMContentLoaded", () => {
    bindLogout();
    window.__authReady = guardRole();
  });
})();