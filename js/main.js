const form = document.getElementById("bookingForm");
const statusEl = document.getElementById("formStatus");
const submitBtn = document.getElementById("submitBtn");
const menuBtn = document.getElementById("menuBtn");
const nav = document.getElementById("nav");

// Минимальная дата — сегодня
const dateInput = form?.querySelector('input[name="date"]');
if (dateInput) {
  const today = new Date().toISOString().split("T")[0];
  dateInput.min = today;
}

// Мобильное меню
menuBtn?.addEventListener("click", () => {
  nav.classList.toggle("open");
});

document.querySelectorAll(".nav a").forEach((link) => {
  link.addEventListener("click", () => nav.classList.remove("open"));
});

form?.addEventListener("submit", async (e) => {
  e.preventDefault();
  statusEl.textContent = "";
  statusEl.className = "form-status";

  const data = Object.fromEntries(new FormData(form));

  if (!data.name?.trim() || !data.phone?.trim() || !data.service || !data.date) {
    statusEl.textContent = "Заполните все обязательные поля.";
    statusEl.classList.add("error");
    return;
  }

  submitBtn.disabled = true;
  submitBtn.textContent = "Отправляем…";

  try {
    const res = await fetch("/api/booking", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });

    const result = await res.json().catch(() => ({}));

    if (!res.ok) {
      throw new Error(result.error || "Не удалось отправить заявку");
    }

    statusEl.textContent =
      "Заявка отправлена! Мы свяжемся с вами для подтверждения.";
    statusEl.classList.add("success");
    form.reset();
    if (dateInput) dateInput.min = new Date().toISOString().split("T")[0];
  } catch (err) {
    const isFile = window.location.protocol === "file:";
    if (isFile) {
      statusEl.textContent =
        "Сайт открыт с диска — заявки работают только после публикации на Vercel (см. README).";
    } else {
      statusEl.textContent =
        err.message ||
        "Ошибка отправки. Проверьте настройку Telegram в Vercel.";
    }
    statusEl.classList.add("error");
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = "Отправить заявку";
  }
});
