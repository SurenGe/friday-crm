import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  // Очистка
  await prisma.note.deleteMany();
  await prisma.image.deleteMany();
  await prisma.order.deleteMany();
  await prisma.client.deleteMany();
  await prisma.user.deleteMany();
  await prisma.product.deleteMany();

  // Пользователь
  const admin = await prisma.user.create({
    data: {
      email: 'admin@example.com',
      password: 'password123',
      name: 'Администратор',
    },
  });

  // Клиенты
  const client1 = await prisma.client.create({
    data: {
      name: 'Иван Иванов',
      phone: '+79001112233',
      email: 'ivan@example.com',
    },
  });

  const client2 = await prisma.client.create({
    data: {
      name: 'Мария Петрова',
      phone: '+79004445566',
    },
  });

  const client3 = await prisma.client.create({
    data: {
      name: 'Алексей Сидоров',
      phone: '+79007778899',
    },
  });

  // Мастера
  const repairMaster = await prisma.user.create({
    data: {
      email: 'repair@example.com',
      password: 'password123',
      name: 'Мастер Обувщик',
      role: 'MASTER',
    },
  });

  const restMaster = await prisma.user.create({
    data: {
      email: 'restoration@example.com',
      password: 'password123',
      name: 'Мастер Реставратор',
      role: 'MASTER',
    },
  });

  const cleaningMaster = await prisma.user.create({
    data: {
      email: 'cleaning@example.com',
      password: 'password123',
      name: 'Мастер Химчистки',
      role: 'MASTER',
    },
  });

  // Сложный заказ для кроссовок (Зачистка -> Ремонт -> Дочистка)
  const complexOrder = await prisma.order.create({
    data: {
      orderNumber: 'З-777',
      price: 5000, // Общая сумма чека
      clientId: client1.id,
      status: 'IN_PROGRESS',
    }
  });

  await prisma.workItem.createMany({
    data: [
      {
        name: 'Зачистка (1 этап)',
        department: 'CLEANING',
        status: 'DONE', // Уже сделано
        price: 100,      // Фиксированная ставка за этап
        orderId: complexOrder.id,
        masterId: cleaningMaster.id,
        completedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
      },
      {
        name: 'Замена задников и прошивка',
        department: 'REPAIR',
        status: 'DONE', // Тоже сделано
        price: 2000,     // Часть общей стоимости, относящаяся к ремонту
        orderId: complexOrder.id,
        masterId: repairMaster.id,
        completedAt: new Date(),
      },
      {
        name: 'Дочистка (2 этап)',
        department: 'CLEANING',
        status: 'PENDING', // ЕЩЕ НЕ СДЕЛАНО
        price: 150,
        orderId: complexOrder.id,
        masterId: cleaningMaster.id,
      }
    ]
  });

  console.log('Seed completed with complex order!');

  // Товары на складе
  await prisma.product.createMany({
    data: [
      { name: 'Клей обувной "Десмокол"', quantity: 5, unit: 'л', price: 1200 },
      { name: 'Набойки женские черные', quantity: 50, unit: 'пар', price: 150 },
      { name: 'Профилактика бежевая 2мм', quantity: 10, unit: 'м', price: 800 },
    ],
  });

  console.log('Seed completed!');
}

main()
  .then(async () => {
    await prisma.$disconnect()
  })
  .catch(async (e) => {
    console.error(e)
    await prisma.$disconnect()
    process.exit(1)
  })
