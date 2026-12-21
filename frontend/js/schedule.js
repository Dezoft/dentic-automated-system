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
    const form = document.getElementById("record-form");
    const recordFor = document.getElementById("record-for");
    const recordError = document.getElementById("record-error");
    const cancelBtn = document.getElementById("record-cancel");
    if (!list || !tpl) return;

    let activeAppointmentId = null;

    const closeDialog = () => {
      activeAppointmentId = null;
      if (recordError) {
        recordError.hidden = true;
        recordError.textContent = "";
      }
      dialog?.close?.();
    };

    cancelBtn?.addEventListener("click", closeDialog);

    const load = async () => {
      try {
        const items = await apiFetch("/doctor/appointments");
        list.innerHTML = "";

        if (!items.length) {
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

          const patientName = item.patient?.full_name || "Пациент";
          setField("service", item.service || "Приём");
          setField("patient", patientName);
          setField("when", formatDateTime(item.starts_at));

          const statusEl = node.querySelector('[data-field="status"]');
          if (statusEl) {
            statusEl.textContent = STATUS_LABELS[item.status] || item.status;
            statusEl.classList.add(`status--${item.status}`);
          }

          const recordBox = node.querySelector('[data-field="record"]');
          const rec = item.visit_record;
          if (recordBox && rec) {
            recordBox.hidden = false;
            setField("readings", rec.readings || "—");
            setField("diagnosis", rec.diagnosis || "—");
            setField("recommendations", rec.recommendations || "—");
          }

          const actionBtn = node.querySelector('[data-action="write-record"]');
          if (actionBtn) {
            actionBtn.disabled = item.status === "cancelled" || Boolean(rec);
            if (rec) actionBtn.textContent = "Заключение внесено";

            actionBtn.addEventListener("click", () => {
              activeAppointmentId = item.id;
              form?.reset();
              if (recordError) {
                recordError.hidden = true;
                recordError.textContent = "";
              }
              if (recordFor) {
                recordFor.textContent = `${patientName} — ${item.service} (${formatDateTime(item.starts_at)})`;
              }
              dialog?.showModal?.();
            });
          }

          list.appendChild(node);
        }
      } catch (err) {
        if (errorEl) {
          errorEl.hidden = false;
          errorEl.textContent = err.message || "Не удалось загрузить расписание.";
        }
      }
    };

    if (form && dialog) {
      form.addEventListener("submit", async (e) => {
        e.preventDefault();
        if (!activeAppointmentId) return;

        if (recordError) {
          recordError.hidden = true;
          recordError.textContent = "";
        }

        const data = new FormData(form);
        const readings = String(data.get("readings") || "").trim();
        if (!readings) {
          if (recordError) {
            recordError.hidden = false;
            recordError.textContent = "Заполните поле «Показания».";
          }
          return;
        }

        const payload = {
          readings,
          diagnosis: String(data.get("diagnosis") || "").trim() || null,
          recommendations: String(data.get("recommendations") || "").trim() || null,
        };

        const submitBtn = form.querySelector("button[type='submit']");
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
          closeDialog();
          await load();
        } catch (err) {
          if (recordError) {
            recordError.hidden = false;
            recordError.textContent = err.message || "Не удалось сохранить заключение.";
          }
        } finally {
          if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.textContent = origText;
          }
        }
      });
    }

    await load();
  });
})();
