(() => {
  function setNotice(el, text, isError = false) {
    if (!el) return;
    el.hidden = false;
    el.textContent = text;
    el.classList.toggle("is-error", isError);
    el.classList.toggle("admin-notice--error", isError);
  }

  document.addEventListener("DOMContentLoaded", () => {
    const form = document.getElementById("login-form");
    if (!form) return;

    const notice = document.getElementById("form-error") || form.querySelector("[role='alert']");
    const submitBtn = form.querySelector("button[type='submit']");

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const data = new FormData(form);
      const email = String(data.get("email") || data.get("username") || "").trim();
      const password = String(data.get("password") || "");

      if (!email || !password) {
        setNotice(notice, "Введите email и пароль.", true);
        return;
      }

      const origText = submitBtn?.textContent;
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = "Входим...";
      }

      try {
        const body = new URLSearchParams({ username: email, password });
        const res = await fetch(`${API_URL}/auth/login`, {
          method: "POST",
          headers: { "Content-Type": "application/x-www-form-urlencoded" },
          body,
        });
        const payload = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(payload.detail || "Неверный email или пароль");
        if (!payload.access_token) throw new Error("Сервер не вернул токен");

        window.AuthHelper?.setStoredToken(payload.access_token);
        const me = await apiFetch("/auth/me");
        const home = window.AuthHelper?.ROLE_HOME?.[me.role] || "patient/cabinet.html";
        window.location.href = window.AuthHelper ? window.AuthHelper.resolveUrl(home) : home;
      } catch (err) {
        setNotice(notice, err.message || "Ошибка входа", true);
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = origText;
        }
      }
    });
  });
})();