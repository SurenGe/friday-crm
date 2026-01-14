import prisma from "@/lib/prisma"
import { KanbanBoard } from "@/components/kanban/Board"

export const dynamic = 'force-dynamic'

export default async function KanbanPage() {
  // Получаем только активные заказы для доски (или все, если хотим)
  // Для Kanban лучше исключить CANCELLED, чтобы не засорять
  const ordersData = await prisma.order.findMany({
    where: {
      status: {
        not: 'CANCELLED'
      }
    },
    include: {
      client: {
        select: { name: true }
      },
      workItems: {
        select: { name: true }
      }
    },
    orderBy: {
      updatedAt: 'desc'
    }
  })

  // Трансформируем данные для KanbanBoard, собирая работы в одну строку service
  const orders = ordersData.map(order => ({
    ...order,
    service: order.workItems.map(w => w.name).join(', ') || 'Без описания'
  }))

  return (
    <div className="flex flex-col h-[calc(100vh-4rem)]">
      <div className="mb-4">
        <h1 className="text-3xl font-bold tracking-tight">Доска заказов</h1>
        <p className="text-muted-foreground">Визуальное управление процессом</p>
      </div>
      <div className="flex-1 overflow-hidden">
        <KanbanBoard initialOrders={orders} />
      </div>
    </div>
  )
}
