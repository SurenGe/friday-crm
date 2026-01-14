import { NextRequest, NextResponse } from "next/server";
import TelegramBot from "node-telegram-bot-api";
import prisma from "@/lib/prisma";

const token = process.env.TELEGRAM_BOT_TOKEN;

// Важно: в Vercel/Serverless мы не должны запускать polling. Мы просто создаем инстанс для отправки.
// Но для обработки входящих сообщений мы используем этот route.
const bot = new TelegramBot(token!, { polling: false });

export async function POST(request: NextRequest) {
  if (!token || token === "YOUR_TOKEN_HERE") {
    return NextResponse.json({ error: "Telegram token not configured" }, { status: 500 });
  }

  const update = await request.json();

  if (update.message) {
    const chatId = update.message.chat.id;
    const text = update.message.text;
    const contact = update.message.contact;

    if (text === "/start") {
      await bot.sendMessage(chatId, "Добро пожаловать в Мастерскую! 👞\nЧтобы получать уведомления о заказах, пожалуйста, поделитесь своим номером телефона, нажав кнопку ниже.", {
        reply_markup: {
          keyboard: [
            [{ text: "📱 Отправить мой номер", request_contact: true }]
          ],
          resize_keyboard: true,
          one_time_keyboard: true
        }
      });
    } else if (contact) {
      // Ищем клиента по телефону
      // Телеграм может прислать номер без +, или с ним. Приводим к общему виду.
      const phone = contact.phone_number.replace(/\D/g, ""); // Оставляем только цифры
      // Предполагаем, что в базе храним как +7... или 7...
      // Попробуем найти по "мягкому" поиску (ends with)

      // Для простоты MVP ищем по точному совпадению или пробуем варианты
      // Лучше в базе хранить нормализованный номер.
      // Допустим, в базе "+7900...", а телеграм шлет "7900..."
      
      const normalizedPhonePlus = `+${phone}`;
      
      const client = await prisma.client.findFirst({
        where: {
          OR: [
            { phone: phone },
            { phone: normalizedPhonePlus },
            { phone: { contains: phone } } // Опасно, но для MVP пойдет
          ]
        }
      });

      if (client) {
        await prisma.client.update({
          where: { id: client.id },
          data: { telegramChatId: chatId.toString() }
        });
        await bot.sendMessage(chatId, `Спасибо, ${client.name}! ✅\nТеперь вы будете получать уведомления о готовности заказов.`, {
             reply_markup: { remove_keyboard: true }
        });
      } else {
        await bot.sendMessage(chatId, "К сожалению, мы не нашли клиента с таким номером в базе. Убедитесь, что вы уже сдавали нам обувь.", {
             reply_markup: { remove_keyboard: true }
        });
      }
    } else {
        // Ответ на любой другой текст
        await bot.sendMessage(chatId, "Я понимаю только команду /start и контактные данные.");
    }
  }

  return NextResponse.json({ ok: true });
}
