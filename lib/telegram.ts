import TelegramBot from "node-telegram-bot-api";
import fs from "fs";
import path from "path";

const token = process.env.TELEGRAM_BOT_TOKEN;

// Создаем инстанс только если есть токен
const bot = token && token !== "YOUR_TOKEN_HERE" 
  ? new TelegramBot(token, { polling: false }) 
  : null;

export async function sendTelegramNotification(chatId: string, message: string, photoUrl?: string) {
  if (!bot) return;

  try {
    if (photoUrl) {
       // Если есть фото, шлем фото с подписью
       // Важно: photoUrl должен быть абсолютным URL или потоком.
       // Локальный путь 'public/uploads/...' работает только если бот запущен локально и имеет доступ к ФС.
       // Но sendPhoto принимает URL. Для локалхоста URL типа /uploads/... не сработает для API телеграма.
       // Поэтому будем слать просто текст, если URL локальный.
       // Или попробуем отправить локальный файл, если путь начинается с /uploads
       
       if (photoUrl.startsWith('/uploads')) {
           const localPath = path.join(process.cwd(), 'public', photoUrl);
           if (fs.existsSync(localPath)) {
               await bot.sendPhoto(chatId, fs.createReadStream(localPath), { caption: message });
               return;
           }
       }
    }
    
    await bot.sendMessage(chatId, message);
  } catch (error) {
    console.error("Failed to send Telegram message:", error);
  }
}
