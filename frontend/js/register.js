(() => {
  function setNotice(el, text, isError = false) {
    if (!el) return;
    el.hidden = false;
    el.textContent = text;
    el.classList.toggle("is-error", isError);
    el.classList.toggle("admin-notice--error", isError);
  }

  document.addEventListener("DOMContentLoaded", () => {
    const form = document.getElementById("register-form");
    if (!form) return;

    const notice = document.getElementById("form-error") || form.querySelector("[role='alert']");
    const consent = document.getElementById("consent");
    const submitBtn = form.querySelector("button[type='submit']");

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const data = new FormData(form);
      const payload = {
        full_name: String(data.get("full_name") || "").trim(),
        phone: String(data.get("phone") || "").trim(),
        email: String(data.get("email") || "").trim(),
        password: String(data.get("password") || ""),
      };

      if (!payload.full_name || !payload.phone || !payload.email || !payload.password) {
        setNotice(notice, "Заполните все обязательные поля.", true);
        return;
      }
      if (payload.password.length < 8) {
        setNotice(notice, "Пароль должен быть не короче 8 символов.", true);
        return;
      }
      if (consent && !consent.checked) {
        setNotice(notice, "Подтвердите согласие на обработку персональных данных.", true);
        return;
      }

      const origText = submitBtn?.textContent;
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = "Регистрируем...";
      }

      try {
        await apiFetch("/auth/register", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        setNotice(notice, "Аккаунт создан. Перенаправляем на вход...", false);
        setTimeout(() => {
          const url = window.AuthHelper ? window.AuthHelper.resolveUrl("login.html") : "login.html";
          window.location.href = url;
        }, 700);
      } catch (err) {
        setNotice(notice, err.message || "Ошибка регистрации", true);
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = origText;
        }
      }
    });
  });
})();
