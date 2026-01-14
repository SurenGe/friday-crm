'use client'

import React, { useState } from 'react'
import {
  DndContext,
  DragOverlay,
  useSensors,
  useSensor,
  PointerSensor,
  DragStartEvent,
  DragEndEvent,
} from '@dnd-kit/core'
import { Column } from './Column'
import { Card } from './Card'
import { updateOrderStatus } from '@/app/orders/actions'
import { useToast } from '@/hooks/use-toast'

interface Order {
  id: number
  orderNumber: string
  service: string
  client: { name: string }
  status: string
  price: number
}

interface BoardProps {
  initialOrders: Order[]
}

const COLUMNS = [
  { id: 'NEW', title: 'Новые' },
  { id: 'IN_PROGRESS', title: 'В работе' },
  { id: 'DONE', title: 'Готовы' },
]

export function KanbanBoard({ initialOrders }: BoardProps) {
  const [orders, setOrders] = useState<Order[]>(initialOrders)
  const [activeId, setActiveId] = useState<number | null>(null)
  const { toast } = useToast()

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8, // Чтобы не срабатывало при случайном клике
      },
    })
  )

  function handleDragStart(event: DragStartEvent) {
    setActiveId(event.active.id as number)
  }

  async function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event

    if (!over) {
      setActiveId(null)
      return
    }

    const activeId = active.id as number
    const overId = over.id // Это может быть ID карточки или ID колонки

    const activeOrder = orders.find((o) => o.id === activeId)
    if (!activeOrder) return

    // Определяем новый статус
    let newStatus = activeOrder.status

    // Если бросили на колонку
    if (COLUMNS.some(c => c.id === overId)) {
      newStatus = overId as string
    } 
    // Если бросили на другую карточку - берем статус той карточки
    else {
      const overOrder = orders.find((o) => o.id === overId)
      if (overOrder) {
        newStatus = overOrder.status
      }
    }

    if (activeOrder.status !== newStatus) {
      // Оптимистичное обновление
      setOrders((prev) =>
        prev.map((o) =>
          o.id === activeId ? { ...o, status: newStatus } : o
        )
      )

      try {
        await updateOrderStatus(activeId, newStatus)
        toast({ title: "Статус обновлен" })
      } catch {
        toast({ title: "Ошибка обновления", variant: "destructive" })
        // Откат
        setOrders(initialOrders)
      }
    }

    setActiveId(null)
  }

  return (
    <DndContext
      sensors={sensors}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
    >
      <div className="flex h-full gap-4 overflow-x-auto pb-4">
        {COLUMNS.map((col) => (
          <Column
            key={col.id}
            id={col.id}
            title={col.title}
            orders={orders.filter((o) => o.status === col.id)}
          />
        ))}
      </div>

      <DragOverlay>
        {activeId ? (
          <Card order={orders.find((o) => o.id === activeId)!} isOverlay />
        ) : null}
      </DragOverlay>
    </DndContext>
  )
}
