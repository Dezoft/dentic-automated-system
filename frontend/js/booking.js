(() => {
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

  function formatSummaryWhen(dateStr, timeStr) {
    const timeLabel = timeStr || "время не выбрано";
    if (!dateStr) return `дата не выбрана, ${timeLabel}`;
    const parts = dateStr.split("-");
    if (parts.length === 3) {
      return `${parts[2]}.${parts[1]}.${parts[0]}, ${timeLabel}`;
    }
    return `${dateStr}, ${timeLabel}`;
  }

  document.addEventListener("DOMContentLoaded", async () => {
    if (window.__authReady) {
      const user = await window.__authReady;
      if (!user) return;
    }

    const form = document.getElementById("booking-form");
    if (!form) return;

    const serviceSelect = document.getElementById("service");
    const doctorSelect = document.getElementById("doctor");
    const dateInput = document.getElementById("date");
    const alertEl = document.getElementById("form-error");
    const doneBox = document.getElementById("booking-done");
    const doneText = document.getElementById("done-text");
    const resetBtn = document.getElementById("booking-reset");
    const submitBtn = form.querySelector("button[type='submit']");

    const sumService = document.getElementById("sum-service");
    const sumDoctor = document.getElementById("sum-doctor");
    const sumWhen = document.getElementById("sum-when");

    let doctors = [];

    const updateSummary = () => {
      const serviceVal = serviceSelect?.value || "Консультация";
      const doc = doctors.find((d) => String(d.id) === String(doctorSelect?.value || ""));
      const slot = form.querySelector("input[name='time']:checked")?.value || "";
      const dateVal = dateInput?.value || "";

      if (sumService) sumService.textContent = serviceVal;
      if (sumDoctor) sumDoctor.textContent = doc ? doc.full_name : "не выбран";
      if (sumWhen) sumWhen.textContent = formatSummaryWhen(dateVal, slot);
    };

    try {
      doctors = await apiFetch("/doctors");
      if (doctorSelect) {
        doctorSelect.innerHTML =
          `<option value="" disabled selected>Выберите врача</option>` +
          doctors
            .map(
              (d) =>
                `<option value="${d.id}">${d.full_name}${d.specialization ? ` — ${d.specialization}` : ""}</option>`
            )
            .join("");
      }
    } catch (err) {
      if (doctorSelect) {
        doctorSelect.innerHTML = `<option value="" disabled selected>Не удалось загрузить врачей</option>`;
      }
      setAlert(alertEl, err.message || "Не удалось загрузить список врачей.");
    }

    form.addEventListener("change", updateSummary);
    updateSummary();

    resetBtn?.addEventListener("click", () => {
      form.reset();
      clearAlert(alertEl);
      if (doneBox) doneBox.hidden = true;
      form.hidden = false;
      updateSummary();
    });

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      clearAlert(alertEl);

      const doctorId = Number(doctorSelect?.value || 0);
      const service = String(serviceSelect?.value || "").trim();
      const dateVal = String(dateInput?.value || "").trim();
      const timeVal = form.querySelector("input[name='time']:checked")?.value || "";

      if (!service) {
        setAlert(alertEl, "Выберите услугу.");
        return;
      }
      if (!doctorId) {
        setAlert(alertEl, "Выберите врача.");
        return;
      }
      if (!dateVal || !timeVal) {
        setAlert(alertEl, "Выберите дату и время приёма.");
        return;
      }

      const startsAt = `${dateVal}T${timeVal}:00`;
      const origText = submitBtn?.textContent;

      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = "Записываем...";
      }

      try {
        await apiFetch("/appointments", {
          method: "POST",
          body: JSON.stringify({
            doctor_id: doctorId,
            service,
            starts_at: startsAt,
          }),
        });

        const doc = doctors.find((d) => Number(d.id) === doctorId);
        if (doneText) {
          doneText.textContent = `${service} • ${doc ? doc.full_name : "Врач"} • ${formatSummaryWhen(dateVal, timeVal)}`;
        }
        form.hidden = true;
        if (doneBox) doneBox.hidden = false;
      } catch (err) {
        setAlert(alertEl, err.message || "Не удалось создать запись.");
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = origText;
        }
      }
    });
  });
})();
