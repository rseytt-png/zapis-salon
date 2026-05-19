/**
 * Vercel Serverless: отправка заявки в Telegram.
 * Переменные в Vercel: TELEGRAM_BOT_TOKEN, TELEGRAM_CHAT_ID
 */
module.exports = async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") {
    return res.status(200).end();
  }

  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;

  if (!token || !chatId) {
    return res.status(500).json({
      error: "Telegram не настроен. Добавьте TELEGRAM_BOT_TOKEN и TELEGRAM_CHAT_ID в Vercel.",
    });
  }

  const { name, phone, service, date, comment } = req.body || {};

  if (!name || !phone || !service || !date) {
    return res.status(400).json({ error: "Заполните обязательные поля" });
  }

  const text = [
    "🆕 Новая запись — Гармония (демо)",
    "",
    `👤 Имя: ${name}`,
    `📞 Телефон: ${phone}`,
    `💇 Услуга: ${service}`,
    `📅 Дата: ${date}`,
    comment ? `💬 Комментарий: ${comment}` : "",
  ]
    .filter(Boolean)
    .join("\n");

  try {
    const tgRes = await fetch(
      `https://api.telegram.org/bot${token}/sendMessage`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chat_id: chatId,
          text,
          parse_mode: "HTML",
        }),
      }
    );

    const tgData = await tgRes.json();

    if (!tgData.ok) {
      console.error("Telegram error:", tgData);
      return res.status(502).json({ error: "Telegram API error" });
    }

    return res.status(200).json({ ok: true });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ error: "Server error" });
  }
};
