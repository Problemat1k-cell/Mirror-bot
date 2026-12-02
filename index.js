import { Bot } from "grammy";
import http from "http";
import { createClient } from "@supabase/supabase-js";

// 1. Сервер для Render
const server = http.createServer((req, res) => {
  res.writeHead(200, { "Content-Type": "text/plain" });
  res.end("Bot is alive!");
});
const PORT = process.env.PORT || 8000;
server.listen(PORT, () => console.log(`Heartbeat on port ${PORT}`));

// 2. Подключаем базу данных
const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_KEY);

// 3. Бот
const bot = new Bot(process.env.TELEGRAM_TOKEN);

bot.command("start", (ctx) =>
  ctx.reply("Ты. Но честно.\n\nКоманды:\n/add [текст] — добавить карточку смысла\n/meaning — получить случайную карточку", {
    reply_markup: {
      inline_keyboard: [[{ text: "Открыть Зеркало", url: process.env.WEBAPP_URL || "https://example.com" }]]
    }
  })
);

// Команда: добавить карточку (/add Я справлюсь)
bot.command("add", async (ctx) => {
  const text = ctx.match; // берет текст после команды
  if (!text) return ctx.reply("Напиши текст после команды. Например: /add Я сегодня молодец");

  const { error } = await supabase.from("meaning_cards").insert({
    telegram_id: ctx.from.id,
    text: text,
  });

  if (error) {
    console.error(error);
    return ctx.reply("Ошибка при сохранении.");
  }
  ctx.reply("✨ Карточка сохранена в твою Хронику!");
});

// Команда: получить случайную карточку (/meaning)
bot.command("meaning", async (ctx) => {
  const { data, error } = await supabase
    .from("meaning_cards")
    .select("text")
    .eq("telegram_id", ctx.from.id);

  if (error || !data || data.length === 0) {
    return ctx.reply("У тебя пока нет карточек. Добавь первую: /add [текст]");
  }

  // Выбираем случайную
  const randomCard = data[Math.floor(Math.random() * data.length)];
  ctx.reply(`🕯️ Твоя карточка:\n\n"${randomCard.text}"`);
});

bot.catch((err) => console.error("Bot error:", err));

// 4. Запуск с очисткой старых зависших сообщений
bot.start({ drop_pending_updates: true });
console.log("Bot is running...");
