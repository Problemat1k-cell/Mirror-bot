import { Bot } from "grammy";
import http from "http";

// 1. Простой сервер, чтобы Render видел открытый порт
const server = http.createServer((req, res) => {
  res.writeHead(200, { "Content-Type": "text/plain" });
  res.end("Bot is alive!");
});

const PORT = process.env.PORT || 8000;
server.listen(PORT, () => {
  console.log(`Heartbeat server running on port ${PORT}`);
});

// 2. Сам бот
const bot = new Bot(process.env.TELEGRAM_TOKEN);

bot.command("start", (ctx) =>
  ctx.reply("Ты. Но честно.\n\nОткрой веб-версию:", {
    reply_markup: {
      inline_keyboard: [
        [{ text: "Открыть Зеркало", url: process.env.WEBAPP_URL || "https://example.com" }]
      ]
    }
  })
);

bot.catch((err) => console.error("Bot error:", err));
bot.start();
console.log("Bot is running...");
