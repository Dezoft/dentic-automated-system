(() => {
  const ROLE_HOME = {
    patient: "patient/cabinet.html",
    doctor: "doctor/schedule.html",
    admin: "admin/index.html",
  };

  function frontendRootUrl() {
    const src = document.currentScript?.src;
    if (src) return new URL("../", src).href;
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
    if (!getStoredToken() || typeof apiFetch !== "function") return null;
    try {
      return await apiFetch("/auth/me");
    } catch {
      return null;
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

  async function guardRole() {
    const requiredRole = document.body?.dataset?.requireRole;
    const user = await fetchCurrentUser();

    if (requiredRole) {
      if (!user) {
        clearSession();
        window.location.href = resolveUrl("login.html");
        return null;
      }
      if (user.role !== requiredRole) {
        window.location.href = resolveUrl(ROLE_HOME[user.role] || "index.html");
        return null;
      }
      applyUserLabels(user);
    } else {
      updateNavLogin(user);
    }

    window.__currentUser = user;
    return user;
  }

  window.AuthHelper = {
    ROLE_HOME,
    resolveUrl,
    setStoredToken,
    clearSession,
    fetchCurrentUser,
  };

  document.addEventListener("DOMContentLoaded", () => {
    bindLogout();
    window.__authReady = guardRole();
  });
})();