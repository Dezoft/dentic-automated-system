(() => {
  const STATUS_LABELS = {
    scheduled: "Запланирован",
    completed: "Завершён",
    cancelled: "Отменён",
  };

  function setNotice(el, text, isError = false) {
    if (!el) return;
    el.hidden = false;
    el.textContent = text;
    el.classList.toggle("is-error", isError);
    el.classList.toggle("admin-notice--error", isError);
  }

  function clearNotice(el) {
    if (!el) return;
    el.hidden = true;
    el.textContent = "";
    el.classList.remove("is-error", "admin-notice--error");
  }

  function formatDateTime(iso) {
    if (!iso) return "—";
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return iso;
    return d.toLocaleString("ru-RU", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  }

  function getDateKey(iso) {
    if (!iso) return "";
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return String(iso).slice(0, 10);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
  }

  function createCell(text) {
    const td = document.createElement("td");
    td.textContent = text;
    return td;
  }

  document.addEventListener("DOMContentLoaded", async () => {
    if (window.__authReady) {
      const user = await window.__authReady;
      if (!user) return;
      const nameEl = document.getElementById("admin-name");
      if (nameEl && user.full_name) nameEl.textContent = user.full_name;
    }

    const navButtons = Array.from(document.querySelectorAll(".admin-nav__item[data-tab]"));
    const tabPanels = Array.from(document.querySelectorAll(".tab-panel"));

    const refreshBtn = document.getElementById("refresh-appointments");
    const filterPatient = document.getElementById("filter-patient");
    const filterDate = document.getElementById("filter-date");
    const filterDoctor = document.getElementById("filter-doctor");
    const statusChips = Array.from(document.querySelectorAll("#status-chips .admin-chip"));

    const apptsBody = document.getElementById("appointments-tbody");
    const apptsCount = document.getElementById("appointments-count");
    const doctorsBody = document.getElementById("doctors-tbody");
    const createDoctorForm = document.getElementById("create-doctor-form");
    const doctorNotice = document.getElementById("doctor-notice");

    let doctors = [];
    let appointments = [];
    let activeStatus = "";

    const switchTab = (tabName) => {
      navButtons.forEach((btn) => {
        btn.classList.toggle("is-active", btn.dataset.tab === tabName);
      });
      tabPanels.forEach((panel) => {
        panel.hidden = panel.id !== `tab-${tabName}`;
      });
    };

    navButtons.forEach((btn) => {
      btn.addEventListener("click", () => switchTab(btn.dataset.tab));
    });

    const renderDoctors = () => {
      if (!doctorsBody) return;
      doctorsBody.innerHTML = "";

      if (!doctors.length) {
        doctorsBody.innerHTML = `<tr><td colspan="2" class="muted">Врачи не найдены.</td></tr>`;
        return;
      }

      for (const doc of doctors) {
        const tr = document.createElement("tr");
        tr.appendChild(createCell(doc.full_name || "—"));
        tr.appendChild(createCell(doc.specialization || "—"));
        doctorsBody.appendChild(tr);
      }
    };

    const syncDoctorFilter = () => {
      if (!filterDoctor) return;
      const current = filterDoctor.value;
      filterDoctor.innerHTML =
        `<option value="">Все врачи</option>` +
        doctors
          .map((d) => `<option value="${d.id}">${d.full_name || `Врач #${d.id}`}</option>`)
          .join("");
      if (current) filterDoctor.value = current;
    };

    const renderAppointments = () => {
      if (!apptsBody) return;

      const query = String(filterPatient?.value || "").trim().toLowerCase();
      const dateFilter = String(filterDate?.value || "").trim();
      const doctorFilter = String(filterDoctor?.value || "").trim();

      const filtered = appointments.filter((item) => {
        if (activeStatus && item.status !== activeStatus) return false;
        if (dateFilter && getDateKey(item.starts_at) !== dateFilter) return false;

        const docId = item.doctor?.id ?? item.doctor_id;
        if (doctorFilter && String(docId ?? "") !== doctorFilter) return false;

        if (query) {
          const patientName = String(item.patient?.full_name || item.patient_name || "").toLowerCase();
          const patientEmail = String(item.patient?.email || "").toLowerCase();
          const idStr = String(item.id ?? "");
          if (!patientName.includes(query) && !patientEmail.includes(query) && !idStr.includes(query)) {
            return false;
          }
        }
        return true;
      });

      apptsBody.innerHTML = "";
      if (!filtered.length) {
        apptsBody.innerHTML = `<tr><td colspan="6" class="muted">Записей по выбранным условиям нет.</td></tr>`;
      } else {
        for (const item of filtered) {
          const tr = document.createElement("tr");
          tr.appendChild(createCell(String(item.id ?? "—")));
          tr.appendChild(createCell(formatDateTime(item.starts_at)));
          tr.appendChild(createCell(item.patient?.full_name || item.patient_name || "Пациент"));
          tr.appendChild(createCell(item.doctor?.full_name || item.doctor_name || "Врач"));
          tr.appendChild(createCell(item.service || "Приём"));

          const statusTd = document.createElement("td");
          statusTd.textContent = STATUS_LABELS[item.status] || item.status || "—";
          statusTd.className = `status status--${item.status || ""}`.trim();
          tr.appendChild(statusTd);

          apptsBody.appendChild(tr);
        }
      }

      if (apptsCount) {
        apptsCount.textContent = `Показано: ${filtered.length} из ${appointments.length}`;
      }
    };

    const loadDoctors = async () => {
      try {
        doctors = await apiFetch("/admin/doctors").catch(() => apiFetch("/doctors"));
        if (!Array.isArray(doctors)) doctors = [];
        renderDoctors();
        syncDoctorFilter();
      } catch (err) {
        if (doctorsBody) {
          doctorsBody.innerHTML = `<tr><td colspan="2" class="admin-notice--error">${err.message || "Ошибка загрузки врачей."}</td></tr>`;
        }
      }
    };

    const loadAppointments = async () => {
      if (refreshBtn) refreshBtn.disabled = true;
      try {
        appointments = await apiFetch("/admin/appointments");
        if (!Array.isArray(appointments)) appointments = [];
        renderAppointments();
      } catch (err) {
        if (apptsBody) {
          apptsBody.innerHTML = `<tr><td colspan="6" class="admin-notice--error">${err.message || "Ошибка загрузки записей."}</td></tr>`;
        }
        if (apptsCount) apptsCount.textContent = "";
      } finally {
        if (refreshBtn) refreshBtn.disabled = false;
      }
    };

    filterPatient?.addEventListener("input", renderAppointments);
    filterDate?.addEventListener("change", renderAppointments);
    filterDoctor?.addEventListener("change", renderAppointments);
    refreshBtn?.addEventListener("click", loadAppointments);

    statusChips.forEach((chip) => {
      chip.addEventListener("click", () => {
        activeStatus = chip.dataset.status || "";
        statusChips.forEach((c) => c.classList.toggle("is-active", c === chip));
        renderAppointments();
      });
    });

    if (createDoctorForm) {
      createDoctorForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        clearNotice(doctorNotice);

        const data = new FormData(createDoctorForm);
        const payload = {
          full_name: String(data.get("full_name") || "").trim(),
          specialization: String(data.get("specialization") || "").trim(),
          email: String(data.get("email") || "").trim(),
          password: String(data.get("password") || ""),
        };

        if (!payload.full_name || !payload.specialization || !payload.email || payload.password.length < 8) {
          setNotice(doctorNotice, "Заполните все поля (пароль от 8 символов).", true);
          return;
        }

        const submitBtn = createDoctorForm.querySelector("button[type='submit']");
        const origText = submitBtn?.textContent;
        if (submitBtn) {
          submitBtn.disabled = true;
          submitBtn.textContent = "Создаём...";
        }

        try {
          await apiFetch("/admin/doctors", {
            method: "POST",
            body: JSON.stringify(payload),
          });
          createDoctorForm.reset();
          setNotice(doctorNotice, "Аккаунт врача создан.", false);
          await loadDoctors();
        } catch (err) {
          setNotice(doctorNotice, err.message || "Не удалось создать врача.", true);
        } finally {
          if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.textContent = origText;
          }
        }
      });
    }

    await Promise.all([loadDoctors(), loadAppointments()]);
  });
})();
