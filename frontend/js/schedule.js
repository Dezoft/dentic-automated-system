(() => {
  const STATUS_LABELS = {
    scheduled: "Запланирован",
    completed: "Завершён",
    cancelled: "Отменён",
  };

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

  function setAlert(el, message) {
    if (!el) return;
    el.hidden = false;
    el.textContent = message;
  }

  function clearAlert(el) {
    if (!el) return;
    el.hidden = true;
    el.textContent = "";
  }

  document.addEventListener("DOMContentLoaded", async () => {
    if (window.__authReady) {
      const user = await window.__authReady;
      if (!user) return;
    }

    const list = document.getElementById("appointments-list");
    const tpl = document.getElementById("doctor-appt-template");
    const emptyEl = document.getElementById("empty");
    const errorEl = document.getElementById("page-error");

    const dialog = document.getElementById("record-dialog");
    const recordForm = document.getElementById("record-form");
    const recordFor = document.getElementById("record-for");
    const recordError = document.getElementById("record-error");
    const recordCancel = document.getElementById("record-cancel");
    const submitBtn = recordForm?.querySelector("button[type='submit']");

    if (!list || !tpl) return;

    let activeAppointmentId = null;

    const openRecordDialog = (item) => {
      if (!dialog || !recordForm) return;
      activeAppointmentId = item.id;
      recordForm.reset();
      clearAlert(recordError);

      if (recordFor) {
        const patientName = item.patient?.full_name || "Пациент";
        recordFor.textContent = `${patientName} • ${item.service || "Приём"} • ${formatDateTime(item.starts_at)}`;
      }

      if (typeof dialog.showModal === "function") dialog.showModal();
      else dialog.setAttribute("open", "");
    };

    const closeRecordDialog = () => {
      activeAppointmentId = null;
      if (!dialog) return;
      if (typeof dialog.close === "function") dialog.close();
      else dialog.removeAttribute("open");
    };

    recordCancel?.addEventListener("click", closeRecordDialog);

    const loadAppointments = async () => {
      clearAlert(errorEl);
      try {
        const items = await apiFetch("/doctor/appointments");
        list.innerHTML = "";

        if (!Array.isArray(items) || !items.length) {
          if (emptyEl) emptyEl.hidden = false;
          return;
        }
        if (emptyEl) emptyEl.hidden = true;

        for (const item of items) {
          const node = tpl.content.cloneNode(true);
          const setField = (name, val) => {
            const el = node.querySelector(`[data-field="${name}"]`);
            if (el) el.textContent = val;
          };

          setField("service", item.service || "Приём");
          setField("patient", item.patient?.full_name || "Пациент");
          setField("when", formatDateTime(item.starts_at));

          const statusEl = node.querySelector('[data-field="status"]');
          if (statusEl) {
            statusEl.textContent = STATUS_LABELS[item.status] || item.status;
            statusEl.classList.add(`status--${item.status}`);
          }

          const recordBox = node.querySelector('[data-field="record"]');
          const writeBtn = node.querySelector('[data-action="write-record"]');
          const rec = item.visit_record;

          if (recordBox && rec) {
            recordBox.hidden = false;
            setField("readings", rec.readings || "—");
            setField("diagnosis", rec.diagnosis || "—");
            setField("recommendations", rec.recommendations || "—");
            if (writeBtn) writeBtn.hidden = true;
          } else if (writeBtn) {
            if (item.status === "cancelled" || item.status === "completed") {
              writeBtn.hidden = true;
            } else {
              writeBtn.addEventListener("click", () => openRecordDialog(item));
            }
          }

          list.appendChild(node);
        }
      } catch (err) {
        setAlert(errorEl, err.message || "Не удалось загрузить приёмы.");
      }
    };

    recordForm?.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (!activeAppointmentId) return;
      clearAlert(recordError);

      const data = new FormData(recordForm);
      const payload = {
        readings: String(data.get("readings") || "").trim(),
        diagnosis: String(data.get("diagnosis") || "").trim(),
        recommendations: String(data.get("recommendations") || "").trim(),
      };

      if (!payload.readings) {
        setAlert(recordError, "Заполните поле «Показания».");
        return;
      }

      const origText = submitBtn?.textContent;
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = "Сохраняем...";
      }

      try {
        await apiFetch(`/doctor/appointments/${activeAppointmentId}/record`, {
          method: "POST",
          body: JSON.stringify(payload),
        });
        closeRecordDialog();
        await loadAppointments();
      } catch (err) {
        setAlert(recordError, err.message || "Не удалось сохранить заключение.");
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = origText;
        }
      }
    });

    await loadAppointments();
  });
})();