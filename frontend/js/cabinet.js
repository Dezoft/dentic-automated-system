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
    const tpl = document.getElementById("appt-template");
    const emptyEl = document.getElementById("empty");
    const errorEl = document.getElementById("page-error");
    if (!list || !tpl) return;

    try {
      const items = await apiFetch("/appointments/my");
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

        setField("service", item.service || "Приём");
        setField("doctor", item.doctor?.full_name || "Врач");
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

        list.appendChild(node);
      }
    } catch (err) {
      if (errorEl) {
        errorEl.hidden = false;
        errorEl.textContent = err.message || "Не удалось загрузить записи.";
      }
    }
  });
})();
