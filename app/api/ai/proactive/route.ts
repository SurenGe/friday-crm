import { google } from '@ai-sdk/google';
import { generateText } from 'ai';
import prisma from '@/lib/prisma';

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const userId = parseInt(searchParams.get('userId') || '');
  if (!userId) return Response.json({ message: 'No user' });

  // 1. Проверяем, не писали ли мы пользователю в последние 2 часа
  const lastNote = await prisma.aiNotification.findFirst({
    where: { userId },
    orderBy: { createdAt: 'desc' }
  });

  const twoHoursAgo = new Date(Date.now() - 2 * 60 * 60 * 1000);
  if (lastNote && lastNote.createdAt > twoHoursAgo) {
    return Response.json({ active: false });
  }

  // 2. Ищем РЕАЛЬНЫЙ повод для диалога (Триггеры)
  
  // ТРИГГЕР 1: Совместная работа над заказом
  const recentWork = await prisma.workItem.findFirst({
    where: { masterId: userId, status: 'DONE', completedAt: { gte: new Date(Date.now() - 60 * 60 * 1000) } },
    include: { order: { include: { workItems: { include: { master: true } } } } }
  });

  if (recentWork) {
    const orderDesc = `${recentWork.order.color || ""} ${recentWork.order.brand || ""} ${recentWork.order.shoeType || ""}`.trim() || `заказ ${recentWork.order.orderNumber}`;
    const colleagues = recentWork.order.workItems
      .filter(w => w.masterId !== userId && w.masterId !== null)
      .map(w => w.master?.name);

    if (colleagues.length > 0) {
      const { text } = await generateText({
        model: google('models/gemini-1.5-flash'),
        system: "Ты Пятница. Мастер закончил этап работы. Используй описание обуви (напр. черные Nike кроссовки) вместо номера заказа. Напиши ОДНУ короткую фразу о совместной работе с коллегами над этой парой. Не более 15 слов.",
        prompt: `Мастер ${userId} работал над парой "${orderDesc}" вместе с ${colleagues.join(', ')}.`
      });
      const note = await prisma.aiNotification.create({ data: { userId, type: 'COLLABORATION', message: text } });
      return Response.json({ active: true, message: text, id: note.id });
    }

    const { text } = await generateText({
      model: google('models/gemini-1.5-flash'),
      system: "Ты Пятница. Похвали мастера за конкретную работу над парой обуви (используй описание: цвет, бренд, тип). Будь краткой и человечной.",
      prompt: `Мастер завершил работу "${recentWork.name}" над парой "${orderDesc}".`
    });
    const note = await prisma.aiNotification.create({ data: { userId, type: 'COMPLETED', message: text } });
    return Response.json({ active: true, message: text, id: note.id });
  }

  // ТРИГГЕР 3: Высокая нагрузка (более 3 заказов в очереди PENDING)
  const queueCount = await prisma.workItem.count({
    where: { masterId: userId, status: 'PENDING' }
  });

  if (queueCount > 3) {
    const message = `Сэр, вижу у вас в очереди уже ${queueCount} задачи. Непростой выдался день. Как вы, держитесь?`;
    const note = await prisma.aiNotification.create({ data: { userId, type: 'HEAVY_LOAD', message } });
    return Response.json({ active: true, message, id: note.id });
  }

  return Response.json({ active: false });
}
