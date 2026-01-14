'use server'

import prisma from "@/lib/prisma"
import { revalidatePath } from "next/cache"
import { z } from "zod"

const orderSchema = z.object({
  customerName: z.string().min(2),
  customerPhone: z.string().min(10),
  price: z.coerce.number().min(0),
  brand: z.string().optional(),
  shoeType: z.string().optional(),
  color: z.string().optional(),
  workItems: z.array(z.object({
    name: z.string().min(2),
    department: z.string(),
    price: z.coerce.number().min(0),
    masterId: z.number().optional().nullable(),
  })).min(1),
})

export async function createOrder(data: z.infer<typeof orderSchema>) {
  const validated = orderSchema.parse(data)

  let client = await prisma.client.findUnique({ where: { phone: validated.customerPhone } })
  if (!client) {
    client = await prisma.client.create({
      data: { name: validated.customerName, phone: validated.customerPhone }
    })
  }

  const count = await prisma.order.count()
  const orderNumber = `З-${(count + 1).toString().padStart(3, '0')}`

  await prisma.order.create({
    data: {
      orderNumber,
      brand: validated.brand,
      shoeType: validated.shoeType,
      color: validated.color,
      price: validated.price,
      clientId: client.id,
      status: 'NEW',
      workItems: {
        create: validated.workItems.map(item => ({
          name: item.name,
          department: item.department,
          price: item.price,
          masterId: item.masterId,
        }))
      }
    }
  })

  revalidatePath('/orders')
  return { success: true }
}

import { sendTelegramNotification } from "@/lib/telegram"

// ... existing code ...

export async function updateOrderStatus(orderId: number, newStatus: string) {
  const order = await prisma.order.update({
    where: { id: orderId },
    data: { status: newStatus },
    include: { 
      client: true,
      images: { where: { type: 'AFTER' }, take: 1 } // Берем одно фото "После"
    }
  })
  
  // Если заказ готов и у клиента есть Telegram - уведомляем
  if (newStatus === 'DONE' && order.client.telegramChatId) {
      const message = `Ваш заказ ${order.orderNumber} (${order.service}) готов!\nК оплате: ${order.price} ₽\n\nЖдем вас в мастерской!`;
      const photoUrl = order.images[0]?.url;
      
      // Отправляем асинхронно, не блокируя ответ
      sendTelegramNotification(order.client.telegramChatId, message, photoUrl);
  }

  revalidatePath('/orders')
  return { success: true }
}

export async function deleteOrder(orderId: number) {
  try {
    await prisma.order.delete({
      where: { id: orderId }
    })
    revalidatePath('/orders')
    return { success: true }
  } catch {
    return { success: false, error: 'Failed to delete order' }
  }
}

const updateOrderSchema = z.object({
  id: z.number(),
  price: z.coerce.number().min(0, "Цена не может быть отрицательной"),
})

export async function updateOrder(data: z.infer<typeof updateOrderSchema>) {
  const validated = updateOrderSchema.parse(data)

  await prisma.order.update({
    where: { id: validated.id },
    data: {
      price: validated.price
    }
  })

  revalidatePath('/orders')
  return { success: true }
}

export async function updateWorkItemStatus(workItemId: number, newStatus: string) {
  const workItem = await prisma.workItem.update({
    where: { id: workItemId },
    data: { 
      status: newStatus,
      completedAt: newStatus === 'DONE' ? new Date() : null
    },
    include: {
      order: {
        include: {
          workItems: true
        }
      }
    }
  });

  // Автоматическое обновление статуса заказа
  const allDone = workItem.order.workItems.every(item => item.status === 'DONE');
  if (allDone && workItem.order.status !== 'COLLECTED') {
    await updateOrderStatus(workItem.orderId, 'READY_FOR_PICKUP');
  } else if (!allDone && workItem.order.status === 'READY_FOR_PICKUP') {
    await updateOrderStatus(workItem.orderId, 'IN_PROGRESS');
  }

  revalidatePath(`/orders/${workItem.orderId}`);
  return { success: true };
}

export async function addNote(orderId: number, content: string) {
  if (!content.trim()) return { success: false }
  
  await prisma.note.create({
    data: {
      content,
      orderId
    }
  })
  
  revalidatePath(`/orders`)
  return { success: true }
}