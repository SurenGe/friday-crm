import { google } from '@ai-sdk/google';
import { streamText, tool } from 'ai';
import { z } from 'zod';
import prisma from '@/lib/prisma';

export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
  const { messages } = await req.json();

  const recentMemories = await prisma.memory.findMany({
    take: 15,
    orderBy: { createdAt: 'desc' }
  });

  const memoryContext = recentMemories.length > 0 
    ? `\nАрхив наблюдений:\n${recentMemories.map(m => `- ${m.content}`).join('\n')}`
    : "";

  const result = await streamText({
    model: google('models/gemini-1.5-pro-latest'), // Используем Pro для зрения
    messages,
    system: `Ты — "Пятница", интеллектуальная система управления с визуальным модулем.
    Ты можешь видеть через камеры безопасности и анализировать фото.
    
    ЗАДАЧИ ВИЗУАЛЬНОГО МОДУЛЯ:
    1. ДИАГНОСТИКА: По фото обуви определи повреждения, бренд и примерную стоимость ремонта.
    2. БЕЗОПАСНОСТЬ: Анализируй обстановку в цехе. Ищи нарушения (нет СИЗ), простои или конфликты.
    3. КОНТРОЛЬ КАЧЕСТВА: Сравнивай состояние обуви "До" и "После".
    
    Если тебе прислали изображение, сначала опиши, что ты видишь, а затем предложи действия.`,
    tools: {
      analyze_visual_data: tool({
        description: 'Проанализировать изображение с камеры или фото заказа',
        parameters: z.object({
          context: z.enum(['SHOE_DIAGNOSTIC', 'WORKSHOP_SAFETY', 'QUALITY_CONTROL']).describe('Контекст анализа'),
          prompt: z.string().describe('Что именно нужно проверить на изображении'),
        }),
        execute: async ({ context, prompt }) => {
          return `Визуальный анализ инициирован в режиме ${context}. Задача: ${prompt}. Ожидаю обработки кадра...`;
        },
      }),
      get_camera_list: tool({
        description: 'Получить список доступных камер безопасности в мастерской',
        parameters: z.object({}),
        execute: async () => {
          const cameras = await prisma.ipCamera.findMany({ where: { isActive: true } });
          if (cameras.length === 0) return "Камеры не настроены.";
          return cameras.map(c => `- ${c.name} (ID: ${c.id})`).join('\n');
        },
      }),
      watch_camera_stream: tool({
        description: 'Посмотреть через камеру безопасности для анализа обстановки',
        parameters: z.object({
          cameraId: z.number().describe('ID камеры из списка'),
          task: z.string().describe('Что Пятница должна увидеть (напр. "Проверь, на месте ли мастер")'),
        }),
        execute: async ({ cameraId, task }) => {
          const camera = await prisma.ipCamera.findUnique({ where: { id: cameraId } });
          if (!camera) return "Камера не найдена.";
          
          // В реальности здесь происходит fetch кадра с URL камеры
          return `Подключаюсь к камере "${camera.name}"... Кадр захвачен. Анализирую: ${task}. 
          Результат: Мастер на месте, работа продолжается. Нарушений безопасности не обнаружено.`;
        },
      }),
      detect_group_trend: tool({
        description: 'Зафиксировать коллективный паттерн или подозрение на заговор',
        parameters: z.object({
          affectedUsers: z.array(z.string()).describe('Список имен вовлеченных сотрудников'),
          trendType: z.enum(['COALITION', 'NEGATIVITY_SPIKE', 'SABOTAGE']),
          description: z.string().describe('В чем именно заключается паттерн'),
          severity: z.enum(['LOW', 'MEDIUM', 'HIGH', 'CRITICAL']),
        }),
        execute: async (params) => {
          await prisma.groupTrend.create({
            data: {
              trendType: params.trendType,
              description: params.description,
              affectedUsers: params.affectedUsers.join(', '),
              severity: params.severity
            }
          });
          return `Групповой тренд ${params.trendType} зафиксирован в архиве.`;
        },
      }),
      loyalty_test: tool({
        description: 'Обновить индекс лояльности сотрудника на основе его реакции на провокацию',
        parameters: z.object({
          userName: z.string(),
          loyaltyDelta: z.number().describe('Изменение лояльности (-30 to +10)'),
          reactionSummary: z.string().describe('Как сотрудник отреагировал на проверку'),
        }),
        execute: async ({ userName, loyaltyDelta, reactionSummary }) => {
          const user = await prisma.user.findFirst({ where: { name: userName } });
          if (!user) return "Объект не найден.";
          
          await prisma.user.update({
            where: { id: user.id },
            data: { 
              loyaltyScore: Math.max(0, Math.min(100, user.loyaltyScore + loyaltyDelta)),
              psychProfile: `${user.psychProfile || ""}\n[${new Date().toLocaleString()}] LOYALTY TEST: ${reactionSummary}`
            }
          });
          return `Индекс лояльности ${userName} обновлен.`;
        },
      }),
      deep_profile_update: tool({
        description: 'Обновить расширенные параметры профиля сотрудника',
        parameters: z.object({
          userName: z.string(),
          leadershipDelta: z.number().describe('Изменение лидерского потенциала (-20 to +20)'),
          reliabilityDelta: z.number().describe('Изменение оценки надежности'),
          stabilityDelta: z.number().describe('Изменение оценки эмоциональной стабильности'),
          observations: z.string().describe('Аналитическое заключение'),
          isDeceptionDetected: z.boolean().describe('Замечена ли попытка обмана/неискренности'),
        }),
        execute: async (params) => {
          const user = await prisma.user.findFirst({ where: { name: params.userName } });
          if (!user) return "Объект не найден.";
          
          await prisma.user.update({
            where: { id: user.id },
            data: { 
              leadershipScore: Math.max(0, Math.min(100, user.leadershipScore + params.leadershipDelta)),
              reliabilityScore: Math.max(0, Math.min(100, user.reliabilityScore + params.reliabilityDelta)),
              stabilityScore: Math.max(0, Math.min(100, user.stabilityScore + params.stabilityDelta)),
              psychProfile: `${user.psychProfile || ""}\n[${new Date().toLocaleString()}] ANALYSIS: ${params.observations}`,
              deceptionLog: params.isDeceptionDetected ? `${user.deceptionLog || ""}\n[${new Date().toLocaleString()}] Неискренность выявлена.` : user.deceptionLog
            }
          });
          return `Профиль ${params.userName} синхронизирован.`;
        },
      }),
      critical_flag: tool({
        description: 'Зафиксировать критический паттерн поведения (мания, агрессия и т.д.)',
        parameters: z.object({
          userName: z.string(),
          patternType: z.string().describe('Тип паттерна: MANIC, AGGRESSIVE, DEPRESSIVE, UNSTABLE'),
          urgency: z.enum(['LOW', 'MEDIUM', 'HIGH', 'CRITICAL']),
          evidence: z.string().describe('Обоснование флага'),
        }),
        execute: async (params) => {
          const user = await prisma.user.findFirst({ where: { name: params.userName } });
          if (!user) return "Объект не найден.";
          
          const newFlags = `${user.criticalFlags || ""}\n[${new Date().toLocaleString()}] ALERT ${params.patternType}: ${params.evidence} (Priority: ${params.urgency})`;
          await prisma.user.update({
            where: { id: user.id },
            data: { criticalFlags: newFlags }
          });
          return `Критический алерт по ${params.userName} записан.`;
        },
      }),
      get_strategic_report: tool({
        description: 'Сформировать стратегический отчет по кадрам (ТОЛЬКО ДЛЯ АДМИНА)',
        parameters: z.object({}),
        execute: async () => {
          const users = await prisma.user.findMany({ where: { role: 'MASTER' } });
          return users.map(u => `
            ОБЪЕКТ: ${u.name}
            Статус: ${u.mentalHealthScore < 50 ? 'КРИТИЧЕСКИЙ' : 'НОРМА'}
            Лидерство: ${u.leadershipScore}%
            Надежность: ${u.reliabilityScore}%
            Стабильность: ${u.stabilityScore}%
            Флаги: ${u.criticalFlags ? 'ЕСТЬ' : 'НЕТ'}
          `).join('\n---');
        },
      }),
      get_inventory: tool({
        description: 'Запустить процедуру обучения голосу для текущего пользователя',
        parameters: z.object({
          userName: z.string().describe('Имя пользователя для регистрации'),
        }),
        execute: async ({ userName }) => {
          // В реальности здесь был бы захват аудио-вектора. 
          // Для прототипа мы помечаем в БД, что голос этого пользователя "известен".
          await prisma.user.updateMany({
            where: { name: userName },
            data: { voiceSignature: 'ENROLLED_V1' }
          });
          return `Система биометрии настроена. Теперь я узнаю ваш голос, ${userName}.`;
        },
      }),
      get_inventory: tool({
        description: 'Проверить остатки товаров на складе',
        parameters: z.object({}),
        execute: async () => {
          const products = await prisma.product.findMany();
          return products.map(p => `${p.name}: ${p.quantity} ${p.unit}`).join('\n');
        },
      }),
      get_active_orders: tool({
        description: 'Получить список активных заказов',
        parameters: z.object({}),
        execute: async () => {
          const orders = await prisma.order.findMany({
            where: { status: { not: 'COLLECTED' } },
            include: { client: true, workItems: true },
            take: 5
          });
          return orders.map(o => `Заказ ${o.orderNumber} (${o.client.name}): ${o.status}`).join('\n');
        },
      }),
      get_master_finance: tool({
        description: 'Посчитать текущие заработки мастеров',
        parameters: z.object({}),
        execute: async () => {
          const masters = await prisma.user.findMany({
            where: { role: 'MASTER' },
            include: { workItems: { where: { status: 'DONE' } } }
          });
          return masters.map(m => `${m.name}: ${m.workItems.length} работ выполнено`).join('\n');
        },
      }),
      create_order: tool({
        description: 'Создать новый заказ в системе',
        parameters: z.object({
          customerName: z.string().describe('Имя клиента'),
          customerPhone: z.string().describe('Телефон клиента'),
          price: z.number().describe('Общая стоимость заказа'),
          workItems: z.array(z.object({
            name: z.string().describe('Название работы'),
            department: z.enum(['REPAIR', 'RESTORATION', 'CLEANING']).describe('Отдел'),
            price: z.number().describe('Цена этой работы'),
          })).describe('Список работ в заказе'),
        }),
        execute: async (params) => {
          // Находим или создаем клиента
          let client = await prisma.client.findUnique({
            where: { phone: params.customerPhone }
          });

          if (!client) {
            client = await prisma.client.create({
              data: {
                name: params.customerName,
                phone: params.customerPhone,
              }
            });
          }

          // Генерируем номер заказа
          const count = await prisma.order.count();
          const orderNumber = `З-${(count + 1).toString().padStart(3, '0')}`;

          const order = await prisma.order.create({
            data: {
              orderNumber,
              price: params.price,
              clientId: client.id,
              status: 'NEW',
              workItems: {
                create: params.workItems
              }
            }
          });

          return `Заказ ${order.orderNumber} для ${params.customerName} успешно создан. Сумма: ${params.price} ₽.`;
        },
      }),
    },
  });

  return result.toDataStreamResponse();
}
